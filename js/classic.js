export const ClassicRules = {
  allowHold: false,
  allowGhost: false,
  startingLevel: 1,
  lockDelay: 0,

  gravitySpeed(level) {
    const speeds = [
      800, 717, 633, 550, 467, 383, 300, 217, 133, 100,
      83, 67, 50, 33, 17
    ];
    return speeds[Math.min(level, speeds.length - 1)];
  },

  calculateScore(linesCleared) {
    switch (linesCleared) {
      case 1: return 40;
      case 2: return 100;
      case 3: return 300;
      case 4: return 1200;
      default: return 0;
    }
  },

  levelUpScore(score) {
    return Math.floor(score / 1000);
  },

  detectTSpin: null,
  showLevelUpEffect: null,
  showComboMessage: null
};
