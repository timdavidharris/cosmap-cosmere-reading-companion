import { BOOKS, getStatus } from "../lib/progress.js";

export function renderQuickShelf(state) {
  const shelfPills = document.getElementById("shelf-pills");
  const unlockedBooks = BOOKS
    .filter((b) => getStatus(b, state.completed) === "unlocked")
    .sort((a, b) => {
      if (a.id === state.readingId) return -1;
      if (b.id === state.readingId) return 1;
      if (a.id === state.upNextId) return -1;
      if (b.id === state.upNextId) return 1;
      return a.browseOrder - b.browseOrder;
    });

  if (unlockedBooks.length === 0) {
    shelfPills.innerHTML = `<span style="color: var(--text-muted); font-size: 0.85rem;">All currently unlocked titles are completed!</span>`;
    return;
  }

  shelfPills.innerHTML = unlockedBooks.map((b) => {
    let extraClass = "";
    let tag = "";
    if (b.id === state.readingId) {
      extraClass = "is-reading";
      tag = "📖 Reading: ";
    } else if (b.id === state.upNextId) {
      extraClass = "is-upnext";
      tag = "⏭ Up Next: ";
    }
    return `<button type="button" class="shelf-pill ${extraClass}" data-jump="${b.id}">${tag}${b.title}</button>`;
  }).join("");
}
