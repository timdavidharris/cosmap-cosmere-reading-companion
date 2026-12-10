import { state } from "../state.js";
import { updateProgressAndCounts } from "./header.js";
import { renderQuickShelf } from "./quickShelf.js";
import { renderContent as renderBooks } from "./bookViews.js";
import { populateFilterOptions } from "./filterOptions.js";

export function renderContent() {
  renderBooks(state);
}

export function refreshAll() {
  populateFilterOptions();
  updateProgressAndCounts(state);
  renderQuickShelf(state);
  renderContent();
}
