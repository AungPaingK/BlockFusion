import Game from "./core/game.js";
import { ModernRules } from "./modern.js";
import { ClassicRules } from "./classic.js";
import { SHAPES, COLORS, TYPES } from "./core/state.js";
import { audioManager } from "./core/audio.js";

const modes = {
  modern: [
    "Hold Piece",
    "Ghost Piece",
    "SRS Wall Kicks",
    "Combo System",
    "Back-to-Back Bonus"
  ],
  classic: [
    "No Hold",
    "No Ghost",
    "Simple Rotation",
    "Fixed Gravity",
    "Original Scoring"
  ]
};

document.addEventListener("DOMContentLoaded", () => {
  const buttons = document.querySelectorAll(".mode-btn");
  const featuresContainer = document.getElementById("features-container");
  const title = document.getElementById("mode-title");

  // Mode Button Clicks
  buttons.forEach(btn => {
    btn.addEventListener("click", () => {
      const active = document.querySelector(".active");
      if (active) active.classList.remove("active");

      btn.classList.add("active");

      const mode = btn.dataset.mode;
      switchMode(mode);
    });
  });

  // Render Features
  function renderFeatures(mode) {
    if (!featuresContainer) return;
    featuresContainer.innerHTML = "";

    const list = modes[mode];
    const positions = [
      { top: "30%", left: "25%" },
      { top: "55%", left: "40%" },
      { top: "70%", left: "20%" },
      { top: "40%", left: "65%" },
      { top: "65%", left: "75%" }
    ];

    list.forEach((feature, index) => {
      const item = document.createElement("div");
      item.classList.add("feature-item");
      item.style.top = positions[index].top;
      item.style.left = positions[index].left;
      item.innerHTML = `<span class="feature-number">${index + 1}</span> ${feature}`;
      featuresContainer.appendChild(item);
    });
  }

  // Switch Mode 
  function switchMode(mode) {
    if (!featuresContainer || !title) return;
    featuresContainer.classList.add("fade-out");

    setTimeout(() => {
      renderFeatures(mode);
      featuresContainer.classList.remove("fade-out");

      title.textContent = mode.toUpperCase();
      title.setAttribute("data-text", mode.toUpperCase());

      title.classList.remove("glitch");
      void title.offsetWidth;
      title.classList.add("glitch");
    }, 500);
  }

  // Init 
  let rules;
  renderFeatures("classic");

  if (title) {
    title.textContent = "CLASSIC";
    title.setAttribute("data-text", "CLASSIC");
    title.classList.add("glitch");
  }

  document.querySelector(".mode-btn.active")?.classList.remove("active");
  document.querySelector('.mode-btn[data-mode="classic"]')?.classList.add("active");

  const params = new URLSearchParams(window.location.search);
  const mode = params.get("mode");

  const links = document.querySelectorAll(".mode");
  links.forEach(link => link.classList.remove("active"));

  if (mode === "classic") {
    rules = ClassicRules;
    document.querySelector('a[href*="classic.html"]')?.classList.add("active");
    // Hide Hold panels for Classic mode 
    const holdMobile = document.querySelector(".classic-hold"); 
    const holdDesktop = document.querySelector(".left-panel .panel-box"); 
    if (holdMobile) holdMobile.style.display = "none"; 
    if (holdDesktop) holdDesktop.style.display = "none";

  } else if (mode === "modern") {
    rules = ModernRules;
    document.querySelector('a[href*="modern.html"]')?.classList.add("active");
  }

  if (window.location.pathname.includes("instructions.html")) {
    document.querySelector('a[href*="instructions.html"]')?.classList.add("active");
  }

  if (rules && mode) {
    const game = new Game(rules, mode); // pass both rules and mode
    game.start();

    audioManager.loadSettings();

    document.addEventListener("click", () => {
      audioManager.playMusic();
    }, { once: true });

    // Sound Button
    const soundBtn = document.getElementById("soundBtn");
    if (soundBtn) {
      const icon = soundBtn.querySelector("i");

      function updateSoundIcon() {
        if (audioManager.enabled) {
          icon.classList.remove("fa-volume-xmark");
          icon.classList.add("fa-volume-high");
        } else {
          icon.classList.remove("fa-volume-high");
          icon.classList.add("fa-volume-xmark");
        }
      }

      soundBtn.addEventListener("click", () => {
        audioManager.toggleMusic();
        updateSoundIcon();
      });

      updateSoundIcon();
    }
  }

  // Floating Ambient Pieces
  const modeContainer = document.querySelector(".floating-bg");

  function createAmbientPiece() {
    if (!modeContainer) return;

    const type = TYPES[Math.floor(Math.random() * TYPES.length)];
    const matrix = SHAPES[TYPES.indexOf(type)];
    const color = COLORS[TYPES.indexOf(type)];

    const piece = document.createElement("div");
    piece.classList.add("ambient-piece");

    const cols = matrix[0].length;
    piece.style.gridTemplateColumns = `repeat(${cols}, 20px)`;
    piece.style.top = Math.random() * 100 + "vh";
    piece.style.left = Math.random() * 100 + "vw";
    piece.style.animationDuration = (6 + Math.random() * 6) + "s";

    matrix.forEach(row => {
      row.forEach(cell => {
        const block = document.createElement("div");
        block.classList.add("ambient-cell");
        if (cell) block.style.backgroundColor = color;
        piece.appendChild(block);
      });
    });

    modeContainer.appendChild(piece);
  }

  for (let i = 0; i < 10; i++) {
    createAmbientPiece();
  }

  //Floating Background Pieces
  const container = document.querySelector(".floating-pieces");

  function createBackgroundPiece() {
    if (!container) return;

    const type = TYPES[Math.floor(Math.random() * TYPES.length)];
    const matrix = SHAPES[TYPES.indexOf(type)];
    const color = COLORS[TYPES.indexOf(type)];

    const piece = document.createElement("div");
    piece.classList.add("bg-piece");

    const cols = matrix[0].length;
    piece.style.gridTemplateColumns = `repeat(${cols}, 22px)`;
    piece.style.left = Math.random() * 100 + "vw";
    piece.style.top = 100 + Math.random() * 50 + "vh";
    piece.style.animationDuration = (15 + Math.random() * 20) + "s";

    matrix.forEach(row => {
      row.forEach(cell => {
        const block = document.createElement("div");
        block.classList.add("bg-cell");
        if (cell) block.style.backgroundColor = color;
        piece.appendChild(block);
      });
    });

    container.appendChild(piece);
  }

  for (let i = 0; i < 15; i++) {
    createBackgroundPiece();
  }

  //Scroll Indicator Hide Logic
  const scrollIndicator = document.querySelector(".scroll-indicator");
  if (scrollIndicator) {
    function hideIndicator() {
      scrollIndicator.style.opacity = "0";
      scrollIndicator.style.pointerEvents = "none";
      setTimeout(() => scrollIndicator.remove(), 500);
      window.removeEventListener("scroll", hideIndicator);
    }
    window.addEventListener("scroll", hideIndicator);
  }
});
