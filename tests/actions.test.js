import { describe, it, expect } from "vitest";
import { normalize, setCompleted, toggleReading, toggleUpNext, moveCompleted, clearProgress } from "../src/lib/actions.js";

const fresh = () => ({ completed: [], readingIds: [], upNextIds: [] });

describe("setCompleted", () => {
  it("marks and unmarks a book without duplicates", () => {
    const s = fresh();
    setCompleted(s, "warbreaker", true);
    setCompleted(s, "warbreaker", true);
    expect(s.completed).toEqual(["warbreaker"]);
    setCompleted(s, "warbreaker", false);
    expect(s.completed).toEqual([]);
  });

  it("ignores unknown book ids", () => {
    const s = fresh();
    setCompleted(s, "not-a-book", true);
    expect(s.completed).toEqual([]);
  });

  it("removes a completed book from both active shelves", () => {
    const s = { ...fresh(), readingIds: ["warbreaker"], upNextIds: ["way-of-kings"] };
    setCompleted(s, "warbreaker", true);
    expect(s.readingIds).toEqual([]);
    expect(s.upNextIds).toEqual(["way-of-kings"]);
  });

  it("keeps Extras out of the primary reading and Up Next shelves", () => {
    const state = fresh();
    toggleReading(state, "scadrial-essay");
    toggleUpNext(state, "eleventh-metal");
    expect(state.readingIds).toEqual([]);
    expect(state.upNextIds).toEqual([]);

    const imported = {
      completed: [],
      readingIds: ["scadrial-essay", "warbreaker"],
      upNextIds: ["eleventh-metal", "way-of-kings"],
    };
    normalize(imported);
    expect(imported.readingIds).toEqual(["warbreaker"]);
    expect(imported.upNextIds).toEqual(["way-of-kings"]);
  });

  it("clears reading when un-reading a prerequisite re-locks the book", () => {
    const s = { ...fresh(), completed: ["warbreaker", "way-of-kings"], readingIds: ["words-of-radiance"] };
    normalize(s);
    setCompleted(s, "way-of-kings", false);
    expect(s.readingIds).toEqual([]);
  });
});

describe("multiple reading and up-next selections", () => {
  it("allows several books to be currently reading and toggles each independently", () => {
    const s = fresh();
    toggleReading(s, "warbreaker");
    toggleReading(s, "way-of-kings");
    expect(s.readingIds).toEqual(["warbreaker", "way-of-kings"]);
    toggleReading(s, "warbreaker");
    expect(s.readingIds).toEqual(["way-of-kings"]);
  });

  it("allows several up-next books and preserves queue insertion order", () => {
    const s = fresh();
    toggleUpNext(s, "way-of-kings");
    toggleUpNext(s, "warbreaker");
    expect(s.upNextIds).toEqual(["way-of-kings", "warbreaker"]);
  });

  it("moves a book between shelves instead of duplicating its state", () => {
    const s = fresh();
    toggleReading(s, "warbreaker");
    toggleUpNext(s, "warbreaker");
    expect(s.readingIds).toEqual([]);
    expect(s.upNextIds).toEqual(["warbreaker"]);
    toggleReading(s, "warbreaker");
    expect(s.upNextIds).toEqual([]);
    expect(s.readingIds).toEqual(["warbreaker"]);
  });

  it("refuses locked, completed, and unknown books", () => {
    const s = fresh();
    toggleReading(s, "words-of-radiance");
    expect(s.readingIds).toEqual([]);
    setCompleted(s, "warbreaker", true);
    toggleUpNext(s, "warbreaker");
    toggleUpNext(s, "nope");
    expect(s.upNextIds).toEqual([]);
  });

  it("keeps a work ineligible when only some required prerequisites are complete", () => {
    const s = { ...fresh(), completed: ["warbreaker"] };
    expect(setCompleted(s, "words-of-radiance", true)).toBe(false);
    toggleReading(s, "words-of-radiance");
    toggleUpNext(s, "words-of-radiance");
    expect(s.completed).toEqual(["warbreaker"]);
    expect(s.readingIds).toEqual([]);
    expect(s.upNextIds).toEqual([]);

    const imported = {
      completed: [],
      readingIds: ["words-of-radiance"],
      upNextIds: ["words-of-radiance"],
    };
    normalize(imported);
    expect(imported.readingIds).toEqual([]);
    expect(imported.upNextIds).toEqual([]);
  });
});

describe("normalize", () => {
  it("drops unknown and duplicate ids and removes conflicting memberships", () => {
    const s = {
      completed: ["warbreaker", "warbreaker", "removed-book"],
      readingIds: ["way-of-kings", "way-of-kings", "warbreaker", "removed-book"],
      upNextIds: ["way-of-kings", "words-of-radiance"],
    };
    normalize(s);
    expect(s.completed).toEqual(["warbreaker"]);
    expect(s.readingIds).toEqual(["way-of-kings"]);
    expect(s.upNextIds).toEqual([]);
  });

  it("converts the previous scalar shape to arrays", () => {
    const s = { completed: [], readingId: "warbreaker", upNextId: "way-of-kings" };
    normalize(s);
    expect(s.readingIds).toEqual(["warbreaker"]);
    expect(s.upNextIds).toEqual(["way-of-kings"]);
    expect(s).not.toHaveProperty("readingId");
  });
});

describe("moveCompleted", () => {
  it("reorders completion history without changing completion membership or active shelves", () => {
    const s = {
      completed: ["warbreaker", "way-of-kings", "elantris"],
      readingIds: ["mistborn"],
      upNextIds: ["emperor-soul"],
    };
    expect(moveCompleted(s, "way-of-kings", "later")).toBe(true);
    expect(s.completed).toEqual(["warbreaker", "elantris", "way-of-kings"]);
    expect(new Set(s.completed)).toEqual(new Set(["warbreaker", "way-of-kings", "elantris"]));
    expect(s.readingIds).toEqual(["mistborn"]);
    expect(s.upNextIds).toEqual(["emperor-soul"]);
  });

  it("refuses unknown directions, unknown works, and moves beyond either end", () => {
    const s = { completed: ["warbreaker", "way-of-kings"], readingIds: [], upNextIds: [] };
    expect(moveCompleted(s, "warbreaker", "earlier")).toBe(false);
    expect(moveCompleted(s, "way-of-kings", "later")).toBe(false);
    expect(moveCompleted(s, "missing", "earlier")).toBe(false);
    expect(moveCompleted(s, "warbreaker", "up")).toBe(false);
    expect(s.completed).toEqual(["warbreaker", "way-of-kings"]);
  });
});

describe("clearProgress", () => {
  it("empties every progress collection", () => {
    const s = { completed: ["warbreaker"], readingIds: ["way-of-kings"], upNextIds: ["elantris"] };
    clearProgress(s);
    expect(s).toEqual(fresh());
  });
});
