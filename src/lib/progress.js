import BOOKS from "../data/books.json";

export { BOOKS };
export const BOOK_MAP = Object.fromEntries(BOOKS.map((b) => [b.id, b]));

// Pure functions: pass in the list of completed ids, get an answer back.
export function getStatus(book, completed) {
  if (completed.includes(book.id)) return "completed";
  const missing = book.prereqs.filter((pid) => !completed.includes(pid));
  return missing.length === 0 ? "unlocked" : "locked";
}

export function getMissingPrereqs(book, completed) {
  return book.prereqs
    .filter((pid) => !completed.includes(pid))
    .map((pid) => BOOK_MAP[pid])
    .filter(Boolean);
}


export function getProgressSummary(completed) {
  let completedCount = 0;
  let unlockedCount = 0;
  let lockedCount = 0;

  for (const book of BOOKS) {
    const status = getStatus(book, completed);
    if (status === "completed") completedCount++;
    else if (status === "unlocked") unlockedCount++;
    else lockedCount++;
  }

  return {
    total: BOOKS.length,
    completed: completedCount,
    unlocked: unlockedCount,
    locked: lockedCount,
  };
}
