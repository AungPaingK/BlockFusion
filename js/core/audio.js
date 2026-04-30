class AudioManager {
  constructor() {
    this.bgMusic = new Audio("assets/bg-music.mp3");
    this.bgMusic.loop = true;
    this.bgMusic.volume = 0.5;

    this.enabled = true;
  }

  playMusic() {
    if (this.enabled) {
      this.bgMusic.play().catch(() => {
        // prevents autoplay block errors
      });
    }
  }

  pauseMusic() {
    this.bgMusic.pause();
  }

  toggleMusic() {
    this.enabled = !this.enabled;

    if (this.enabled) {
      this.playMusic();
    } else {
      this.pauseMusic();
    }

    // Persist user preference across sessions
    localStorage.setItem("musicEnabled", this.enabled);
  }

  loadSettings() {
    const saved = localStorage.getItem("musicEnabled");
    if (saved !== null) {
      this.enabled = saved === "true";
    }

    if (this.enabled) {
      this.playMusic();
    }
  }
}

export const audioManager = new AudioManager();