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
      .filter((b) => b.recommendationGroup === "starting-path")
      .sort((a, b) => a.startingPathOrder - b.startingPathOrder);
    expect(path.map((b) => b.id)).toEqual([
      "warbreaker",
      "final-empire",
      "well-of-ascension",
      "hero-of-ages",
      "eleventh-metal",
      "secret-history",
      "way-of-kings",
    ]);
    expect(path.map((b) => b.startingPathOrder)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it("keeps works outside the starting path in the explore group", () => {
    for (const book of BOOKS.filter((b) => b.startingPathOrder === null)) {
      expect(book.recommendationGroup).toBe("explore");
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
    moodFilter: "ALL",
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


  it("puts the seven suggested starting-path works first in the curated order", () => {
    const sorted = getFilteredAndSortedBooks({ ...state, sortBy: "recommended" });
    expect(sorted.slice(0, 7).map((book) => book.id)).toEqual([
      "warbreaker",
      "final-empire",
      "well-of-ascension",
      "hero-of-ages",
      "eleventh-metal",
      "secret-history",
      "way-of-kings",
    ]);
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


describe("locked-book spoiler-safe rendering", () => {
  const book = {
    id: "example-book",
    unlockHints: ["A spoiler-safe hint <script>alert('x')</script>"],
    crossovers: "SENSITIVE CROSSOVER DETAILS",
    keyCharacters: ["Sensitive Character"],
  };
  const missing = [{ id: "prerequisite-book", title: "Prerequisite Book" }];

  it("shows approved hints while keeping connection details hidden before completion", () => {
    const html = renderListTieInsCell(book, "locked");
    expect(html).toContain("Why wait?");
    expect(html).toContain("A spoiler-safe hint");
    expect(html).toContain("&lt;script&gt;");
    expect(html).not.toContain("SENSITIVE CROSSOVER DETAILS");
    expect(html).not.toContain("Sensitive Character");
    expect(html).not.toContain("prerequisite-book");
  });

  it("shows safe prerequisites while keeping protected lore hidden before completion", () => {
    const html = renderCardLoreSection(book, "locked", missing);
    expect(html).toContain("Why wait?");
    expect(html).toContain("A spoiler-safe hint");
    expect(html).toContain("Prerequisite Book");
    expect(html).toContain('data-jump="prerequisite-book"');
    expect(html).not.toContain("SENSITIVE CROSSOVER DETAILS");
    expect(html).not.toContain("Sensitive Character");
  });

  it("omits wait guidance from unlocked but unread works", () => {
    expect(renderCardLoreSection(book, "unlocked", []))
      .not.toContain("Why wait?");
    expect(renderCardLoreSection(book, "unlocked", []))
      .not.toContain("A spoiler-safe hint");
    expect(renderListTieInsCell(book, "unlocked"))
      .not.toContain("Why wait?");
    expect(renderListTieInsCell(book, "unlocked"))
      .not.toContain("A spoiler-safe hint");
  });

  it("shows completed metadata without pre-reading wait guidance", () => {
    const completedBook = { ...book, id: "example-book" };
    const html = renderCardLoreSection(completedBook, "completed", missing, ["example-book"]);
    expect(html).toContain("SENSITIVE CROSSOVER DETAILS");
    expect(html).toContain("Sensitive Character");
    expect(html).not.toContain("Why wait?");
    expect(html).not.toContain("A spoiler-safe hint");
    expect(html).not.toContain("Prerequisite Book");
    expect(renderListTieInsCell(completedBook, "completed", ["example-book"]))
      .toContain("SENSITIVE CROSSOVER DETAILS");
  });

  it("does not fall back to protected values when editorial hints are absent", () => {
    const bookWithoutHints = { ...book, id: "example-book", unlockHints: [] };
    expect(renderWhyWait(bookWithoutHints)).toContain("Details unlock when this book is ready.");
    expect(renderListTieInsCell(bookWithoutHints, "locked")).not.toContain("SENSITIVE CROSSOVER DETAILS");
    expect(renderCardLoreSection(bookWithoutHints, "locked", missing)).not.toContain("SENSITIVE CROSSOVER DETAILS");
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
