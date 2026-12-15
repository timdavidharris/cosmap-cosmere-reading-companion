import { state } from "../state.js";
import { updateProgressAndCounts } from "./header.js";
import { renderQuickShelf } from "./quickShelf.js";
import { renderContent as renderBooks } from "./bookViews.js";
import { renderAchievements } from "./achievements.js";

export function renderContent() {
  renderBooks(state);
  const exploreAllButton = document.getElementById("explore-all-books");
  if (exploreAllButton) exploreAllButton.hidden = !state.starterOnly;
}

export function refreshAll({ highlightRecommendations = false } = {}) {
  updateProgressAndCounts(state);
  renderQuickShelf(state, { highlightRecommendations });
  renderAchievements(state.completed);
  renderContent();
}
