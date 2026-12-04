import { BOOKS, getStatus } from "../lib/progress.js";

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
}

export function renderQuickShelf(state) {
  const shelfPills = document.getElementById("shelf-pills");
  const stats = document.getElementById("journey-stats");
  const unlocked = BOOKS.filter((book) => getStatus(book, state.completed) === "unlocked");
  const lockedCount = BOOKS.filter((book) => getStatus(book, state.completed) === "locked").length;
  const completedCount = state.completed.length;

  stats.innerHTML = [
    { label: "Read", value: completedCount, className: "stat-read" },
    { label: "Ready", value: unlocked.length, className: "stat-ready" },
    { label: "To unlock", value: lockedCount, className: "stat-locked" },
  ].map((item) => `<div class="journey-stat ${item.className}"><strong>${item.value}</strong><span>${item.label}</span></div>`).join("");

  const prioritized = [
    ...state.readingIds.map((id) => unlocked.find((book) => book.id === id)).filter(Boolean),
    ...state.upNextIds.map((id) => unlocked.find((book) => book.id === id)).filter(Boolean),
  ];
  const prioritizedIds = new Set(prioritized.map((book) => book.id));
  const suggestions = unlocked
    .filter((book) => !prioritizedIds.has(book.id))
    .sort((a, b) => a.browseOrder - b.browseOrder);
  const picks = [...prioritized, ...suggestions].slice(0, 5);

  if (picks.length === 0) {
    shelfPills.innerHTML = `<div class="journey-empty">You’ve completed everything currently available. Keep exploring the collection to see what comes next.</div>`;
    return;
  }

  shelfPills.innerHTML = picks.map((book) => {
    const isReading = state.readingIds.includes(book.id);
    const isUpNext = state.upNextIds.includes(book.id);
    const status = isReading ? "Currently reading" : isUpNext ? "Up next" : "Ready when you are";
    const statusClass = isReading ? "pick-reading" : isUpNext ? "pick-upnext" : "pick-ready";
    return `
      <button type="button" class="journey-pick ${statusClass}" data-jump="${book.id}">
        <span class="pick-status">${status}</span>
        <strong>${escapeHtml(book.title)}</strong>
        <span class="pick-series">${escapeHtml(book.series)}</span>
        <span class="pick-open">View book <span aria-hidden="true">→</span></span>
      </button>
    `;
  }).join("");
}
