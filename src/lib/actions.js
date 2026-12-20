import { BOOK_MAP, getStatus, isMainProgressWork } from "./catalog.js";

// Progress is normalized centrally so every UI action follows the same rules.
// A book may be completed, currently reading, or up next—but never more than one.
export function normalize(state) {
  state.completed = [...new Set(Array.isArray(state.completed) ? state.completed : [])]
    .filter((id) => typeof id === "string" && BOOK_MAP[id]);

  const legacyReading = state.readingIds ?? (state.readingId ? [state.readingId] : []);
  const legacyUpNext = state.upNextIds ?? (state.upNextId ? [state.upNextId] : []);
  state.readingIds = [...new Set(Array.isArray(legacyReading) ? legacyReading : [])];
  state.upNextIds = [...new Set(Array.isArray(legacyUpNext) ? legacyUpNext : [])];

  const claimed = new Set(state.completed);
  state.readingIds = state.readingIds.filter((id) => {
    const book = BOOK_MAP[id];
    if (!book || !isMainProgressWork(book) || claimed.has(id) || getStatus(book, state.completed) !== "unlocked") return false;
    claimed.add(id);
    return true;
  });
  state.upNextIds = state.upNextIds.filter((id) => {
    const book = BOOK_MAP[id];
    if (!book || !isMainProgressWork(book) || claimed.has(id) || getStatus(book, state.completed) !== "unlocked") return false;
    claimed.add(id);
    return true;
  });

  // Remove deprecated scalar fields so they cannot accidentally be persisted.
  delete state.readingId;
  delete state.upNextId;
}

// Locked completion is allowed only through an explicit caller-authorized override.
// Existing completed IDs are retained during normalization for out-of-order readers.
export function setCompleted(state, id, isDone, { allowLocked = false } = {}) {
  const book = BOOK_MAP[id];
  if (!book) return false;

  if (isDone) {
    if (getStatus(book, state.completed) === "locked" && !allowLocked) return false;
    if (!state.completed.includes(id)) state.completed.push(id);
    state.readingIds = (state.readingIds ?? []).filter((x) => x !== id);
    state.upNextIds = (state.upNextIds ?? []).filter((x) => x !== id);
  } else {
    state.completed = state.completed.filter((x) => x !== id);
  }
  normalize(state);
  return true;
}

/**
 * Move a completed work within the reader's personal history without changing
 * completion membership or either active reading shelf.
 */
export function moveCompleted(state, id, direction) {
  const completed = Array.isArray(state.completed) ? state.completed : [];
  const index = completed.indexOf(id);
  const offset = direction === "earlier" ? -1 : direction === "later" ? 1 : 0;
  const nextIndex = index + offset;
  if (index < 0 || offset === 0 || nextIndex < 0 || nextIndex >= completed.length) return false;

  const reordered = [...completed];
  [reordered[index], reordered[nextIndex]] = [reordered[nextIndex], reordered[index]];
  state.completed = reordered;
  return true;
}

function toggleShelf(state, id, shelf, otherShelf) {
  if (!isMainProgressWork(BOOK_MAP[id])) return;

  normalize(state);

  if (state[shelf].includes(id)) {
    state[shelf] = state[shelf].filter((bookId) => bookId !== id);
  } else if (getStatus(BOOK_MAP[id], state.completed) === "unlocked") {
    state[otherShelf] = state[otherShelf].filter((bookId) => bookId !== id);
    state[shelf].push(id);
  }

  normalize(state);
}

export function toggleReading(state, id) {
  toggleShelf(state, id, "readingIds", "upNextIds");
}

export function toggleUpNext(state, id) {
  toggleShelf(state, id, "upNextIds", "readingIds");
}

export function clearProgress(state) {
  state.completed = [];
  state.readingIds = [];
  state.upNextIds = [];
  delete state.readingId;
  delete state.upNextId;
}
