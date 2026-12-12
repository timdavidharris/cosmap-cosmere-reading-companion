import { afterEach, describe, expect, it, vi } from "vitest";
import { BOOKS, getStatus } from "../src/lib/catalog.js";
import { getFilteredAndSortedBooks } from "../src/lib/filters.js";
import { renderContent, START_HERE_BOOK_IDS } from "../src/ui/bookViews.js";

const contentArea = { innerHTML: "" };
const resultsSummary = { textContent: "" };

function stubDocument() {
  vi.stubGlobal("document", {
    getElementById(id) {
      if (id === "content-area") return contentArea;
      if (id === "results-summary") return resultsSummary;
      return null;
    },
  });
}

function createState(viewMode, overrides = {}) {
  return {
    completed: [], readingIds: [], upNextIds: [], activeTab: "all",
    browseCategoryFilter: "ALL", worldFilter: "ALL", searchQuery: "",
    sortBy: "readiness", viewMode, ...overrides,
  };
}

describe("starting-point guide presentation", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    contentArea.innerHTML = "";
    resultsSummary.textContent = "";
  });

  it("limits the Start Here designation to the three guide recommendations", () => {
    expect(START_HERE_BOOK_IDS).toEqual(["warbreaker", "final-empire", "way-of-kings"]);
    expect(BOOKS.filter((book) => START_HERE_BOOK_IDS.includes(book.id)).map((book) => book.title)).toEqual([
      "Warbreaker", "Mistborn: The Final Empire", "The Way of Kings",
    ]);
    expect(BOOKS.filter((book) => book.recommendationGroup === "starting-path").length).toBeGreaterThan(3);
  });

  it("shows the Start Here pill on exactly the recommended cards", () => {
    stubDocument();
    renderContent(createState("cards"));
    expect(contentArea.innerHTML.match(/badge-start-here/g)).toHaveLength(3);
    for (const id of START_HERE_BOOK_IDS) expect(contentArea.innerHTML).toContain(`id="book-${id}"`);
  });

  it("shows the Start Here pill in table rows and nowhere else", () => {
    stubDocument();
    renderContent(createState("list"));
    expect(contentArea.innerHTML.match(/badge-start-here/g)).toHaveLength(3);
    for (const id of START_HERE_BOOK_IDS) {
      const row = contentArea.innerHTML.match(new RegExp(`<tr id="book-${id}"[\\s\\S]*?<\\/tr>`))?.[0];
      expect(row).toContain("badge-start-here");
    }
  });

  it("prioritizes the guide books on a fresh install regardless of readiness", () => {
    const sorted = getFilteredAndSortedBooks(createState("cards", { prioritizeStartHere: true }));
    expect(sorted.slice(0, 3).map((book) => book.id)).toEqual(START_HERE_BOOK_IDS);
    expect(sorted.slice(0, 3).map((book) => getStatus(book, []))).toEqual([
      "unlocked", "unlocked", "locked",
    ]);
  });

  it("preserves normal readiness ordering when saved progress exists", () => {
    const sorted = getFilteredAndSortedBooks(createState("cards", { prioritizeStartHere: false }));
    expect(sorted.slice(0, 3).map((book) => book.id)).not.toEqual(START_HERE_BOOK_IDS);
    expect(sorted[0].id).toBe("warbreaker");
  });
});
