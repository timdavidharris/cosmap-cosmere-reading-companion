import { describe, it, expect } from "vitest";
import { BOOKS, BOOK_MAP, getStatus, getMissingPrereqs, getProgressSummary } from "../src/lib/progress.js";
import { getFilteredAndSortedBooks } from "../src/lib/filters.js";
import { isMainProgressWork, getExtrasProgressSummary } from "../src/lib/catalog.js";
import { formatPublicationDate, renderPrerequisitePills, renderContent } from "../src/ui/bookViews.js";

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

  it("sorts main works from oldest to newest publication date", () => {
    const sorted = getFilteredAndSortedBooks({ ...state, sortBy: "publication-oldest" });
    expect(sorted.map((book) => book.publicationDate)).toEqual(
      BOOKS.filter(isMainProgressWork).map((book) => book.publicationDate).sort()
    );
  });

  it("sorts main works from newest to oldest publication date", () => {
    const sorted = getFilteredAndSortedBooks({ ...state, sortBy: "publication-newest" });
    expect(sorted.map((book) => book.publicationDate)).toEqual(
      BOOKS.filter(isMainProgressWork).map((book) => book.publicationDate).sort().reverse()
    );
  });


  it("keeps extras out of main-work sorting while tracking them separately", () => {
    const sorted = getFilteredAndSortedBooks({ ...state, sortBy: "shortest", bookLengthDisplay: "both" });
    expect(sorted.every((book) => book.progressCategory === "main")).toBe(true);
    expect(getExtrasProgressSummary([]).total).toBe(10);
  });

  it("sorts main works by in-world chronology without changing chronology values", () => {
    const sorted = getFilteredAndSortedBooks({ ...state, sortBy: "chronological" });
    expect(sorted.map((book) => book.chronoOrder)).toEqual(
      BOOKS.filter(isMainProgressWork).map((book) => book.chronoOrder).sort((a, b) => a - b)
    );
  });

  it("has a full ISO publication date for every work", () => {
    for (const book of BOOKS) {
      expect(book.publicationDate, book.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
});


describe("Extras library presentation", () => {
  it("renders Extras in their own compact section, outside the main work cards", () => {
    const nodes = {
      "content-area": { innerHTML: "" },
      "extras-area": { innerHTML: "" },
      "results-summary": { textContent: "" },
    };
    const previousDocument = globalThis.document;
    globalThis.document = { getElementById: (id) => nodes[id] ?? null };
    try {
      renderContent({
        completed: [],
        readingIds: [],
        upNextIds: [],
        activeTab: "all",
        browseCategoryFilter: "ALL",
        worldFilter: "ALL",
        searchQuery: "",
        sortBy: "readiness",
        viewMode: "cards",
        bookLengthDisplay: "both",
      });

      expect(nodes["extras-area"].innerHTML).toContain("Extras &amp; System Essays");
      expect(nodes["extras-area"].innerHTML).toContain("The Scadrian System Essay");
      expect(nodes["extras-area"].innerHTML).toContain("The Eleventh Metal");
      expect(nodes["extras-area"].innerHTML).toContain("0 of 10 complete");
      // Extra works stay out of the main card grid, but their safe titles may
      // appear as reverse prerequisite relationships on main works.
      expect(nodes["content-area"].innerHTML).toContain('data-jump="scadrial-essay"');
      expect(nodes["content-area"].innerHTML).toContain("The Scadrian System Essay");
      expect(nodes["content-area"].innerHTML).not.toContain('id="book-scadrial-essay"');
      expect(nodes["content-area"].innerHTML).toContain("Fires of December");
      expect(nodes["results-summary"].textContent).toBe("25 of 25 books");
    } finally {
      if (previousDocument === undefined) delete globalThis.document;
      else globalThis.document = previousDocument;
    }
  });

  it("keeps Extras out of the personal main-reading Timeline", () => {
    const nodes = {
      "content-area": { innerHTML: "" },
      "extras-area": { innerHTML: "" },
      "results-summary": { textContent: "" },
    };
    const previousDocument = globalThis.document;
    globalThis.document = { getElementById: (id) => nodes[id] ?? null };
    try {
      renderContent({
        completed: ["scadrial-essay", "warbreaker"],
        readingIds: [],
        upNextIds: [],
        activeTab: "all",
        browseCategoryFilter: "ALL",
        worldFilter: "ALL",
        searchQuery: "",
        sortBy: "readiness",
        viewMode: "timeline",
        bookLengthDisplay: "both",
      });
      expect(nodes["content-area"].innerHTML).toContain("Warbreaker");
      expect(nodes["content-area"].innerHTML).not.toContain("Scadrian System Essay");
      expect(nodes["results-summary"].textContent).toBe("1 completed work");
    } finally {
      if (previousDocument === undefined) delete globalThis.document;
      else globalThis.document = previousDocument;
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
    expect(summary.total).toBe(25);
    expect(summary.completed).toBe(0);
    expect(summary.unlocked + summary.locked).toBe(summary.total);

    const completed = getProgressSummary(["warbreaker"]);
    expect(completed.completed).toBe(1);
    expect(completed.total).toBe(completed.completed + completed.unlocked + completed.locked);
    expect(getExtrasProgressSummary([]).total).toBe(10);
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


describe("work jump navigation", () => {
  it("opens collapsed details ancestors before scrolling to a target Extra", async () => {
    const { jumpToBook } = await import("../src/ui/jump.js");
    const outerDetails = { tagName: "DETAILS", open: false, parentElement: null };
    const innerContainer = { tagName: "DIV", parentElement: outerDetails };
    const target = {
      parentElement: innerContainer,
      classList: { remove: () => {}, add: () => {} },
      scrollIntoView: () => {
        expect(outerDetails.open).toBe(true);
      },
    };
    const previousDocument = globalThis.document;
    globalThis.document = {
      getElementById: (id) => id === "book-test-extra" ? target : null,
    };

    try {
      jumpToBook("test-extra");
      expect(outerDetails.open).toBe(true);
    } finally {
      if (previousDocument === undefined) delete globalThis.document;
      else globalThis.document = previousDocument;
    }
  });
});
