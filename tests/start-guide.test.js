import { afterEach, describe, expect, it, vi } from "vitest";
import { BOOKS } from "../src/lib/catalog.js";
import { getFilteredAndSortedBooks } from "../src/lib/filters.js";
import { renderContent, START_HERE_BOOK_IDS, START_HERE_BOOK_LABELS } from "../src/ui/bookViews.js";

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
const stateFor = (viewMode) => ({
  completed: [], readingIds: [], upNextIds: [], activeTab: "all",
  browseCategoryFilter: "ALL", worldFilter: "ALL", searchQuery: "",
  sortBy: "readiness", viewMode,
});

describe("starter entry-point tags", () => {
  afterEach(() => {
    vi.unstubAllGlobals(); contentArea.innerHTML = ""; resultsSummary.textContent = "";
  });
  it("retains distinct tags on the three designated works", () => {
    expect(START_HERE_BOOK_IDS).toEqual(["warbreaker", "final-empire", "way-of-kings"]);
    expect(START_HERE_BOOK_LABELS).toEqual({
      warbreaker: "Starter - Standalone",
      "final-empire": "Starter - Trilogy",
      "way-of-kings": "Starter - 5-Book Epic",
    });
  });
  it("shows starter tags on cards while all main works remain present", () => {
    stubDocument(); renderContent(stateFor("cards"));
    expect(contentArea.innerHTML.match(/badge-start-here/g)).toHaveLength(3);
    expect(getFilteredAndSortedBooks(stateFor("cards"))).toHaveLength(25);
    for (const [id,label] of Object.entries(START_HERE_BOOK_LABELS)) {
      const card=contentArea.innerHTML.match(new RegExp(`<article class="book-card[^"]*" id="book-${id}"[\\s\\S]*?<\\/article>`))?.[0];
      expect(card).toContain(label);
      const titleIndex = card.indexOf('<h3 class="book-title">');
      const starterIndex = card.indexOf('class="book-cover-start-here"');
      const metadataIndex = card.indexOf('class="book-cover-world"');
      expect(starterIndex).toBeGreaterThan(titleIndex);
      expect(metadataIndex).toBeGreaterThan(starterIndex);
    }
  });
  it("shows the same starter tags in table rows", () => {
    stubDocument(); renderContent(stateFor("list"));
    expect(contentArea.innerHTML.match(/badge-start-here/g)).toHaveLength(3);
    for (const [id,label] of Object.entries(START_HERE_BOOK_LABELS)) {
      const row=contentArea.innerHTML.match(new RegExp(`<tr id="book-${id}"[\\s\\S]*?<\\/tr>`))?.[0];
      expect(row).toContain(label);
    }
  });
});
