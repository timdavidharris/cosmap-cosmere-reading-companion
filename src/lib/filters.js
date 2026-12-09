import { BOOKS, getStatus, getWorkMetadataValue } from "./catalog.js";
import { getMoodGroups } from "./moods.js";

// Search indexes only values authorized by the central catalog boundary.
export function getBookSearchText(book, completedWorkIds = []) {
  const visibleFields = [
    "title",
    "series",
    "world",
    "length",
    "publicationDate",
    "vibe",
    "moods",
    "keyCharacters",
    "crossovers",
  ].flatMap((field) => {
    const value = getWorkMetadataValue(book, field, completedWorkIds);
    return Array.isArray(value) ? value : [value];
  });
  return visibleFields
    .filter((value) => typeof value === "string")
    .join(" ")
    .toLowerCase();
}

function compareApprovedValues(a, b, field, completedWorkIds, direction = 1) {
  const left = getWorkMetadataValue(a, field, completedWorkIds);
  const right = getWorkMetadataValue(b, field, completedWorkIds);
  if (left === undefined || right === undefined) return 0;
  if (typeof left === "number" && typeof right === "number") return direction * (left - right);
  if (typeof left === "string" && typeof right === "string") {
    return direction * left.localeCompare(right);
  }
  return 0;
}

export function getFilteredAndSortedBooks(state) {
  const q = state.searchQuery.trim().toLowerCase();

  const filtered = BOOKS.filter((book) => {
    const status = getStatus(book, state.completed);
    if (state.activeTab === "unlocked" && status !== "unlocked") return false;
    if (state.activeTab === "unread" && status === "completed") return false;
    if (state.activeTab === "locked" && status !== "locked") return false;
    if (state.activeTab === "completed" && status !== "completed") return false;

    if (state.moodFilter !== "ALL" && !getMoodGroups(book, state.completed).includes(state.moodFilter)) return false;
    if (state.worldFilter !== "ALL"
      && getWorkMetadataValue(book, "world", state.completed) !== state.worldFilter) return false;
    if (q && !getBookSearchText(book, state.completed).includes(q)) return false;
    return true;
  });

  const statusWeight = (book) => {
    const status = getStatus(book, state.completed);
    if (status === "completed") return 4;
    if (state.readingIds.includes(book.id)) return 0;
    if (state.upNextIds.includes(book.id)) return 1;
    if (status === "unlocked") return 2;
    return 3;
  };
  const originalOrder = new Map(BOOKS.map((book, index) => [book.id, index]));

  return filtered.sort((a, b) => {
    if (state.sortBy === "readiness") {
      return statusWeight(a) - statusWeight(b)
        || originalOrder.get(a.id) - originalOrder.get(b.id);
    }
    if (state.sortBy === "recommended") {
      return compareApprovedValues(a, b, "startingPathOrder", state.completed)
        || originalOrder.get(a.id) - originalOrder.get(b.id);
    }
    if (state.sortBy === "chronological") {
      return compareApprovedValues(a, b, "chronoOrder", state.completed)
        || originalOrder.get(a.id) - originalOrder.get(b.id);
    }
    if (state.sortBy === "publication-oldest" || state.sortBy === "publication-newest") {
      const direction = state.sortBy === "publication-oldest" ? 1 : -1;
      return compareApprovedValues(a, b, "publicationDate", state.completed, direction)
        || originalOrder.get(a.id) - originalOrder.get(b.id);
    }
    if (state.sortBy === "shortest" || state.sortBy === "longest") {
      const direction = state.sortBy === "shortest" ? 1 : -1;
      return compareApprovedValues(a, b, "hours", state.completed, direction)
        || originalOrder.get(a.id) - originalOrder.get(b.id);
    }
    return originalOrder.get(a.id) - originalOrder.get(b.id);
  });
}
