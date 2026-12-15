import { getAchievementOverview } from "../lib/achievements.js";
import { escapeHtml } from "../lib/html.js";

export function renderAchievements(completedWorkIds = []) {
  const { unlocked, lockedCount } = getAchievementOverview(completedWorkIds);
  const count = document.getElementById("achievements-locked-count");
  if (count) count.textContent = String(lockedCount);

  const container = document.getElementById("achievements-unlocked");
  if (!container) return;

  if (unlocked.length === 0) {
    container.innerHTML = '<p class="achievements-empty">Complete reading milestones to reveal them here.</p>';
    return;
  }

  container.innerHTML = unlocked.map(({ title, category }) => `
    <li class="achievement-unlocked-item">
      <span class="achievement-unlocked-icon" aria-hidden="true">✦</span>
      <span><strong>${escapeHtml(title)}</strong><small>${escapeHtml(category)}</small></span>
    </li>
  `).join("");
}

export function bindAchievements() {
  const trigger = document.getElementById("achievements-trigger");
  const modal = document.getElementById("achievements-modal");
  const close = document.getElementById("achievements-close");
  if (!trigger || !modal || !close) return;

  trigger.addEventListener("click", () => modal.showModal());
  close.addEventListener("click", () => modal.close());
}
