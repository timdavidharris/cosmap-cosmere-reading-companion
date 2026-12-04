import { isSupabaseConfigured, supabase } from "./supabase.js";

const STORAGE_KEY = "tim_cosmere_navigator_v3";
const ACCOUNT_OWNER_KEY = "tim_cosmere_navigator_account_owner";
const PENDING_SYNC_PREFIX = "tim_cosmere_navigator_pending_sync_";
const idOrNull = (value) => (typeof value === "string" ? value : null);

// Keep the authenticated identity in step with Supabase's auth events. A save
// captures this ID immediately instead of asking for the current user later,
// when the session may already belong to someone else.
let activeUserId = null;
let sessionGeneration = 0;
let localRevision = 0;
const saveQueues = new Map();
const userSaveRevisions = new Map();

export function setActiveUserId(userId) {
  const nextUserId = idOrNull(userId);
  if (activeUserId !== nextUserId) {
    activeUserId = nextUserId;
    sessionGeneration += 1;
  }
}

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

function getAccountOwner() {
  try { return localStorage.getItem(ACCOUNT_OWNER_KEY); } catch { return null; }
}

function setAccountOwner(userId) {
  try { localStorage.setItem(ACCOUNT_OWNER_KEY, userId); } catch { /* local storage unavailable */ }
}

function hasPendingCloudSave(userId) {
  try { return localStorage.getItem(PENDING_SYNC_PREFIX + userId) === "1"; } catch { return false; }
}

function markPendingCloudSave(userId) {
  try { localStorage.setItem(PENDING_SYNC_PREFIX + userId, "1"); } catch { /* cloud save will still be attempted */ }
}

function clearPendingCloudSave(userId) {
  try { localStorage.removeItem(PENDING_SYNC_PREFIX + userId); } catch { /* retry on a later session */ }
}

function saveLocalProgress(progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Cloud persistence can still work when local storage is unavailable.
  }
}

function snapshotProgress({ completed, readingId, upNextId }) {
  return {
    completed: [...completed],
    readingId: idOrNull(readingId),
    upNextId: idOrNull(upNextId),
  };
}

function enqueueCloudSave(userId, progress) {
  if (!isSupabaseConfigured || !userId) return;

  const saveRevision = (userSaveRevisions.get(userId) ?? 0) + 1;
  userSaveRevisions.set(userId, saveRevision);
  markPendingCloudSave(userId);

  const previousSave = saveQueues.get(userId) ?? Promise.resolve();
  const nextSave = previousSave.catch(() => {}).then(async () => {
    // A queued save must never be retargeted to a different signed-in user.
    if (activeUserId !== userId) return;

    const { data, error } = await supabase.auth.getUser();
    if (error || data?.user?.id !== userId || activeUserId !== userId) return;

    const { error: saveError } = await supabase.from("user_progress").upsert({
      user_id: userId,
      completed: progress.completed,
      reading_id: progress.readingId,
      up_next_id: progress.upNextId,
      updated_at: new Date().toISOString(),
    }, { onConflict: "user_id" });

    if (saveError) throw saveError;
    if (userSaveRevisions.get(userId) === saveRevision) clearPendingCloudSave(userId);
  }).catch((error) => {
    console.error("Could not sync reading progress:", error?.message || error);
  });

  saveQueues.set(userId, nextSave);
  void nextSave.finally(() => {
    if (saveQueues.get(userId) === nextSave) saveQueues.delete(userId);
  });
}

export function saveProgress(progressState) {
  const progress = snapshotProgress(progressState);
  const userId = activeUserId;
  localRevision += 1;
  saveLocalProgress(progress);
  if (userId) setAccountOwner(userId);
  enqueueCloudSave(userId, progress);
}

export async function syncProgressForUser(user, state, normalize, refreshAll) {
  if (!isSupabaseConfigured || !user || activeUserId !== user.id) return;

  const requestGeneration = sessionGeneration;
  const revisionAtStart = localRevision;
  const { data, error } = await supabase.from("user_progress")
    .select("completed, reading_id, up_next_id")
    .eq("user_id", user.id)
    .maybeSingle();

  // Ignore responses from a session that has since changed, including an
  // A -> B -> A transition where the user ID alone would look unchanged.
  if (activeUserId !== user.id || sessionGeneration !== requestGeneration) return;

  if (error) {
    console.error("Could not load cloud progress:", error.message);
    return;
  }

  // Preserve edits made while the cloud read was in flight. They are newer
  // than the snapshot the read started with, so upload them instead of
  // replacing the user's in-memory and local progress.
  if (localRevision !== revisionAtStart) {
    const previousOwner = getAccountOwner();
    if (previousOwner && previousOwner !== user.id) {
      state.completed = [];
      state.readingId = null;
      state.upNextId = null;
      normalize(state);
      setAccountOwner(user.id);
      saveProgress(state);
      refreshAll();
      return;
    }
    setAccountOwner(user.id);
    // saveProgress already queued this newer snapshot while the read was in
    // flight; avoid scheduling a duplicate write here.
    return;
  }

  if (data) {
    if (getAccountOwner() === user.id && hasPendingCloudSave(user.id)) {
      enqueueCloudSave(user.id, snapshotProgress(state));
      return;
    }
    state.completed = Array.isArray(data.completed) ? data.completed : [];
    state.readingId = idOrNull(data.reading_id);
    state.upNextId = idOrNull(data.up_next_id);
    normalize(state);
    setAccountOwner(user.id);
    saveLocalProgress(snapshotProgress(state));
    refreshAll();
    return;
  }

  // Import anonymous browser progress only once. Never copy one signed-in
  // account's local data into a different account on a shared browser.
  const previousOwner = getAccountOwner();
  if (previousOwner && previousOwner !== user.id) {
    state.completed = [];
    state.readingId = null;
    state.upNextId = null;
    normalize(state);
  }
  setAccountOwner(user.id);
  saveProgress(state);
}
