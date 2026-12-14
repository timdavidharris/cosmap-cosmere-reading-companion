import { describe, it, expect } from "vitest";
import { BOOKS, BOOK_MAP, getStatus, getMissingPrereqs, getProgressSummary } from "../src/lib/progress.js";
import { getFilteredAndSortedBooks } from "../src/lib/filters.js";
import { formatPublicationDate, renderPrerequisitePills } from "../src/ui/bookViews.js";

describe("book data integrity", () => {
  it("has unique ids", () => {
    expect(new Set(BOOKS.map((b) => b.id)).size).toBe(BOOKS.length);
  });


  it("keeps the approved catalog schema free of retired fields", () => {
    const retiredFields = ["vibe", "era", "format", "recommendationGroup", "startingPathOrder"];
    for (const work of BOOKS) {
      for (const field of retiredFields) expect(work).not.toHaveProperty(field);
    }
  });

  it("every prerequisite refers to a real book", () => {
    for (const b of BOOKS) for (const pid of b.prereqs) expect(BOOK_MAP[pid], `${b.id} -> ${pid}`).toBeDefined();
  });

  it("no book requires itself", () => {
    for (const b of BOOKS) expect(b.prereqs).not.toContain(b.id);
  });
});


describe("publication date sorting", () => {
  const state = {
    completed: [],
    readingIds: [],
    upNextIds: [],
    activeTab: "all",
    browseCategoryFilter: "ALL",
    worldFilter: "ALL",
    searchQuery: "",
  };

  it("sorts all works from oldest to newest publication date", () => {
    const sorted = getFilteredAndSortedBooks({ ...state, sortBy: "publication-oldest" });
    expect(sorted.map((book) => book.publicationDate)).toEqual(
      [...BOOKS].map((book) => book.publicationDate).sort()
    );
  });

  it("sorts all works from newest to oldest publication date", () => {
    const sorted = getFilteredAndSortedBooks({ ...state, sortBy: "publication-newest" });
    expect(sorted.map((book) => book.publicationDate)).toEqual(
      [...BOOKS].map((book) => book.publicationDate).sort().reverse()
    );
  });


  it("does not treat anthology-contained essays as measured short works", () => {
    const sorted = getFilteredAndSortedBooks({
      ...state,
      sortBy: "shortest",
      bookLengthDisplay: "both",
    });
    const essayIds = [
      "scadrial-essay",
      "taldain-essay",
      "selish-essay",
      "threnodite-essay",
      "rosharan-essay",
      "drominad-essay",
    ];
    for (const id of essayIds) {
      expect(BOOK_MAP[id].measurements).toBeUndefined();
    }
    const measuredWorks = sorted.filter((book) => (
      book.measurements?.pages?.length || book.measurements?.audio?.some((item) => item.type === "standard_audiobook")
    ));
    expect(measuredWorks.some((book) => essayIds.includes(book.id))).toBe(false);
  });

  it("sorts by in-world chronology without changing chronology values", () => {
    const sorted = getFilteredAndSortedBooks({ ...state, sortBy: "chronological" });
    expect(sorted.map((book) => book.chronoOrder)).toEqual(
      [...BOOKS].map((book) => book.chronoOrder).sort((a, b) => a - b)
    );
  });

  it("has a full ISO publication date for every work", () => {
    for (const book of BOOKS) {
      expect(book.publicationDate, book.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
});


describe("publication date display precision", () => {
  it("shows month-only publication dates without implying a specific day", () => {
    expect(formatPublicationDate({
      publicationDate: "2023-01-01",
      publicationDatePrecision: "month",
    })).toBe("January 2023");
  });

  it("shows the day when the full publication date is known", () => {
    expect(formatPublicationDate({
      publicationDate: "2023-07-17",
      publicationDatePrecision: "day",
    })).toBe("July 17, 2023");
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

  it("unlocks Alloy of Law after Mistborn Era 1 without requiring later Cosmere books", () => {
    const alloy = BOOK_MAP["alloy-of-law"];
    expect(alloy.prereqs).toEqual(["hero-of-ages"]);
    expect(getStatus(alloy, ["final-empire", "well-of-ascension"])).toBe("locked");
    expect(getMissingPrereqs(alloy, ["final-empire", "well-of-ascension"]).map((b) => b.id)).toEqual(["hero-of-ages"]);
    expect(getStatus(alloy, ["final-empire", "well-of-ascension", "hero-of-ages"])).toBe("unlocked");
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


describe("shared progress summary", () => {
  it("counts completed, unlocked, and locked works consistently", () => {
    const summary = getProgressSummary([]);
    expect(summary.total).toBe(BOOKS.length);
    expect(summary.completed).toBe(0);
    expect(summary.unlocked + summary.locked).toBe(summary.total);

    const completed = getProgressSummary(["warbreaker"]);
    expect(completed.completed).toBe(1);
    expect(completed.total).toBe(completed.completed + completed.unlocked + completed.locked);
  });
});

describe("shared prerequisite rendering", () => {
  it("escapes prerequisite labels and ids before inserting them into HTML", () => {
    const html = renderPrerequisitePills([{ id: 'book" onclick="bad', title: "<unsafe>" }]);
    expect(html).toContain("&lt;unsafe&gt;");
    expect(html).toContain('book&quot; onclick=&quot;bad');
    expect(html).not.toContain("<unsafe>");
  });

  it("shows the ready state when there are no missing prerequisites", () => {
    expect(renderPrerequisitePills([])).toContain("Ready now");
  });
  it("does not imply prerequisite relationships are absent before their visibility threshold", () => {
    const html = renderPrerequisitePills([], false);
    expect(html).toContain("Prerequisite details appear after this work is read.");
    expect(html).not.toContain("Ready now");
    expect(html).not.toContain("data-jump");
  });
});
