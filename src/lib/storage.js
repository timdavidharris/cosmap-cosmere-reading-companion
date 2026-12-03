// Storage adapter. Today: localStorage only.
// Step 3 will add a Supabase backend behind this same interface so the rest of
// the app doesn't care where progress lives.
const STORAGE_KEY = "tim_cosmere_navigator_v3"; // unchanged, so existing saved progress still loads

const idOrNull = (v) => (typeof v === "string" ? v : null);

export function loadProgress() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (parsed && Array.isArray(parsed.completed)) {
      return {
        completed: parsed.completed.filter((id) => typeof id === "string"),
        readingId: idOrNull(parsed.readingId),
        upNextId: idOrNull(parsed.upNextId),
      };
    }
  } catch (e) {
    // Fall back silently (private mode, blocked storage, bad JSON)
  }
  return null;
}

export function saveProgress({ completed, readingId, upNextId }) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ completed, readingId, upNextId }));
  } catch (e) {
    // Fall back silently
  }
}
