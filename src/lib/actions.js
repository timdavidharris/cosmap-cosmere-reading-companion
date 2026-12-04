import { BOOK_MAP, getStatus } from "./progress.js";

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
    if (!book || claimed.has(id) || getStatus(book, state.completed) !== "unlocked") return false;
    claimed.add(id);
    return true;
  });
  state.upNextIds = state.upNextIds.filter((id) => {
    const book = BOOK_MAP[id];
    if (!book || claimed.has(id) || getStatus(book, state.completed) !== "unlocked") return false;
    claimed.add(id);
    return true;
  });

  // Remove deprecated scalar fields so they cannot accidentally be persisted.
  delete state.readingId;
  delete state.upNextId;
}

export function setCompleted(state, id, isDone) {
  if (!BOOK_MAP[id]) return;
  if (isDone) {
    if (!state.completed.includes(id)) state.completed.push(id);
    state.readingIds = (state.readingIds ?? []).filter((x) => x !== id);
    state.upNextIds = (state.upNextIds ?? []).filter((x) => x !== id);
  } else {
    state.completed = state.completed.filter((x) => x !== id);
  }
  normalize(state);
}

export function toggleReading(state, id) {
  if (!BOOK_MAP[id]) return;
  normalize(state);
  if (state.readingIds.includes(id)) {
    state.readingIds = state.readingIds.filter((x) => x !== id);
  } else if (getStatus(BOOK_MAP[id], state.completed) === "unlocked") {
    state.upNextIds = state.upNextIds.filter((x) => x !== id);
    state.readingIds.push(id);
  }
  normalize(state);
}

export function toggleUpNext(state, id) {
  if (!BOOK_MAP[id]) return;
  normalize(state);
  if (state.upNextIds.includes(id)) {
    state.upNextIds = state.upNextIds.filter((x) => x !== id);
  } else if (getStatus(BOOK_MAP[id], state.completed) === "unlocked") {
    state.readingIds = state.readingIds.filter((x) => x !== id);
    state.upNextIds.push(id);
  }
  normalize(state);
}

export function clearProgress(state) {
  state.completed = [];
  state.readingIds = [];
  state.upNextIds = [];
  delete state.readingId;
  delete state.upNextId;
}
