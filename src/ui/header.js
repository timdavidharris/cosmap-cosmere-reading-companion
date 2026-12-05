import { getProgressSummary } from "../lib/progress.js";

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
  progressGauge.setAttribute("aria-valuemax", total);
  progressGauge.setAttribute("aria-valuenow", done);


  document.getElementById("count-unlocked").textContent = unlockedCount;
  document.getElementById("count-unread").textContent = unlockedCount + lockedCount;
  document.getElementById("count-locked").textContent = lockedCount;
  document.getElementById("count-completed").textContent = completedCount;
  document.getElementById("count-all").textContent = total;
}
