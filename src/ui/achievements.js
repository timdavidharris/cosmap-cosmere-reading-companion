import { ACHIEVEMENT_CATEGORIES, getAchievementOverview } from "../lib/achievements.js";
import { escapeHtml } from "../lib/html.js";

export function renderAchievements(completedWorkIds = []) {
  const container = document.getElementById("achievements-content");
  if (!container) return;

  const { unlockedCount, locked } = getAchievementOverview(completedWorkIds);
  const total = unlockedCount + locked.length;
  const countLabel = `${unlockedCount} ${unlockedCount === 1 ? "achievement" : "achievements"} unlocked`;
  const count = document.getElementById("achievements-count");
  if (count) count.textContent = countLabel;

  if (locked.length === 0) {
    container.innerHTML = '<p class="achievements-complete">You’ve completed every achievement. Your reading progress is the reward.</p>';
    return;
  }

  container.innerHTML = ACHIEVEMENT_CATEGORIES.map((category) => {
    const categoryAchievements = locked.filter((achievement) => achievement.category === category);
    const cards = categoryAchievements.length
      ? categoryAchievements.map((achievement) => `
        <article class="achievement-card">
          <div class="achievement-card-heading">
            <h4>${escapeHtml(achievement.title)}</h4>
            <span class="achievement-progress-count">${achievement.completedCount} / ${achievement.requiredCount}</span>
          </div>
          <p>${escapeHtml(achievement.description)}</p>
          <div class="achievement-progress" role="progressbar"
            aria-label="Progress toward ${escapeHtml(achievement.title)}"
            aria-valuemin="0" aria-valuemax="${achievement.requiredCount}"
            aria-valuenow="${achievement.completedCount}">
            <span style="width: ${achievement.progressPercent}%"></span>
          </div>
        </article>
      `).join("")
      : '<p class="achievements-category-empty">No locked achievements in this category.</p>';

    return `
      <section class="achievement-category" aria-labelledby="achievement-category-${category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}">
        <h3 id="achievement-category-${category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}">${escapeHtml(category)}</h3>
        <div class="achievement-cards">${cards}</div>
      </section>
    `;
  }).join("");
}
