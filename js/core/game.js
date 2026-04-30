import { createInitialState } from "./state.js";
import {
    renderBoard,
    renderNextPiece,
    renderHoldPiece,
    valid,
    createGrid,
    createHoldGrids,
    createNextGrids
} from "./board.js";

import { spawnPiece, rotatePiece, holdPiece } from "./pieces.js";

export default class Game {
    constructor(rules, mode) {
        this.rules = rules;
        this.state = createInitialState(rules, mode);
        this.timer = null;
        this.state.lockDelayCounter = 0;
        this.state.comboCount = -1;
    }

    start() {
        createGrid();
        createHoldGrids();
        createNextGrids();
        spawnPiece(this.state);

        this.bindControls();

        renderBoard(this.state, this.rules);
        renderNextPiece(this.state);
        renderHoldPiece(this.state, this.rules);

        this.startLoop();
    }

    startLoop() {
        if (this.timer) clearInterval(this.timer);
        this.timer = setInterval(() => this.tick(), this.state.dropInterval);
    }

    tick() {
        if (this.state.paused || this.state.gameOver) return;
        this.moveDown();
        renderBoard(this.state, this.rules);
        renderNextPiece(this.state);
        renderHoldPiece(this.state, this.rules);
    }

    bindControls() {
        // KEYBOARD CONTROLS
        document.addEventListener("keydown", (e) => {
            if (!this.state.currentPiece) return;
            if (this.state.paused && e.key.toLowerCase() !== "p") return;

            const piece = this.state.currentPiece;

            switch (e.key) {
                case "ArrowLeft":
                    if (valid(piece.x - 1, piece.y, piece.shape, this.state)) piece.x--;
                    this.state.lastMoveWasRotation = false;
                    break;

                case "ArrowRight":
                    if (valid(piece.x + 1, piece.y, piece.shape, this.state)) piece.x++;
                    this.state.lastMoveWasRotation = false;
                    break;

                case "ArrowDown":
                    this.moveDown();
                    break;

                case "ArrowUp":
                    rotatePiece(this.state, 1);
                    break;

                case "z":
                case "Z":
                    if (this.state.mode === "modern") {
                        rotatePiece(this.state, -1);
                    }
                    break;

                case " ":
                    e.preventDefault();
                    this.hardDrop();
                    break;

                case "p":
                case "P":
                    this.togglePause();
                    this.updatePauseOverlay();
                    break;

                case "c":
                case "C":
                case "Shift":
                    if (this.rules.allowHold && !this.state.paused) {
                        holdPiece(this.state, this.rules);
                        renderHoldPiece(this.state, this.rules);
                        renderNextPiece(this.state);
                    }
                    break;
            }

            renderBoard(this.state, this.rules);
        });

        // MOBILE / BUTTON CONTROLS
        const btnMap = [
            ["leftBtn", () => { if (!this.state.paused) this.moveLeft(); }],
            ["rightBtn", () => { if (!this.state.paused) this.moveRight(); }],
            ["rotateBtn", () => { if (!this.state.paused) rotatePiece(this.state, 1); }], // clockwise 
            ["rotateLeftBtn", () => { if (!this.state.paused && this.state.mode === "modern") rotatePiece(this.state, -1); }], // counter-clockwise (modern only)
            ["downBtn", () => { if (!this.state.paused) this.moveDown(); }],
            ["pauseBtn", () => {
                this.togglePause();
                this.updatePauseOverlay();

                // Toggle icon between pause/play 
                const pauseIcon = document.getElementById("pauseBtn").querySelector("i"); 
                if (this.state.paused) { 
                    pauseIcon.classList.remove("fa-pause"); 
                    pauseIcon.classList.add("fa-play"); 
                } else {
                    pauseIcon.classList.remove("fa-play"); 
                    pauseIcon.classList.add("fa-pause");
                }
            }]
        ];

        btnMap.forEach(([id, fn]) => {
            const btn = document.getElementById(id);
            if (btn) btn.addEventListener("click", () => {
                fn();
                renderBoard(this.state, this.rules);
                renderNextPiece(this.state);
                renderHoldPiece(this.state, this.rules);
            });
        });


        // Restart button
        const restartBtn = document.getElementById("restartBtn");
        if (restartBtn)
            restartBtn.addEventListener("click", () => location.reload());
    }

