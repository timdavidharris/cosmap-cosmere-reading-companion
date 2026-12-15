// Curated, spoiler-safe entry points used by the first-visit experience.
export const START_HERE_BOOK_IDS = Object.freeze(["warbreaker", "final-empire", "way-of-kings"]);

export function shouldShowStarterOnly({
  hasSavedSnapshot = false,
  preference = null,
  hasAccountHistory = false,
  hasProgress = false,
} = {}) {
  if (hasProgress) return false;
  if (typeof preference === "boolean") return preference;
  return !hasSavedSnapshot && !hasAccountHistory;
}
