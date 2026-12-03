import { BOOK_MAP, getStatus } from "./progress.js";

// All changes to a user's progress go through these functions, so the rules
// live in one place (and are unit tested) instead of being scattered in click handlers.

// Keep progress consistent:
//  - drop unknown/duplicate book ids
//  - "reading" and "up next" must each be a single book that is currently unlocked
//  - one book can't be both reading and up next
export function normalize(state) {
  state.completed = [...new Set(state.completed)].filter((id) => BOOK_MAP[id]);
  for (const key of ["readingId", "upNextId"]) {
    const book = BOOK_MAP[state[key]];
    if (!book || getStatus(book, state.completed) !== "unlocked") state[key] = null;
  }
  if (state.readingId && state.readingId === state.upNextId) state.upNextId = null;
}

export function setCompleted(state, id, isDone) {
  if (!BOOK_MAP[id]) return;
  if (isDone) {
    if (!state.completed.includes(id)) state.completed.push(id);
  } else {
    state.completed = state.completed.filter((x) => x !== id);
  }
  normalize(state);
}

export function toggleReading(state, id) {
  if (!BOOK_MAP[id]) return;
  state.readingId = state.readingId === id ? null : id;
  if (state.upNextId === id) state.upNextId = null;
  normalize(state);
}

export function toggleUpNext(state, id) {
  if (!BOOK_MAP[id]) return;
  state.upNextId = state.upNextId === id ? null : id;
  if (state.readingId === id) state.readingId = null;
  normalize(state);
}

export function clearProgress(state) {
  state.completed = [];
  state.readingId = null;
  state.upNextId = null;
}
