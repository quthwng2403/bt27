// ============================================================================
// RANKING.JS - Bảng xếp hạng TOP 5 lưu qua LocalStorage
// ============================================================================

const RANKING_STORAGE_KEY = "ttt_baitap26_top5_v1";

function getTop5Records() {
  try {
    const raw = localStorage.getItem(RANKING_STORAGE_KEY);
    if (!raw) return [];
    const list = JSON.parse(raw);
    if (!Array.isArray(list)) return [];
    return sortAndTrimTop5(list);
  } catch {
    return [];
  }
}

function sortAndTrimTop5(records) {
  return [...records]
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.levelNumber !== a.levelNumber) return b.levelNumber - a.levelNumber;
      return a.duration - b.duration;
    })
    .slice(0, 5);
}

function addScoreToTop5(entry) {
  const current = getTop5Records();
  current.push({
    name: entry.name,
    mssv: entry.mssv,
    score: Number(entry.score) || 0,
    levelLabel: entry.levelLabel,
    levelNumber: Number(entry.levelNumber) || 1,
    duration: Number(entry.duration) || 30
  });
  const updated = sortAndTrimTop5(current);
  localStorage.setItem(RANKING_STORAGE_KEY, JSON.stringify(updated));
  renderRankingTable(updated);
  return updated;
}

function clearTop5Records() {
  localStorage.removeItem(RANKING_STORAGE_KEY);
  renderRankingTable([]);
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function renderRankingTable(records = getTop5Records()) {
  const tbody = document.getElementById("rankingTableBody");
  if (!tbody) return;

  if (!records.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="empty-row">Chưa có thành tích nào. Hãy bắt đầu chơi!</td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = records
    .map(
      (item, idx) => `
      <tr>
        <td><strong>#${idx + 1}</strong></td>
        <td>${escapeHtml(item.name)}</td>
        <td>${escapeHtml(item.mssv)}</td>
        <td><strong>${item.score}</strong></td>
        <td>${escapeHtml(item.levelLabel)}</td>
        <td>${item.duration}s</td>
      </tr>
    `
    )
    .join("");
}

document.addEventListener("DOMContentLoaded", () => {
  renderRankingTable();
  const clearBtn = document.getElementById("clearRankingBtn");
  if (clearBtn) {
    clearBtn.addEventListener("click", clearTop5Records);
  }
});
