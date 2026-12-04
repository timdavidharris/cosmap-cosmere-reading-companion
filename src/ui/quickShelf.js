import { BOOKS, getStatus } from "../lib/progress.js";

export function renderQuickShelf(state) {
  const shelfPills = document.getElementById("shelf-pills");
  const unlockedBooks = BOOKS
    .filter((b) => getStatus(b, state.completed) === "unlocked")
    .sort((a, b) => {
      const aReading = state.readingIds.indexOf(a.id);
      const bReading = state.readingIds.indexOf(b.id);
      if (aReading !== -1 || bReading !== -1) return (aReading === -1 ? Infinity : aReading) - (bReading === -1 ? Infinity : bReading);
      const aUpNext = state.upNextIds.indexOf(a.id);
      const bUpNext = state.upNextIds.indexOf(b.id);
      if (aUpNext !== -1 || bUpNext !== -1) return (aUpNext === -1 ? Infinity : aUpNext) - (bUpNext === -1 ? Infinity : bUpNext);
      return a.browseOrder - b.browseOrder;
    });

  if (unlockedBooks.length === 0) {
    shelfPills.innerHTML = `<span style="color: var(--text-muted); font-size: 0.85rem;">All currently unlocked titles are completed!</span>`;
    return;
  }

  shelfPills.innerHTML = unlockedBooks.map((b) => {
    let extraClass = "";
    let tag = "";
    if (state.readingIds.includes(b.id)) {
      extraClass = "is-reading";
      tag = "📖 Reading: ";
    } else if (state.upNextIds.includes(b.id)) {
      extraClass = "is-upnext";
      tag = "⏭ Up Next: ";
    }
    return `<button type="button" class="shelf-pill ${extraClass}" data-jump="${b.id}">${tag}${b.title}</button>`;
  }).join("");
}
