import { BOOKS, getStatus, getWorkMetadataValue } from "./catalog.js";
import { getBrowseCategories } from "./browseCategories.js";
import { compareBookLengths, getBookLengthDisplay } from "./bookMeasurements.js";

// Search indexes only fields approved by the same policy used by rendering.
export function getBookSearchText(book, completedWorkIds = []) {
  const visibleFields = [
    "title",
    "series",
    "world",
    "publicationDate",
    "vibe",
    "browseCategories",
    "mainCharacters",
  ].flatMap((field) => {
    const value = getWorkMetadataValue(book, field, completedWorkIds);
    return Array.isArray(value) ? value : [value];
  });
  const measurements = getWorkMetadataValue(book, "measurements", completedWorkIds) ?? {};
  const measurementText = getBookLengthDisplay({ measurements }, "both")?.text ?? "";
  return [...visibleFields, measurementText]
    .filter((value) => typeof value === "string")
    .join(" ")
    .toLowerCase();
}

export function getFilteredAndSortedBooks(state, books = BOOKS) {
  const q = state.searchQuery.trim().toLowerCase();

  const filtered = books.filter((b) => {
    const st = getStatus(b, state.completed);
    if (state.activeTab === "unlocked" && st !== "unlocked") return false;
    if (state.activeTab === "unread" && st === "completed") return false;
    if (state.activeTab === "locked" && st !== "locked") return false;
    if (state.activeTab === "completed" && st !== "completed") return false;

    if (state.browseCategoryFilter !== "ALL" && !getBrowseCategories(b, state.completed).includes(state.browseCategoryFilter)) return false;
    if (state.worldFilter !== "ALL" && b.world !== state.worldFilter) return false;

    if (q && !getBookSearchText(b, state.completed).includes(q)) return false;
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
        const startOrder = ["warbreaker", "final-empire", "way-of-kings"];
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
    if (state.sortBy === "recommended") {
      const aOrder = a.startingPathOrder ?? Number.POSITIVE_INFINITY;
      const bOrder = b.startingPathOrder ?? Number.POSITIVE_INFINITY;
      return aOrder - bOrder || a.browseOrder - b.browseOrder;
    }
    if (state.sortBy === "chronological") return a.chronoOrder - b.chronoOrder;
    if (state.sortBy === "publication-oldest") return a.publicationDate.localeCompare(b.publicationDate) || a.browseOrder - b.browseOrder;
    if (state.sortBy === "publication-newest") return b.publicationDate.localeCompare(a.publicationDate) || a.browseOrder - b.browseOrder;
    if (state.sortBy === "shortest") return compareBookLengths(a, b, state.bookLengthDisplay, 1) || a.browseOrder - b.browseOrder;
    if (state.sortBy === "longest") return compareBookLengths(a, b, state.bookLengthDisplay, -1) || a.browseOrder - b.browseOrder;
    return a.browseOrder - b.browseOrder;
  });
}
