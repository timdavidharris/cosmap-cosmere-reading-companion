import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => {
  const builder = {};
  builder.select = vi.fn(() => builder);
  builder.eq = vi.fn(() => builder);
  builder.maybeSingle = vi.fn();
  builder.upsert = vi.fn();
  return { builder, from: vi.fn(() => builder), getUser: vi.fn() };
});

vi.mock("../src/lib/supabase.js", () => ({
  isSupabaseConfigured: true,
  supabase: { auth: { getUser: mocks.getUser }, from: mocks.from },
}));

import { loadProgress, saveProgress, setActiveUserId, syncProgressForUser } from "../src/lib/storage.js";

function deferred() {
  let resolve;
  const promise = new Promise((res) => { resolve = res; });
  return { promise, resolve };
}
function freshState() {
  return { completed: [], readingIds: [], upNextIds: [] };
}
function makeStorage() {
  const data = new Map();
  globalThis.localStorage = {
    getItem: (key) => data.has(key) ? data.get(key) : null,
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
  };
  return data;
}

beforeEach(() => {
  makeStorage();
  setActiveUserId(null);
  vi.clearAllMocks();
  mocks.from.mockReturnValue(mocks.builder);
  mocks.builder.select.mockReturnValue(mocks.builder);
  mocks.builder.eq.mockReturnValue(mocks.builder);
  mocks.builder.upsert.mockResolvedValue({ error: null });
  mocks.getUser.mockResolvedValue({ data: { user: { id: "user-a" } }, error: null });
});

describe("local progress compatibility", () => {
  it("loads old scalar local progress as one-item arrays", () => {
    localStorage.setItem("tim_cosmere_navigator_v3", JSON.stringify({
      completed: ["warbreaker"], readingId: "way-of-kings", upNextId: "elantris",
    }));
    expect(loadProgress()).toEqual({
      completed: ["warbreaker"], readingIds: ["way-of-kings"], upNextIds: ["elantris"],
    });
  });
});

describe("authenticated progress synchronization", () => {
  it("recognizes an existing account even when its saved progress is empty", async () => {
    mocks.builder.maybeSingle.mockResolvedValue({ data: { completed: [], reading_ids: [], up_next_ids: [] }, error: null });
    const state = freshState();
    setActiveUserId("user-a");
    await expect(syncProgressForUser({ id: "user-a" }, state, (value) => value, vi.fn())).resolves.toBe(true);
    expect(state).toEqual(freshState());
  });

  it("ignores a cloud response after the active account changes", async () => {
    const pendingRead = deferred();
    mocks.builder.maybeSingle.mockReturnValue(pendingRead.promise);
    const state = freshState();
    state.completed = ["local-choice"];
    const refreshAll = vi.fn();
    setActiveUserId("user-a");
    const sync = syncProgressForUser({ id: "user-a" }, state, (value) => value, refreshAll);
    setActiveUserId("user-b");
    pendingRead.resolve({ data: { completed: ["cloud-choice"], reading_ids: [], up_next_ids: [] }, error: null });
    await sync;
    expect(state.completed).toEqual(["local-choice"]);
    expect(refreshAll).not.toHaveBeenCalled();
    expect(mocks.builder.upsert).not.toHaveBeenCalled();
  });

  it("keeps local edits made while the cloud read is pending", async () => {
    const pendingRead = deferred();
    mocks.builder.maybeSingle.mockReturnValue(pendingRead.promise);
    const state = freshState();
    const refreshAll = vi.fn();
    setActiveUserId("user-a");
    const sync = syncProgressForUser({ id: "user-a" }, state, (value) => value, refreshAll);
    state.completed = ["new-local-edit"];
    state.readingIds = ["warbreaker", "way-of-kings"];
    state.upNextIds = ["elantris", "mistborn"];
    saveProgress(state);
    pendingRead.resolve({ data: { completed: ["older-cloud-state"], reading_ids: [], up_next_ids: [] }, error: null });
    await sync;
    await vi.waitFor(() => expect(mocks.builder.upsert).toHaveBeenCalled());
    expect(mocks.builder.upsert).toHaveBeenCalledWith(expect.objectContaining({
      user_id: "user-a",
      completed: ["new-local-edit"],
      reading_ids: ["warbreaker", "way-of-kings"],
      up_next_ids: ["elantris", "mistborn"],
    }), { onConflict: "user_id" });
    expect(refreshAll).not.toHaveBeenCalled();
  });

  it("serializes saves and preserves multiple shelf entries", async () => {
    setActiveUserId("user-a");
    saveProgress({ completed: [], readingIds: ["warbreaker", "way-of-kings"], upNextIds: ["elantris"] });
    saveProgress({ completed: ["warbreaker"], readingIds: ["way-of-kings"], upNextIds: ["elantris", "mistborn"] });
    await vi.waitFor(() => expect(mocks.builder.upsert).toHaveBeenCalledTimes(2));
    const snapshots = mocks.builder.upsert.mock.calls.map(([payload]) => payload);
    expect(snapshots.map((x) => x.reading_ids)).toEqual([["warbreaker", "way-of-kings"], ["way-of-kings"]]);
    expect(snapshots[1].up_next_ids).toEqual(["elantris", "mistborn"]);
  });

  it("syncs a corrected completion-history order to the cloud unchanged", async () => {
    const completed = ["way-of-kings", "warbreaker", "elantris"];
    setActiveUserId("user-a");
    saveProgress({ completed, readingIds: [], upNextIds: [] });
    await vi.waitFor(() => expect(mocks.builder.upsert).toHaveBeenCalledOnce());
    expect(mocks.builder.upsert).toHaveBeenCalledWith(expect.objectContaining({
      user_id: "user-a",
      completed,
    }), { onConflict: "user_id" });
  });

  it("does not send a queued save after the active account has changed", async () => {
    const pendingUserLookup = deferred();
    mocks.getUser.mockReturnValue(pendingUserLookup.promise);
    setActiveUserId("user-a");
    saveProgress({ completed: [], readingIds: ["warbreaker"], upNextIds: [] });
    await vi.waitFor(() => expect(mocks.getUser).toHaveBeenCalled());
    setActiveUserId("user-b");
    pendingUserLookup.resolve({ data: { user: { id: "user-a" } }, error: null });
    await Promise.resolve();
    expect(mocks.builder.upsert).not.toHaveBeenCalled();
  });
});
