import { SHAPES, COLORS, COLS, TYPES } from "./state.js";
import { valid } from "./board.js";
import { getKickOffsets } from "./wallkick.js";

let bag = [];

// Modern 7-bag shuffle
function generateBag() {
  const newBag = [...TYPES];
  for (let i = newBag.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newBag[i], newBag[j]] = [newBag[j], newBag[i]];
  }
  return newBag;
}

// Mode-aware piece selection
function getNextType(gameState) {
  if (gameState.mode === "classic") {
    // Classic: pure random, no bag
    return TYPES[Math.floor(Math.random() * TYPES.length)];
  } else {
    // Modern: 7-bag system
    if (bag.length === 0) bag = generateBag();
    return bag.pop();
  }
}

function createPiece(type) {
  const index = TYPES.indexOf(type);
  const shape = SHAPES[index].map(row => [...row]);
  return {
    type,
    shape,
    color: COLORS[index % COLORS.length],
    x: Math.floor(COLS / 2) - Math.ceil(shape[0].length / 2),
    y: 0,
    rotation: 0
  };
}

export function spawnPiece(gameState) {
  if (!gameState.nextPiece) {
    gameState.nextPiece = createPiece(getNextType(gameState));
  }
  const newPiece = createPiece(gameState.nextPiece.type);
  gameState.currentPiece = newPiece;
  gameState.nextPiece = createPiece(getNextType(gameState));

  if (!valid(newPiece.x, newPiece.y, newPiece.shape, gameState)) {
    gameState.gameOver = true;
  }
  gameState.holdUsed = false;
}

function rotateMatrix(matrix, direction) {
  if (direction === 1) {
    // Clockwise
    return matrix[0].map((_, i) => matrix.map(row => row[i]).reverse());
  } else {
    // Counter-clockwise
    return matrix[0].map((_, i) =>
      matrix.map(row => row[row.length - 1 - i])
    ).reverse();
  }
}

export function rotatePiece(gameState, direction = 1) {
  const piece = gameState.currentPiece;
  if (!piece) return;

  if (gameState.mode === "classic") {
    // Classic: only clockwise rotation, no kicks
    if (direction !== 1) return; // ignore counter-clockwise
    const rotated = rotateMatrix(piece.shape, 1);
    if (valid(piece.x, piece.y, rotated, gameState)) {
      piece.shape = rotated.map(row => [...row]);
      piece.rotation = (piece.rotation + 1) % 4;
      gameState.lastMoveWasRotation = true;
    }
    return;
  }

  // Modern: full SRS with kicks
  const from = piece.rotation;
  const to = (from + direction + 4) % 4;
  const rotated = rotateMatrix(piece.shape, direction);
  const kicks = getKickOffsets(piece.type, from, to, gameState.mode);

  for (let [dx, dy] of kicks) {
    if (valid(piece.x + dx, piece.y - dy, rotated, gameState)) {
      piece.shape = rotated.map(row => [...row]);
      piece.x += dx;
      piece.y -= dy;
      piece.rotation = to;
      gameState.lastMoveWasRotation = true;
      return;
    }
  }
}

export function holdPiece(gameState, rules) {
  // Prevent hold if disabled or already used this turn
  if (!rules.allowHold || gameState.holdUsed) return;
  const current = gameState.currentPiece;
  if (!current) return;

  if (!gameState.heldPiece) {
    // First time holding: store current piece and spawn a new one
    gameState.heldPiece = {
      type: current.type,
      shape: current.shape.map(row => [...row]), // deep copy
      color: current.color
    };
    spawnPiece(gameState);
  } else {
    // Swap with previously held piece
    const temp = { 
      type: gameState.heldPiece.type, 
      shape: gameState.heldPiece.shape.map(row => [...row]), // deep copy
      color: gameState.heldPiece.color 
    };

    // Update held piece with current
    gameState.heldPiece = {
      type: current.type,
      shape: current.shape.map(row => [...row]),
      color: current.color
    };

    // Restore current piece from held piece
    gameState.currentPiece = {
      type: temp.type,
      shape: temp.shape.map(row => [...row]), // use stored shape directly
      color: temp.color,
      x: Math.floor(COLS / 2) - Math.ceil(temp.shape[0].length / 2), // center spawn
      y: 0,
      rotation: 0
    };
  }

  // Mark hold as used until next spawn
  gameState.holdUsed = true;
}

