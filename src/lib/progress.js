// Backward-compatible re-exports. New application code should use catalog.js.
export {
  BOOKS,
  BOOK_MAP,
  getStatus,
  getMissingPrereqs,
  getProgressSummary,
  validatePrerequisiteGraph,
} from "./catalog.js";
