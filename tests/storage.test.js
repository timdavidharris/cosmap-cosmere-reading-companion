import { describe, it, expect, beforeEach } from "vitest";
import { loadProgress, saveProgress } from "../src/lib/storage.js";

beforeEach(() => {
  const data = new Map();
  globalThis.localStorage = {
    getItem: (key) => data.has(key) ? data.get(key) : null,
    setItem: (key, value) => data.set(key, String(value)),
  };
});
const KEY = "tim_cosmere_navigator_v3";

describe("storage", () => {
  it("returns null when nothing is saved", () => {
    expect(loadProgress()).toBeNull();
  });

  it("round-trips multiple reading and up-next selections", () => {
    saveProgress({
      completed: ["warbreaker"],
      readingIds: ["way-of-kings", "elantris"],
      upNextIds: ["mistborn", "emperor-soul"],
    });
    expect(loadProgress()).toEqual({
      completed: ["warbreaker"],
      readingIds: ["way-of-kings", "elantris"],
      upNextIds: ["mistborn", "emperor-soul"],
    });
  });

  it("round-trips the reader's corrected completion-history order unchanged", () => {
    const completed = ["way-of-kings", "warbreaker", "elantris"];
    saveProgress({ completed, readingIds: ["mistborn"], upNextIds: ["emperor-soul"] });
    expect(loadProgress()).toEqual({
      completed,
      readingIds: ["mistborn"],
      upNextIds: ["emperor-soul"],
    });
  });

  it("upgrades previously saved scalar progress to arrays", () => {
    localStorage.setItem(KEY, JSON.stringify({
      completed: ["warbreaker"], readingId: "way-of-kings", upNextId: null,
    }));
    expect(loadProgress()).toEqual({
      completed: ["warbreaker"], readingIds: ["way-of-kings"], upNextIds: [],
    });
  });

  it("loads progress saved by the older completed-only app", () => {
    localStorage.setItem(KEY, JSON.stringify({ completed: ["warbreaker"] }));
    expect(loadProgress()).toEqual({ completed: ["warbreaker"], readingIds: [], upNextIds: [] });
  });

  it("survives corrupt or malformed data", () => {
    localStorage.setItem(KEY, "{not json");
    expect(loadProgress()).toBeNull();
    localStorage.setItem(KEY, JSON.stringify({ completed: "oops" }));
    expect(loadProgress()).toBeNull();
    localStorage.setItem(KEY, JSON.stringify({ completed: ["a", 5, null], readingId: 7 }));
    expect(loadProgress()).toEqual({ completed: ["a"], readingIds: [], upNextIds: [] });
  });
});
