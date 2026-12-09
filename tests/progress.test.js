import { describe, it, expect } from "vitest";
import { BOOKS, BOOK_MAP, getStatus, getMissingPrereqs, getProgressSummary } from "../src/lib/progress.js";
import { getFilteredAndSortedBooks } from "../src/lib/filters.js";
import { formatPublicationDate, renderWhyWait, renderListTieInsCell, renderCardLoreSection, renderPrerequisitePills } from "../src/ui/bookViews.js";

describe("book data integrity", () => {
  it("has unique ids", () => {
    expect(new Set(BOOKS.map((b) => b.id)).size).toBe(BOOKS.length);
  });


  it("defines the seven-work starting path in the curated order", () => {
    const path = BOOKS
      .filter((b) => b.recommendationGroup?.value === "starting-path")
      .sort((a, b) => a.startingPathOrder.value - b.startingPathOrder.value);
    expect(path.map((b) => b.id)).toEqual([
      "warbreaker",
      "final-empire",
      "well-of-ascension",
      "hero-of-ages",
      "eleventh-metal",
      "secret-history",
      "way-of-kings",
    ]);
    expect(path.map((b) => b.startingPathOrder.value)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it("keeps works outside the starting path in the explore group", () => {
    for (const book of BOOKS.filter((b) => b.startingPathOrder?.value === null)) {
      expect(book.recommendationGroup.value).toBe("explore");
    }
  });

  it("every prerequisite refers to a real book", () => {
    for (const b of BOOKS) for (const pid of b.prereqs) expect(BOOK_MAP[pid], `${b.id} -> ${pid}`).toBeDefined();
  });

  it("no book requires itself", () => {
    for (const b of BOOKS) expect(b.prereqs).not.toContain(b.id);
  });
});


describe("unreviewed metadata behavior", () => {
  const state = {
    completed: [],
    readingIds: [],
    upNextIds: [],
    activeTab: "all",
    moodFilter: "ALL",
    worldFilter: "ALL",
    searchQuery: "",
  };

  it("does not sort by unreviewed publication dates or editorial order", () => {
    const sorted = getFilteredAndSortedBooks({ ...state, sortBy: "publication-oldest" });
    expect(sorted.map((book) => book.id)).toEqual(BOOKS.map((book) => book.id));
    const recommended = getFilteredAndSortedBooks({ ...state, sortBy: "recommended" });
    expect(recommended.map((book) => book.id)).toEqual(BOOKS.map((book) => book.id));
  });

  it("does not expose unreviewed publication dates", () => {
    for (const book of BOOKS) {
      expect(formatPublicationDate(book)).toBe("");
    }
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
      expect(Array.isArray(b.unlockHints?.value) && b.unlockHints.value.length > 0, `${b.id} needs unlockHints`).toBe(true);
      for (const h of b.unlockHints.value) expect(typeof h === "string" && h.trim().length > 0, b.id).toBe(true);
    }
  });
});


describe("unreviewed catalog content remains hidden", () => {
  const book = {
    id: "example-book",
    unlockHints: ["SYNTHETIC_UNREVIEWED_HINT"],
    crossovers: "SYNTHETIC_UNREVIEWED_CONNECTION",
    keyCharacters: ["SYNTHETIC_UNREVIEWED_ENTITY"],
  };
  const missing = [{ id: "prerequisite-book", title: "Prerequisite Book" }];

  it("hides unreviewed hints and connection content regardless of progress", () => {
    for (const completed of [[], ["prerequisite-book"], ["example-book"]]) {
      const html = renderListTieInsCell(book, "locked", completed);
      expect(html).not.toContain("SYNTHETIC_UNREVIEWED_HINT");
      expect(html).not.toContain("SYNTHETIC_UNREVIEWED_CONNECTION");
      expect(html).not.toContain("SYNTHETIC_UNREVIEWED_ENTITY");
    }
  });

  it("preserves only the explicit prerequisite title/link display exception", () => {
    const html = renderCardLoreSection(book, "locked", missing);
    expect(html).toContain("Requires Groundwork From:");
    expect(html).toContain("Prerequisite Book");
    expect(html).toContain('data-jump="prerequisite-book"');
    expect(html).not.toContain("SYNTHETIC_UNREVIEWED_HINT");
    expect(html).not.toContain("SYNTHETIC_UNREVIEWED_CONNECTION");
  });

  it("does not treat completion or readiness as a substitute for review approval", () => {
    const html = renderCardLoreSection(book, "completed", missing, ["example-book"]);
    expect(html).not.toContain("SYNTHETIC_UNREVIEWED_CONNECTION");
    expect(html).not.toContain("SYNTHETIC_UNREVIEWED_ENTITY");
    expect(renderWhyWait(book, ["example-book"])).toContain("Details unlock when this book is ready.");
  });

  it("does not fall back to raw protected values when review metadata is absent", () => {
    expect(renderWhyWait({ ...book, unlockHints: [] })).toContain("Details unlock when this book is ready.");
    expect(renderListTieInsCell(book, "locked")).not.toContain("SYNTHETIC_UNREVIEWED_CONNECTION");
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
