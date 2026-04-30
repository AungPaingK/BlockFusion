// Dimensions of the playfield grid
export const ROWS = 20;
export const COLS = 10;

// Piece Types & Shapes
export const TYPES = ["I", "O", "T", "L", "J", "S", "Z"];

export const SHAPES = [
  [[1,1,1,1]],           // I
  [[1,1],[1,1]],         // O
  [[1,1,1],[0,1,0]],     // T
  [[1,0,0],[1,1,1]],     // L
  [[0,0,1],[1,1,1]],     // J
  [[1,1,0],[0,1,1]],     // S
  [[0,1,1],[1,1,0]]      // Z
];

// Colors assigned to each piece type
export const COLORS = [
  "#e74c3c",
  "#3498db",
  "#2ecc71",
  "#f1c40f",
  "#9b59b6",
  "#1abc9c",
  "#e67e22"
];

// Initialize game state object
export function createInitialState(rules, mode) {
  // Load saved leaderboards from localStorage (or initialize empty arrays)
  const savedLeaderboards = JSON.parse(localStorage.getItem("tetrisLeaderboards")) || {
    classic: [],
    modern: []
  };

  return {
    // Mode: "classic" or "modern"
    mode,

    // Board state
    board: Array.from({ length: ROWS }, () => Array(COLS).fill(0)),

    // Gameplay stats
    score: 0,
    level: rules.startingLevel,
    linesCleared: 0,
    dropInterval: rules.gravitySpeed(rules.startingLevel),

    // Piece state
    currentPiece: null,
    nextPiece: null,
    heldPiece: rules.allowHold ? null : null,
    holdUsed: false,

    // Advanced mechanics
    combo: 0,
    backToBack: false,
    lastMoveWasRotation: false,

    // Game flags
    paused: false,
    gameOver: false,

    // Leaderboards: stored scores per mode
    leaderboards: savedLeaderboards
  };
}
