import { ROWS, COLS } from "./state.js";

const grid = document.getElementById("grid");
export const cells = [];

// Build the main playfield grid
export function createGrid() {
  grid.innerHTML = "";
  cells.length = 0;

  for (let i = 0; i < ROWS * COLS; i++) {
    const cell = document.createElement("div");
    cell.className = "cell";
    grid.appendChild(cell);
    cells.push(cell);
  }
}

// Render the board state + active piece
export function renderBoard(gameState, rules) {
  // Clear cells
  cells.forEach((cell, index) => {
    const row = Math.floor(index / COLS);
    if (!gameState.animatingRows?.includes(row)) {
      cell.className = "cell";
      cell.style.background = "";
      cell.style.opacity = "1";
    }
  });

  // Draw locked pieces
  gameState.board.forEach((row, y) => {
    row.forEach((value, x) => {
      if (value) {
        const cell = cells[y * COLS + x];
        if (cell) {
          cell.style.background = value;
          cell.classList.add("filled");
        }
      }
    });
  });

  // Ghost piece (showing landing position)
  if (!gameState.currentPiece) return;
  const { shape, x: px, y: py, color } = gameState.currentPiece;

  // Ghost piece
  if (rules.allowGhost) {
    let ghostY = py;
    while (valid(px, ghostY + 1, shape, gameState)) ghostY++;
    shape.forEach((row, dy) => {
      row.forEach((value, dx) => {
        if (value) {
          const cell = cells[(ghostY + dy) * COLS + (px + dx)];
          if (
            cell &&
            gameState.board[ghostY + dy] &&
            gameState.board[ghostY + dy][px + dx] === 0
          ) {
            cell.classList.add("ghost");
          }
        }
      });
    });
  }

  // Current piece
  shape.forEach((row, dy) => {
    row.forEach((value, dx) => {
      if (value) {
        const cell = cells[(py + dy) * COLS + (px + dx)];
        if (cell) {
          cell.style.background = color;
          cell.style.opacity = "1";
          cell.classList.add("filled");
          if (rules.allowGhost) cell.classList.remove("ghost");
        }
      }
    });
  });

  // UI updates
  document.getElementById("score").textContent = gameState.score;
  document.getElementById("level").textContent = gameState.level;

  // Show only the highest score for the current mode
  const highElement = document.getElementById("high");
  if (highElement) {
    const mode = gameState.mode;
    const scores = gameState.leaderboards[mode] || [];
    const highest = scores.length ? scores[0].score : 0;
    highElement.textContent = highest;
  }
}

export function valid(x, y, shape, gameState) {
  return shape.every((row, dy) =>
    row.every((v, dx) => {
      if (!v) return true;
      const newY = y + dy;
      const newX = x + dx;
      return (
        newY >= 0 &&
        newY < ROWS &&
        newX >= 0 &&
        newX < COLS &&
        gameState.board[newY][newX] === 0
      );
    })
  );
}

// Utility: create a 4x4 grid inside a container
function createMiniGrid(container, cellsArray) {
  container.innerHTML = "";
  cellsArray.length = 0;

  for (let i = 0; i < 16; i++) {
    const cell = document.createElement("div");
    cell.className = "cell";
    container.appendChild(cell);
    cellsArray.push(cell);
  }
}

// Utility: render a piece into a 4x4 grid
function renderMiniPiece(containerCells, piece) {
  containerCells.forEach(c => {
    c.className = "cell";
    c.style.background = "";
  });

  if (!piece || !piece.shape) return;

  const offsetY = Math.floor((4 - piece.shape.length) / 2);
  const offsetX = Math.floor((4 - piece.shape[0].length) / 2);

  piece.shape.forEach((row, y) =>
    row.forEach((v, x) => {
      if (v) {
        const cell = containerCells[(y + offsetY) * 4 + (x + offsetX)];
        if (cell) {
          cell.style.background = piece.color;
          cell.classList.add("filled");
        }
      }
    })
  );
}

// NEXT GRID (mobile + desktop)
const nextGridMobile = document.getElementById("next-grid");
const nextGridDesktop = document.getElementById("next-grid-desktop");
const nextCellsMobile = [];
const nextCellsDesktop = [];

export function createNextGrids() {
  createMiniGrid(nextGridMobile, nextCellsMobile);
  createMiniGrid(nextGridDesktop, nextCellsDesktop);
}

export function renderNextPiece(gameState) {
  renderMiniPiece(nextCellsMobile, gameState.nextPiece);
  renderMiniPiece(nextCellsDesktop, gameState.nextPiece);
}

// HOLD GRID (mobile + desktop)
const holdGridMobile = document.getElementById("hold-grid");
const holdGridDesktop = document.getElementById("hold-grid-desktop");
const holdCellsMobile = [];
const holdCellsDesktop = [];

export function createHoldGrids() {
  createMiniGrid(holdGridMobile, holdCellsMobile);
  createMiniGrid(holdGridDesktop, holdCellsDesktop);
}

export function renderHoldPiece(gameState, rules) {
  if (!rules.allowHold) return;
  if (!gameState.heldPiece) { console.log("No hold piece yet"); return; 
    // nothing to render 
  } console.log("Hold piece shape:", gameState.heldPiece.shape);
  renderMiniPiece(holdCellsMobile, gameState.heldPiece);
  renderMiniPiece(holdCellsDesktop, gameState.heldPiece);
}