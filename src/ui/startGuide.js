import { jumpToBook } from "./jump.js";
import { BOOKS, getApprovedTeaser } from "../lib/catalog.js";
import { state } from "../state.js";
import { saveStarterOnlyPreference } from "../lib/storage.js";
import { renderContent } from "./render.js";

export function bindStartGuide() {
  const trigger = document.getElementById("start-guide-trigger");
  const dialog = document.getElementById("start-guide-modal");
  const closeButton = document.getElementById("start-guide-close");
  const exploreButton = document.getElementById("start-guide-explore");
  if (!trigger || !dialog || !closeButton || !exploreButton) return;

  const booksById = new Map(BOOKS.map((book) => [book.id, book]));
  for (const teaserElement of document.querySelectorAll?.("[data-start-teaser]") ?? []) {
    const teaser = getApprovedTeaser(booksById.get(teaserElement.dataset.startTeaser));
    teaserElement.textContent = teaser ?? "";
  }

  let restoreTriggerFocus = true;
  trigger.addEventListener("click", () => {
    restoreTriggerFocus = true;
    dialog.showModal();
    closeButton.focus();
  });

  closeButton.addEventListener("click", () => dialog.close());
  exploreButton.addEventListener("click", () => {
    state.starterOnly = false;
    state.prioritizeStartHere = false;
    saveStarterOnlyPreference(false);
    renderContent();
    dialog.close();
  });

  dialog.addEventListener("click", (event) => {
    const recommendation = event.target.closest("[data-start-book]");
    if (!recommendation) return;
    restoreTriggerFocus = false;
    dialog.close();
    jumpToBook(recommendation.dataset.startBook);
  });

  // Native dialog handling closes on Escape and restores focus to its opener.
  dialog.addEventListener("close", () => {
    if (restoreTriggerFocus) trigger.focus();
    restoreTriggerFocus = true;
  });
}