    moveDown() {
        const piece = this.state.currentPiece;
        if (!piece) return false;

        if (valid(piece.x, piece.y + 1, piece.shape, this.state)) {
            piece.y++;
            this.state.lastMoveWasRotation = false;
            this.state.lockDelayCounter = 0;
            return true;
        }

        // Piece is touching down
        this.state.lockDelayCounter++;

        if (this.state.lockDelayCounter >= (this.rules.lockDelay || 0)) {
            this.mergePiece();

            // Detect T-Spin if allowed
            let tSpinType = null;
            if (this.rules.detectTSpin) tSpinType = this.rules.detectTSpin(piece, this.state);

            // Clear lines + combo system
            const linesCleared = this.clearLines(tSpinType);
            if (linesCleared > 0) {
                this.state.comboCount++;
                const comboBonus = this.state.comboCount * 50;
                this.state.score += comboBonus;
                if (this.rules.showComboMessage) {
                    this.rules.showComboMessage(`Combo x${this.state.comboCount}`);
                }
            } else {
                this.state.comboCount = -1;
            }

            if (this.rules.allowHold) this.state.holdUsed = false;
            spawnPiece(this.state);

            if (!valid(this.state.currentPiece.x, this.state.currentPiece.y, this.state.currentPiece.shape, this.state)) {
                this.gameOver();
            }

            this.state.lockDelayCounter = 0;
        }

        return false;
    }

    hardDrop() {
        const piece = this.state.currentPiece;
        if (!piece) return;

        while (valid(piece.x, piece.y + 1, piece.shape, this.state)) piece.y++;
        this.moveDown();
        renderBoard(this.state, this.rules);
        renderNextPiece(this.state);
        renderHoldPiece(this.state, this.rules);
    }

    mergePiece() {
        const { shape, x, y, color } = this.state.currentPiece;
        shape.forEach((row, dy) =>
            row.forEach((v, dx) => {
                if (v) this.state.board[y + dy][x + dx] = color;
            })
        );
    }

    clearLines(tSpinType) {
        let fullRows = [];
        this.state.board.forEach((row, idx) => {
            if (row.every((v) => v)) fullRows.push(idx);
        });
        if (!fullRows.length) return 0;

        let lines = 0;
        this.state.board = this.state.board.filter((row) => {
            if (row.every((v) => v)) {
                lines++;
                return false;
            }
            return true;
        });

        while (this.state.board.length < 20) this.state.board.unshift(Array(10).fill(0));

        if (this.rules.calculateScore) this.state.score += this.rules.calculateScore(lines, tSpinType);

        const oldLevel = this.state.level;
        if (this.rules.levelUpScore) {
            this.state.level = this.rules.levelUpScore(this.state.score);
            if (this.state.level > oldLevel && this.rules.showLevelUpEffect) this.rules.showLevelUpEffect();
        }

        if (this.rules.gravitySpeed) {
            this.state.dropInterval = this.rules.gravitySpeed(this.state.level);
            this.startLoop();
        }

        return lines;
    }

    moveLeft() {
        const piece = this.state.currentPiece;
        if (!piece) return;
        if (valid(piece.x - 1, piece.y, piece.shape, this.state)) piece.x--;
    }

    moveRight() {
        const piece = this.state.currentPiece;
        if (!piece) return;
        if (valid(piece.x + 1, piece.y, piece.shape, this.state)) piece.x++;
    }

    togglePause() {
        this.state.paused = !this.state.paused;
    }

    updatePauseOverlay() {
        const overlay = document.getElementById("pause-overlay");
        if (!overlay) return;
        overlay.style.display = this.state.paused ? "flex" : "none";
    }

    gameOver() {
        clearInterval(this.timer);
        this.state.paused = true;
        this.state.gameOver = true;

        // Leaderboard update 
        const mode = this.state.mode;
        const entry = { score: this.state.score, date: new Date().toLocaleString() };
        this.state.leaderboards[mode].push(entry);

        // Sort descending and keep top 5
        this.state.leaderboards[mode].sort((a, b) => b.score - a.score);
        this.state.leaderboards[mode] = this.state.leaderboards[mode].slice(0, 5);

        // Save back to localStorage
        localStorage.setItem("tetrisLeaderboards", JSON.stringify(this.state.leaderboards));

        // Game over overlay
        const overlay = document.getElementById("gameover-overlay");
        const final = document.getElementById("finalScore");
        if (overlay && final) {
            final.textContent = this.state.score;
            overlay.style.display = "flex";
        }
    }
}
