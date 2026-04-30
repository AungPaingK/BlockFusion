export const ModernRules = {
  allowHold: true,
  allowGhost: true,
  startingLevel: 1,
  lockDelay: 0.7, // ticks before piece locks (grace period)

  // Gravity speed: decreases drop interval as level rises
  gravitySpeed(level) {
    return Math.max(100, 800 - level * 70);
  },

  // Scoring system with line clears, T-Spins, and combo messages
  calculateScore(linesCleared, tSpin = null) {
    if (tSpin) {
      switch (linesCleared) {
        case 1:
          this.showComboMessage("TSPIN Single");
          return 800;
        case 2:
          this.showComboMessage("TSPIN Double");
          return 1200;
        case 3:
          this.showComboMessage("TSPIN Triple");
          return 1600;
        default:
          return 0;
      }
    } else {
      switch (linesCleared) {
        case 1:
          this.showComboMessage("Single");
          return 100;
        case 2:
          this.showComboMessage("Double");
          return 250;
        case 3:
          this.showComboMessage("Triple");
          return 500;
        case 4:
          this.showComboMessage("Tetris!");
          return 800;
        default:
          return 0;
      }
    }
  },

  // Level progression: every 500 points
  levelUpScore(score) {
    return 1 + Math.floor(score / 500);
  },

  // Visual effect when leveling up
  showLevelUpEffect() {
    const grid = document.getElementById("grid");
    const fx = document.getElementById("fx-layer");
    if (!grid || !fx) return;

    grid.classList.add("level-up-glow");
    setTimeout(() => grid.classList.remove("level-up-glow"), 500);

    for (let i = 0; i < 25; i++) {
      const particle = document.createElement("div");
      particle.className = "particle";
      particle.style.left = Math.random() * 100 + "%";
      particle.style.top = Math.random() * 100 + "%";

      fx.appendChild(particle);

      requestAnimationFrame(() => {
        particle.style.transform =
          `translate(${(Math.random() - 0.5) * 150}px, -${Math.random() * 200}px)`;
        particle.style.opacity = 0;
      });

      setTimeout(() => particle.remove(), 1000);
    }
  },

  // Combo / achievement messages
  showComboMessage(text) {
    const fx = document.getElementById("fx-layer");
    if (!fx) return;

    const msg = document.createElement("div");
    msg.className = "combo-message";
    msg.textContent = text;

    fx.appendChild(msg);
    msg.addEventListener("animationend", () => msg.remove());
  },

  // Detect T-Spins (simplified corner check)
  detectTSpin(piece, gameState) {
    if (!piece || piece.type !== "T" || !gameState.lastMoveWasRotation)
      return null;

    const cx = piece.x + 1;
    const cy = piece.y + 1;
    const corners = [
      [cx - 1, cy - 1],
      [cx + 1, cy - 1],
      [cx - 1, cy + 1],
      [cx + 1, cy + 1]
    ];

    let filled = 0;
    const ROWS = gameState.board.length;
    const COLS = gameState.board[0].length;

    for (let [x, y] of corners) {
      if (
        y < 0 ||
        y >= ROWS ||
        x < 0 ||
        x >= COLS ||
        gameState.board[y][x]
      ) {
        filled++;
      }
    }

    return filled >= 3 ? "TSPIN" : null;
  }
};