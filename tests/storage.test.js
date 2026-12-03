import { describe, it, expect, beforeEach } from "vitest";
import { loadProgress, saveProgress } from "../src/lib/storage.js";

// Minimal in-memory localStorage stand-in
beforeEach(() => {
  const data = new Map();
  globalThis.localStorage = {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
  };
});
const KEY = "tim_cosmere_navigator_v3";

describe("storage", () => {
  it("returns null when nothing is saved", () => {
    expect(loadProgress()).toBeNull();
  });

  it("round-trips progress", () => {
    saveProgress({ completed: ["warbreaker"], readingId: "way-of-kings", upNextId: null });
    expect(loadProgress()).toEqual({ completed: ["warbreaker"], readingId: "way-of-kings", upNextId: null });
  });

  it("loads progress saved by the old single-file app (completed only)", () => {
    localStorage.setItem(KEY, JSON.stringify({ completed: ["warbreaker"] }));
    expect(loadProgress()).toEqual({ completed: ["warbreaker"], readingId: null, upNextId: null });
  });

  it("survives corrupt or malformed data", () => {
    localStorage.setItem(KEY, "{not json");
    expect(loadProgress()).toBeNull();
    localStorage.setItem(KEY, JSON.stringify({ completed: "oops" }));
    expect(loadProgress()).toBeNull();
    localStorage.setItem(KEY, JSON.stringify({ completed: ["a", 5, null], readingId: 7 }));
    expect(loadProgress()).toEqual({ completed: ["a"], readingId: null, upNextId: null });
  });
});
