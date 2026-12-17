import { getProgressByWorkType, getProgressSummary } from "../lib/catalog.js";

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

export function renderProgressBreakdown(state) {
  const list = document.getElementById("progress-breakdown-list");
  if (!list) return;

  const breakdown = getProgressByWorkType(state.completed);
  list.innerHTML = breakdown.map(({ workType, completed, total }) => {
    const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
    return `<li class="progress-breakdown-item">
      <div class="progress-breakdown-item-heading">
        <span>${escapeHtml(workType)}</span>
        <strong>${completed} of ${total}</strong>
      </div>
      <div class="progress-breakdown-gauge" role="img" aria-label="${escapeHtml(workType)}: ${completed} of ${total} completed (${percentage}%).">
        <svg viewBox="0 0 160 92" aria-hidden="true" focusable="false">
          <path class="progress-breakdown-gauge-track" d="M 12 80 A 68 68 0 0 1 148 80" />
          <path class="progress-breakdown-gauge-fill" d="M 12 80 A 68 68 0 0 1 148 80" pathLength="100" style="stroke-dasharray: 100; stroke-dashoffset: ${100 - percentage}" />
        </svg>
        <span class="progress-breakdown-gauge-value">${percentage}%</span>
      </div>
    </li>`;
  }).join("");
}

export function bindProgressBreakdown() {
  const trigger = document.getElementById("journey-progress");
  const dialog = document.getElementById("progress-breakdown-dialog");
  const closeButton = document.getElementById("progress-breakdown-close");
  if (!trigger || !dialog || !closeButton || trigger.dataset.progressBreakdownBound === "true") return;

  trigger.dataset.progressBreakdownBound = "true";
  trigger.addEventListener("click", () => {
    if (!dialog.open) dialog.showModal();
    trigger.setAttribute("aria-expanded", "true");
  });
  closeButton.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    trigger.setAttribute("aria-expanded", "false");
    trigger.focus();
  });
}

export function updateProgressAndCounts(state) {
  const { total, completed: done, unlocked: unlockedCount, locked: lockedCount } = getProgressSummary(state.completed);
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);

  document.getElementById("progress-text").textContent = `${done} of ${total} books read`;
  document.getElementById("progress-percent").textContent = `${pct}%`;
  const progressArc = document.getElementById("progress-fill");
  const arcLength = progressArc.getTotalLength();
  progressArc.style.strokeDasharray = arcLength;
  progressArc.style.strokeDashoffset = arcLength * (1 - pct / 100);
  const progressGauge = document.getElementById("journey-progress");
  progressGauge.setAttribute("aria-label", `View reading progress breakdown. ${done} of ${total} works completed (${pct}%).`);

  renderProgressBreakdown(state);

  document.getElementById("count-unlocked").textContent = unlockedCount;
  document.getElementById("count-unread").textContent = unlockedCount + lockedCount;
  document.getElementById("count-locked").textContent = lockedCount;
  document.getElementById("count-completed").textContent = done;
  document.getElementById("count-all").textContent = total;
}
