const tabButtons = document.querySelectorAll(".tab-btn");
const leaderboardTableBody = document.querySelector("#leaderboard-table tbody");

// Load scores from localStorage
function loadScores() {
  const data = JSON.parse(localStorage.getItem("tetrisLeaderboards")) || {
    classic: [],
    modern: []
  };
  return data;
}

// Render scores for a given mode
function renderLeaderboard(mode) {
  const scores = loadScores()[mode] || [];
  leaderboardTableBody.innerHTML = "";

  if (scores.length === 0) {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td colspan="3">No scores yet.</td>`;
    leaderboardTableBody.appendChild(tr);
    return;
  }

  scores.forEach((entry, index) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${index + 1}</td>
      <td>${entry.score}</td>
      <td>${entry.date}</td>
    `;
    leaderboardTableBody.appendChild(tr);
  });

  document.querySelector(".leaderboard-container").classList.add("active");
}

// Tab click handling
tabButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    const activeBtn = document.querySelector(".tab-btn.active");
    if (activeBtn) activeBtn.classList.remove("active");
    btn.classList.add("active");
    renderLeaderboard(btn.dataset.mode);
  });
});

// Initialize with classic mode
renderLeaderboard("classic");
document.querySelector('.tab-btn[data-mode="classic"]').classList.add("active");
