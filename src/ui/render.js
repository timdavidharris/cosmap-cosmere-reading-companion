import { state } from "../state.js";
import { updateProgressAndCounts } from "./header.js";
import { renderQuickShelf } from "./quickShelf.js";
import { renderContent as renderBooks } from "./bookViews.js";
import { renderAchievements } from "./achievements.js";

export function renderContent() {
  renderBooks(state);
}

export function refreshAll() {
  updateProgressAndCounts(state);
  renderQuickShelf(state);
  renderAchievements(state.completed);
  renderContent();
}
