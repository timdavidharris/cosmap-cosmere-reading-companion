import { getAchievementOverview, getNewlyUnlockedAchievements } from "../lib/achievements.js";
import { escapeHtml } from "../lib/html.js";

export function renderAchievements(completedWorkIds = []) {
  const { unlocked, unlockedCount, lockedCount } = getAchievementOverview(completedWorkIds);
  const unlockedCountNode = document.getElementById("achievements-unlocked-count");
  const lockedCountNode = document.getElementById("achievements-locked-count");
  const modalLockedCountNode = document.getElementById("achievements-modal-locked-count");
  if (unlockedCountNode) unlockedCountNode.textContent = `${unlockedCount} unlocked`;
  if (lockedCountNode) lockedCountNode.textContent = `${lockedCount} locked`;
  if (modalLockedCountNode) modalLockedCountNode.textContent = String(lockedCount);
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
let confettiCleanupTimeout;
let activeConfettiLayer;

function hideAchievementToast() {
  const toast = document.getElementById("achievement-unlock-toast");
  const trigger = document.getElementById("achievements-trigger");
  if (toast) toast.hidden = true;
  trigger?.classList.remove("achievement-unlock-pulse");
  window.clearTimeout(achievementToastTimeout);
}

function celebrateAchievementUnlock() {
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

  const particleCount = 42;
  const colors = ["#d7a84b", "#8cbb9b", "#7b9fc4", "#c98269", "#a88ac4"];
  const layer = document.createElement("div");
  layer.className = "achievement-confetti";
  layer.setAttribute("aria-hidden", "true");

  for (let index = 0; index < particleCount; index += 1) {
    const particle = document.createElement("span");
    particle.className = "achievement-confetti-piece";
    particle.style.left = `${Math.random() * 100}%`;
    particle.style.setProperty("--drift", `${Math.round((Math.random() - 0.5) * 240)}px`);
    particle.style.setProperty("--spin", `${Math.round(Math.random() * 1080 - 540)}deg`);
    particle.style.setProperty("--duration", `${1.7 + Math.random() * 1.1}s`);
    particle.style.setProperty("--delay", `${Math.random() * 0.35}s`);
    particle.style.backgroundColor = colors[index % colors.length];
    particle.style.borderRadius = index % 3 === 0 ? "50%" : "2px";
    layer.append(particle);
  }

  // Replace any still-running burst so cancelled cleanup never strands old layers.
  window.clearTimeout(confettiCleanupTimeout);
  activeConfettiLayer?.remove();
  activeConfettiLayer = layer;
  document.body.append(layer);
  confettiCleanupTimeout = window.setTimeout(() => {
    if (activeConfettiLayer === layer) {
      layer.remove();
      activeConfettiLayer = null;
    }
  }, 3200);
}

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

  celebrateAchievementUnlock();
  window.clearTimeout(achievementToastTimeout);
  achievementToastTimeout = window.setTimeout(hideAchievementToast, 6500);
}

export function bindAchievements() {
  const trigger = document.getElementById("achievements-trigger");
  const modal = document.getElementById("achievements-modal");
  const close = document.getElementById("achievements-close");
  const toastOpen = document.getElementById("achievement-unlock-open");
  const toastClose = document.getElementById("achievement-unlock-dismiss");
  if (!trigger || !modal || !close) return;

  toastOpen?.addEventListener("click", () => {
    hideAchievementToast();
    if (!modal.open) modal.showModal();
  });
  toastClose?.addEventListener("click", hideAchievementToast);

  trigger.addEventListener("click", () => modal.showModal());
  close.addEventListener("click", () => modal.close());
}
