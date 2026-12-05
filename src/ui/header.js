import { BOOKS, getStatus } from "../lib/progress.js";

export function updateProgressAndCounts(state) {
  const total = BOOKS.length;
  const done = state.completed.length;
  const pct = Math.round((done / total) * 100);

  document.getElementById("progress-text").textContent = `${done} / ${total} · ${pct}%`;
  document.getElementById("progress-fill").style.width = `${pct}%`;
  const progressTrack = document.querySelector(".progress-bar-bg");
  progressTrack.setAttribute("aria-valuemax", total);
  progressTrack.setAttribute("aria-valuenow", done);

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
