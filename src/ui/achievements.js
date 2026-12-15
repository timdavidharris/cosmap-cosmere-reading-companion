import { getAchievementOverview, getNewlyUnlockedAchievements } from "../lib/achievements.js";
import { escapeHtml } from "../lib/html.js";

export function renderAchievements(completedWorkIds = []) {
  const { unlocked, unlockedCount, lockedCount } = getAchievementOverview(completedWorkIds);
  const unlockedCountNode = document.getElementById("achievements-unlocked-count");
  const lockedCountNode = document.getElementById("achievements-locked-count");
  if (unlockedCountNode) unlockedCountNode.textContent = `${unlockedCount} unlocked`;
  if (lockedCountNode) lockedCountNode.textContent = `${lockedCount} locked`;
  const trigger = document.getElementById("achievements-trigger");
  if (trigger) trigger.setAttribute("aria-label", `View achievements: ${unlockedCount} unlocked, ${lockedCount} locked`);

  const container = document.getElementById("achievements-unlocked");
  if (!container) return;

  if (unlocked.length === 0) {
    container.innerHTML = '<p class="achievements-empty">Complete reading milestones to reveal them here.</p>';
    return;
  }

  container.innerHTML = unlocked.map(({ title, category, description }) => `
    <li class="achievement-unlocked-item">
      <span class="achievement-unlocked-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" focusable="false">
          <circle cx="12" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.6"/>
          <path d="m8.2 13.1-1.1 8.1 4.9-2.8 4.9 2.8-1.1-8.1" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
        </svg>
      </span>
      <span class="achievement-unlocked-copy"><strong>${escapeHtml(title)}</strong><small>${escapeHtml(category)}</small><p>Unlocked by: ${escapeHtml(description)}</p></span>
    </li>
  `).join("");
}

let achievementToastTimeout;

export function notifyNewAchievements(previousCompletedWorkIds, completedWorkIds) {
  const newlyUnlocked = getNewlyUnlockedAchievements(previousCompletedWorkIds, completedWorkIds);
  if (!newlyUnlocked.length) return;

  const toast = document.getElementById("achievement-unlock-toast");
  const message = document.getElementById("achievement-unlock-message");
  const trigger = document.getElementById("achievements-trigger");
  if (!toast || !message || !trigger) return;

  message.textContent = newlyUnlocked.map(({ title }) => title).join(" · ");
  toast.hidden = false;
  trigger.classList.remove("achievement-unlock-pulse");
  // Restart the short highlight when another completion earns more achievements.
  void trigger.offsetWidth;
  trigger.classList.add("achievement-unlock-pulse");

  window.clearTimeout(achievementToastTimeout);
  achievementToastTimeout = window.setTimeout(() => {
    toast.hidden = true;
    trigger.classList.remove("achievement-unlock-pulse");
  }, 6500);
}

export function bindAchievements() {
  const trigger = document.getElementById("achievements-trigger");
  const modal = document.getElementById("achievements-modal");
  const close = document.getElementById("achievements-close");
  const toast = document.getElementById("achievement-unlock-toast");
  const toastClose = document.getElementById("achievement-unlock-dismiss");
  if (!trigger || !modal || !close) return;
  toastClose?.addEventListener("click", () => {
    toast.hidden = true;
    window.clearTimeout(achievementToastTimeout);
  });

  trigger.addEventListener("click", () => modal.showModal());
  close.addEventListener("click", () => modal.close());
}
