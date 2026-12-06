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

// Structural validation only: findings contain identifiers and issue types, never catalog prose.
export function validatePrerequisiteGraph(books = BOOKS) {
  const findings = [];
  const byId = new Map(books.map((book) => [book.id, book]));
  const reportedCycles = new Set();
  const visitState = new Map();
  const stack = [];

  for (const book of books) {
    const seen = new Set();
    for (const prerequisiteId of Array.isArray(book.prereqs) ? book.prereqs : []) {
      if (!byId.has(prerequisiteId)) {
        findings.push({ type: "missing-reference", bookId: book.id, prerequisiteId });
      }
      if (prerequisiteId === book.id) {
        findings.push({ type: "self-reference", bookId: book.id, prerequisiteId });
      }
      if (seen.has(prerequisiteId)) {
        findings.push({ type: "duplicate-reference", bookId: book.id, prerequisiteId });
      }
      seen.add(prerequisiteId);
    }
  }

  function visit(id) {
    const state = visitState.get(id);
    if (state === "done") return;
    if (state === "visiting") return;
    visitState.set(id, "visiting");
    stack.push(id);
    const book = byId.get(id);
    for (const prerequisiteId of Array.isArray(book?.prereqs) ? book.prereqs : []) {
      if (!byId.has(prerequisiteId)) continue;
      if (visitState.get(prerequisiteId) === "visiting") {
        const start = stack.indexOf(prerequisiteId);
        const cycle = [...stack.slice(start), prerequisiteId];
        const canonical = cycle.slice(0, -1).sort().join("|");
        if (!reportedCycles.has(canonical)) {
          reportedCycles.add(canonical);
          findings.push({ type: "cycle", bookId: id, prerequisiteId });
        }
      } else {
        visit(prerequisiteId);
      }
    }
    stack.pop();
    visitState.set(id, "done");
  }

  for (const book of books) visit(book.id);
  return findings;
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
