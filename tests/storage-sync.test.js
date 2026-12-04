import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => {
  const builder = {};
  builder.select = vi.fn(() => builder);
  builder.eq = vi.fn(() => builder);
  builder.maybeSingle = vi.fn();
  builder.upsert = vi.fn();
  return {
    builder,
    from: vi.fn(() => builder),
    getUser: vi.fn(),
  };
});

vi.mock("../src/lib/supabase.js", () => ({
  isSupabaseConfigured: true,
  supabase: {
    auth: { getUser: mocks.getUser },
    from: mocks.from,
  },
}));

import { saveProgress, setActiveUserId, syncProgressForUser } from "../src/lib/storage.js";

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function freshState() {
  return { completed: [], readingId: null, upNextId: null };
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

describe("authenticated progress synchronization", () => {
  it("ignores a cloud response after the active account changes", async () => {
    const pendingRead = deferred();
    mocks.builder.maybeSingle.mockReturnValue(pendingRead.promise);
    const state = freshState();
    state.completed = ["local-choice"];
    const refreshAll = vi.fn();

    setActiveUserId("user-a");
    const sync = syncProgressForUser(
      { id: "user-a" },
      state,
      (value) => value,
      refreshAll,
    );

    setActiveUserId("user-b");
    pendingRead.resolve({
      data: { completed: ["cloud-choice"], reading_id: null, up_next_id: null },
      error: null,
    });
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
    const sync = syncProgressForUser(
      { id: "user-a" },
      state,
      (value) => value,
      refreshAll,
    );

    state.completed = ["new-local-edit"];
    saveProgress(state);

    pendingRead.resolve({
      data: { completed: ["older-cloud-state"], reading_id: null, up_next_id: null },
      error: null,
    });
    await sync;
    await vi.waitFor(() => expect(mocks.builder.upsert).toHaveBeenCalled());

    expect(state.completed).toEqual(["new-local-edit"]);
    expect(mocks.builder.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        user_id: "user-a",
        completed: ["new-local-edit"],
      }),
      { onConflict: "user_id" },
    );
    expect(refreshAll).not.toHaveBeenCalled();
  });

  it("serializes saves so an older snapshot cannot finish after a newer one", async () => {
    setActiveUserId("user-a");

    saveProgress({ completed: ["first"], readingId: null, upNextId: null });
    saveProgress({ completed: ["second"], readingId: null, upNextId: null });

    await vi.waitFor(() => expect(mocks.builder.upsert).toHaveBeenCalledTimes(2));

    const savedSnapshots = mocks.builder.upsert.mock.calls.map(([payload]) => payload.completed);
    expect(savedSnapshots).toEqual([["first"], ["second"]]);
  });

  it("does not send a queued save after the active account has changed", async () => {
    const pendingUserLookup = deferred();
    mocks.getUser.mockReturnValue(pendingUserLookup.promise);

    setActiveUserId("user-a");
    saveProgress({ completed: ["user-a-progress"], readingId: null, upNextId: null });
    await vi.waitFor(() => expect(mocks.getUser).toHaveBeenCalled());

    setActiveUserId("user-b");
    pendingUserLookup.resolve({ data: { user: { id: "user-a" } }, error: null });
    await Promise.resolve();

    expect(mocks.builder.upsert).not.toHaveBeenCalled();
  });
});
