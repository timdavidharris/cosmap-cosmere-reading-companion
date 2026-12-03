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
