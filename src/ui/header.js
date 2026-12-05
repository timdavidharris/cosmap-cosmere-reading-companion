import { BOOKS, getStatus } from "../lib/progress.js";

export function updateProgressAndCounts(state) {
  const total = BOOKS.length;
  const done = state.completed.length;
  const pct = Math.round((done / total) * 100);

  document.getElementById("progress-text").textContent = `${done} of `${total} books read`;
  document.getElementById("progress-percent").textContent = `${pct}%`;
  const progressArc = document.getElementById("progress-fill");
  const arcLength = progressArc.getTotalLength();
  progressArc.style.strokeDasharray = arcLength;
  progressArc.style.strokeDashoffset = arcLength * (1 - pct / 100);
  const progressGauge = document.getElementById("journey-progress");
  progressGauge.setAttribute("aria-valuemax", total);
  progressGauge.setAttribute("aria-valuenow", done);

  let unlockedCount = 0;
  let lockedCount = 0;
  let completedCount = 0;

  BOOKS.forEach((b) => {
    const st = getStatus(b, state.completed);
    if (st === "unlocked") unlockedCount++;
    else if (st === "locked") lockedCount++;
    else completedCount++;
  });

  document.getElementById("count-unlocked").textContent = unlockedCount;
  document.getElementById("count-unread").textContent = unlockedCount + lockedCount;
  document.getElementById("count-locked").textContent = lockedCount;
  document.getElementById("count-completed").textContent = completedCount;
  document.getElementById("count-all").textContent = total;
}
