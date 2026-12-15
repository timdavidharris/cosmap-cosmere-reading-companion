import { BOOKS, getCollectionsForWork, getStatus, getWorkMetadataValue } from "./catalog.js";
import { getBrowseCategories } from "./browseCategories.js";
import { compareBookLengths, getBookLengthDisplay } from "./bookMeasurements.js";
import { START_HERE_BOOK_IDS } from "./startHere.js";

// Search indexes only fields approved by the same policy used by rendering.
export function getBookSearchText(book, completedWorkIds = [], collections) {
  const visibleFields = [
    "title",
    "series",
    "world",
    "publicationDate",
    "browseCategories",
    "mainCharacters",
  ].flatMap((field) => {
    const value = getWorkMetadataValue(book, field, completedWorkIds);
    return Array.isArray(value) ? value : [value];
  });
  const collectionTitles = getCollectionsForWork(book?.id, collections).map(({ title }) => title);
  const measurements = getWorkMetadataValue(book, "measurements", completedWorkIds) ?? {};
  const measurementText = getBookLengthDisplay({ measurements }, "both")?.text ?? "";
  return [...visibleFields, ...collectionTitles, measurementText]
    .filter((value) => typeof value === "string")
    .join(" ")
    .toLowerCase();
}

export function getFilteredAndSortedBooks(state, books = BOOKS, collections) {
  const q = state.searchQuery.trim().toLowerCase();

  const filtered = books.filter((b) => {
    if (state.starterOnly && !START_HERE_BOOK_IDS.includes(b.id)) return false;
    const st = getStatus(b, state.completed);
    if (state.activeTab === "unlocked" && st !== "unlocked") return false;
    if (state.activeTab === "unread" && st === "completed") return false;
    if (state.activeTab === "locked" && st !== "locked") return false;
    if (state.activeTab === "completed" && st !== "completed") return false;

    if (state.browseCategoryFilter !== "ALL" && !getBrowseCategories(b, state.completed).includes(state.browseCategoryFilter)) return false;
    if (state.worldFilter !== "ALL" && b.world !== state.worldFilter) return false;

    if (q && !getBookSearchText(b, state.completed, collections).includes(q)) return false;
    return true;
  });

  const statusWeight = (b) => {
    const st = getStatus(b, state.completed);
    if (st === "completed") return 4;
    if (state.readingIds.includes(b.id)) return 0;
    if (state.upNextIds.includes(b.id)) return 1;
    if (st === "unlocked") return 2;
    return 3;
  };

  return filtered.sort((a, b) => {
    if (state.sortBy === "readiness") {
      if (state.prioritizeStartHere) {
        const startOrder = START_HERE_BOOK_IDS;
        const aStart = startOrder.indexOf(a.id);
        const bStart = startOrder.indexOf(b.id);
        if (aStart !== -1 || bStart !== -1) {
          if (aStart === -1) return 1;
          if (bStart === -1) return -1;
          if (aStart !== bStart) return aStart - bStart;
        }
      }
      const wDiff = statusWeight(a) - statusWeight(b);
      if (wDiff !== 0) return wDiff;
      if (state.readingIds.includes(a.id) && state.readingIds.includes(b.id)) {
        return state.readingIds.indexOf(a.id) - state.readingIds.indexOf(b.id);
      }
      if (state.upNextIds.includes(a.id) && state.upNextIds.includes(b.id)) {
        return state.upNextIds.indexOf(a.id) - state.upNextIds.indexOf(b.id);
      }
      return a.browseOrder - b.browseOrder;
    }
    if (state.sortBy === "chronological") return a.chronoOrder - b.chronoOrder;
    if (state.sortBy === "publication-oldest") return a.publicationDate.localeCompare(b.publicationDate) || a.browseOrder - b.browseOrder;
    if (state.sortBy === "publication-newest") return b.publicationDate.localeCompare(a.publicationDate) || a.browseOrder - b.browseOrder;
    if (state.sortBy === "shortest") return compareBookLengths(a, b, state.bookLengthDisplay, 1) || a.browseOrder - b.browseOrder;
    if (state.sortBy === "longest") return compareBookLengths(a, b, state.bookLengthDisplay, -1) || a.browseOrder - b.browseOrder;
    return a.browseOrder - b.browseOrder;
  });
}
