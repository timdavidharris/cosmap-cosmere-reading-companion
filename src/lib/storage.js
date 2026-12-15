import { isSupabaseConfigured, supabase } from "./supabase.js";

const STORAGE_KEY = "tim_cosmere_navigator_v3";
const ACCOUNT_OWNER_KEY = "tim_cosmere_navigator_account_owner";
const PENDING_SYNC_PREFIX = "tim_cosmere_navigator_pending_sync_";
const STARTER_MODE_KEY = "tim_cosmere_navigator_starter_only";
const idList = (value) => Array.isArray(value) ? value.filter((id) => typeof id === "string") : [];
const normalizeSnapshot = (value = {}) => ({
  completed: idList(value.completed),
  readingIds: idList(value.readingIds ?? (value.readingId ? [value.readingId] : [])),
  upNextIds: idList(value.upNextIds ?? (value.upNextId ? [value.upNextId] : [])),
});

let activeUserId = null;
let sessionGeneration = 0;
let localRevision = 0;
const saveQueues = new Map();
const userSaveRevisions = new Map();

export function setActiveUserId(userId) {
  const nextUserId = typeof userId === "string" ? userId : null;
  if (activeUserId !== nextUserId) {
    activeUserId = nextUserId;
    sessionGeneration += 1;
  }
}

export function loadStarterOnlyPreference() {
  try {
    const value = localStorage.getItem(STARTER_MODE_KEY);
    return value === null ? null : value === "1";
  } catch { return null; }
}

export function saveStarterOnlyPreference(starterOnly) {
  try { localStorage.setItem(STARTER_MODE_KEY, starterOnly ? "1" : "0"); } catch { /* Preference remains active for this session. */ }
}

export function loadProgress() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (parsed && Array.isArray(parsed.completed)) return normalizeSnapshot(parsed);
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
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); } catch { /* cloud persistence can still work */ }
}
function snapshotProgress(progress) {
  return normalizeSnapshot(progress);
}

function enqueueCloudSave(userId, progress) {
  if (!isSupabaseConfigured || !userId) return;
  const saveRevision = (userSaveRevisions.get(userId) ?? 0) + 1;
  userSaveRevisions.set(userId, saveRevision);
  markPendingCloudSave(userId);

  const previousSave = saveQueues.get(userId) ?? Promise.resolve();
  const nextSave = previousSave.catch(() => {}).then(async () => {
    if (activeUserId !== userId) return;
    const { data, error } = await supabase.auth.getUser();
    if (error || data?.user?.id !== userId || activeUserId !== userId) return;

    const { error: saveError } = await supabase.from("user_progress").upsert({
      user_id: userId,
      completed: progress.completed,
      reading_ids: progress.readingIds,
      up_next_ids: progress.upNextIds,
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
  if (!isSupabaseConfigured || !user || activeUserId !== user.id) return false;
  const requestGeneration = sessionGeneration;
  const revisionAtStart = localRevision;
  const { data, error } = await supabase.from("user_progress")
    .select("completed, reading_ids, up_next_ids")
    .eq("user_id", user.id)
    .maybeSingle();

  if (activeUserId !== user.id || sessionGeneration !== requestGeneration) return false;
  if (error) {
    console.error("Could not load cloud progress:", error.message);
    return false;
  }

  if (localRevision !== revisionAtStart) {
    const previousOwner = getAccountOwner();
    if (previousOwner && previousOwner !== user.id) {
      state.completed = [];
      state.readingIds = [];
      state.upNextIds = [];
      normalize(state);
      setAccountOwner(user.id);
      saveProgress(state);
      refreshAll();
      return Boolean(data) || Boolean(state.completed.length || state.readingIds.length || state.upNextIds.length);
    }
    setAccountOwner(user.id);
    return Boolean(data) || Boolean(state.completed.length || state.readingIds.length || state.upNextIds.length);
  }

  if (data) {
    if (getAccountOwner() === user.id && hasPendingCloudSave(user.id)) {
      enqueueCloudSave(user.id, snapshotProgress(state));
      return true;
    }
    state.completed = idList(data.completed);
    state.readingIds = idList(data.reading_ids);
    state.upNextIds = idList(data.up_next_ids);
    normalize(state);
    setAccountOwner(user.id);
    saveLocalProgress(snapshotProgress(state));
    refreshAll();
    return true;
  }

  // No row means this account has never synced: import anonymous local progress,
  // but never carry another signed-in account's data into this account.
  const previousOwner = getAccountOwner();
  if (previousOwner && previousOwner !== user.id) {
    state.completed = [];
    state.readingIds = [];
    state.upNextIds = [];
    normalize(state);
  }
  setAccountOwner(user.id);
  saveProgress(state);
  return Boolean(state.completed.length || state.readingIds.length || state.upNextIds.length);
}
