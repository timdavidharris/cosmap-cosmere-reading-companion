import { describe, it, expect } from "vitest";
import { normalize, setCompleted, toggleReading, toggleUpNext, clearProgress } from "../src/lib/actions.js";

// Real ids from books.json: warbreaker and way-of-kings have no prereqs;
// words-of-radiance requires both.
const fresh = () => ({ completed: [], readingId: null, upNextId: null });

describe("setCompleted", () => {
  it("marks and unmarks a book, without duplicates", () => {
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

  it("clears reading/up-next when that book is completed", () => {
    const s = { ...fresh(), readingId: "warbreaker", upNextId: "way-of-kings" };
    setCompleted(s, "warbreaker", true);
    expect(s.readingId).toBeNull();
    expect(s.upNextId).toBe("way-of-kings");
  });

  it("clears reading when un-reading a prerequisite re-locks the book", () => {
    const s = { ...fresh(), completed: ["warbreaker", "way-of-kings"], readingId: "words-of-radiance" };
    normalize(s);
    expect(s.readingId).toBe("words-of-radiance");
    setCompleted(s, "warbreaker", false);
    expect(s.readingId).toBeNull();
  });
});

describe("toggleReading / toggleUpNext", () => {
  it("toggles reading on and off", () => {
    const s = fresh();
    toggleReading(s, "warbreaker");
    expect(s.readingId).toBe("warbreaker");
    toggleReading(s, "warbreaker");
    expect(s.readingId).toBeNull();
  });

  it("only one book can be reading at a time", () => {
    const s = fresh();
    toggleReading(s, "warbreaker");
    toggleReading(s, "way-of-kings");
    expect(s.readingId).toBe("way-of-kings");
  });

  it("a book can't be both reading and up next", () => {
    const s = fresh();
    toggleReading(s, "warbreaker");
    toggleUpNext(s, "warbreaker");
    expect(s.readingId).toBeNull();
    expect(s.upNextId).toBe("warbreaker");
    toggleReading(s, "warbreaker");
    expect(s.upNextId).toBeNull();
    expect(s.readingId).toBe("warbreaker");
  });

  it("refuses locked, completed, and unknown books", () => {
    const s = fresh();
    toggleReading(s, "words-of-radiance"); // locked: prereqs unread
    expect(s.readingId).toBeNull();
    setCompleted(s, "warbreaker", true);
    toggleUpNext(s, "warbreaker"); // already read
    expect(s.upNextId).toBeNull();
    toggleUpNext(s, "nope");
    expect(s.upNextId).toBeNull();
  });
});

describe("normalize", () => {
  it("drops unknown and duplicate completed ids", () => {
    const s = { ...fresh(), completed: ["warbreaker", "warbreaker", "removed-book"] };
    normalize(s);
    expect(s.completed).toEqual(["warbreaker"]);
  });
});

describe("clearProgress", () => {
  it("empties everything", () => {
    const s = { completed: ["warbreaker"], readingId: "way-of-kings", upNextId: null };
    clearProgress(s);
    expect(s).toEqual(fresh());
  });
});
