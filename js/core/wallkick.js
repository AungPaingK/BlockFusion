// SRS rotation states mapping
// 0 = spawn orientation
// 1 = rotated right (90° clockwise)
// 2 = reverse (180°)
// 3 = rotated left (90° counter-clockwise)

// Kick data for J, L, S, T, Z pieces (standard SRS offsets)
const JLSTZ_KICKS = {
  "0>1": [[0,0], [-1,0], [-1,1], [0,-2], [-1,-2]],
  "1>0": [[0,0], [1,0], [1,-1], [0,2], [1,2]],

  "1>2": [[0,0], [1,0], [1,-1], [0,2], [1,2]],
  "2>1": [[0,0], [-1,0], [-1,1], [0,-2], [-1,-2]],

  "2>3": [[0,0], [1,0], [1,1], [0,-2], [1,-2]],
  "3>2": [[0,0], [-1,0], [-1,-1], [0,2], [-1,2]],

  "3>0": [[0,0], [-1,0], [-1,-1], [0,2], [-1,2]],
  "0>3": [[0,0], [1,0], [1,1], [0,-2], [1,-2]]
};

// Kick data for I piece (different offsets in SRS)
const I_KICKS = {
  "0>1": [[0,0], [-2,0], [1,0], [-2,-1], [1,2]],
  "1>0": [[0,0], [2,0], [-1,0], [2,1], [-1,-2]],

  "1>2": [[0,0], [-1,0], [2,0], [-1,2], [2,-1]],
  "2>1": [[0,0], [1,0], [-2,0], [1,-2], [-2,1]],

  "2>3": [[0,0], [2,0], [-1,0], [2,1], [-1,-2]],
  "3>2": [[0,0], [-2,0], [1,0], [-2,-1], [1,2]],

  "3>0": [[0,0], [1,0], [-2,0], [1,-2], [-2,1]],
  "0>3": [[0,0], [-1,0], [2,0], [-1,2], [2,-1]]
};

// Return kick offsets for a given piece type and rotation transition
export function getKickOffsets(type, from, to) {
  const key = `${from}>${to}`;

  if (type === "O") return [[0,0]]; // O piece never moves on rotation
  if (type === "I") return I_KICKS[key] || [[0,0]]; // I piece uses its own table

  return JLSTZ_KICKS[key] || [[0,0]]; // fallback to JLSTZ kicks
}
