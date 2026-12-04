import { isSupabaseConfigured, supabase } from "./supabase.js";

const STORAGE_KEY = "tim_cosmere_navigator_v3";
const ACCOUNT_OWNER_KEY = "tim_cosmere_navigator_account_owner";
const idOrNull = (value) => (typeof value === "string" ? value : null);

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
  } catch {
    // Private browsing, blocked storage, or malformed JSON.
  }
  return null;
}

function saveLocalProgress(progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Cloud persistence can still work when local storage is unavailable.
  }
}

export function saveProgress({ completed, readingId, upNextId }) {
  const progress = { completed: [...completed], readingId: idOrNull(readingId), upNextId: idOrNull(upNextId) };
  saveLocalProgress(progress);
  if (!isSupabaseConfigured) return;

  void supabase.auth.getUser()
    .then(({ data, error }) => {
      if (error || !data.user) return null;
      return supabase.from("user_progress").upsert({
        user_id: data.user.id,
        completed: progress.completed,
        reading_id: progress.readingId,
        up_next_id: progress.upNextId,
        updated_at: new Date().toISOString(),
      }, { onConflict: "user_id" });
    })
    .then((result) => {
      if (result?.error) console.error("Could not sync reading progress:", result.error.message);
    })
    .catch((error) => console.error("Could not sync reading progress:", error));
}

export async function syncProgressForUser(user, state, normalize, refreshAll) {
  if (!isSupabaseConfigured || !user) return;
  const { data, error } = await supabase.from("user_progress")
    .select("completed, reading_id, up_next_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    console.error("Could not load cloud progress:", error.message);
    return;
  }
  if (data) {
    state.completed = Array.isArray(data.completed) ? data.completed : [];
    state.readingId = idOrNull(data.reading_id);
    state.upNextId = idOrNull(data.up_next_id);
    normalize(state);
    try { localStorage.setItem(ACCOUNT_OWNER_KEY, user.id); } catch { /* cloud remains source of truth */ }
    saveLocalProgress({ completed: state.completed, readingId: state.readingId, upNextId: state.upNextId });
    refreshAll();
    return;
  }

  // Import anonymous browser progress only once. Never copy one signed-in
  // account's local data into a different account on a shared browser.
  let previousOwner = null;
  try { previousOwner = localStorage.getItem(ACCOUNT_OWNER_KEY); } catch { /* storage unavailable */ }
  if (previousOwner && previousOwner !== user.id) {
    state.completed = [];
    state.readingId = null;
    state.upNextId = null;
    normalize(state);
  }
  try { localStorage.setItem(ACCOUNT_OWNER_KEY, user.id); } catch { /* cloud remains source of truth */ }
  saveProgress(state);
}
