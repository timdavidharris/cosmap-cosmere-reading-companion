import { describe, it, expect } from "vitest";
import { BOOKS, BOOK_MAP, getStatus, getMissingPrereqs } from "../src/lib/progress.js";

describe("book data integrity", () => {
  it("has unique ids", () => {
    expect(new Set(BOOKS.map((b) => b.id)).size).toBe(BOOKS.length);
  });

  it("every prerequisite refers to a real book", () => {
    for (const b of BOOKS) for (const pid of b.prereqs) expect(BOOK_MAP[pid], `${b.id} -> ${pid}`).toBeDefined();
  });

  it("no book requires itself", () => {
    for (const b of BOOKS) expect(b.prereqs).not.toContain(b.id);
  });
});

describe("getStatus / getMissingPrereqs", () => {
  const wor = BOOK_MAP["words-of-radiance"];

  it("is locked until all prerequisites are read", () => {
    expect(getStatus(wor, [])).toBe("locked");
    expect(getStatus(wor, ["warbreaker"])).toBe("locked");
    expect(getMissingPrereqs(wor, ["warbreaker"]).map((b) => b.id)).toEqual(["way-of-kings"]);
    expect(getStatus(wor, ["warbreaker", "way-of-kings"])).toBe("unlocked");
  });

  it("is completed once read, regardless of prerequisites", () => {
    expect(getStatus(wor, ["words-of-radiance"])).toBe("completed");
  });
});

describe("unlockHints (spoiler-safe 'Why wait?' notes)", () => {
  it("every book has a non-empty list of non-empty strings", () => {
    for (const b of BOOKS) {
      expect(Array.isArray(b.unlockHints) && b.unlockHints.length > 0, `${b.id} needs unlockHints`).toBe(true);
      for (const h of b.unlockHints) expect(typeof h === "string" && h.trim().length > 0, b.id).toBe(true);
    }
  });
});
