import { afterEach, describe, expect, it, vi } from "vitest";
import { BOOKS, getStatus, getWorkMetadataValue } from "../src/lib/catalog.js";
import { renderContent } from "../src/ui/bookViews.js";

const contentArea = { innerHTML: "" };
const resultsSummary = { textContent: "" };

function createState(viewMode, completed = []) {
  return {
    completed,
    readingIds: [],
    upNextIds: [],
    activeTab: "all",
    moodFilter: "ALL",
    worldFilter: "ALL",
    searchQuery: "",
    sortBy: "readiness",
    viewMode,
  };
}

describe("book view rendering", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    contentArea.innerHTML = "";
    resultsSummary.textContent = "";
  });

  function stubDocument() {
    vi.stubGlobal("document", {
      getElementById(id) {
        if (id === "content-area") return contentArea;
        if (id === "results-summary") return resultsSummary;
        return null;
      },
    });
  }

  it("renders all catalog works as cards without retired connection or entity sections", () => {
    stubDocument();
    expect(() => renderContent(createState("cards"))).not.toThrow();
    expect(contentArea.innerHTML).toContain('class="cards-grid"');
    expect(contentArea.innerHTML.match(/class="book-card /g)).toHaveLength(BOOKS.length);
    expect(resultsSummary.textContent).toBe(`${BOOKS.length} of ${BOOKS.length} books`);
    expect(contentArea.innerHTML).not.toContain("<strong>Cosmere connections</strong>");
    expect(contentArea.innerHTML).not.toContain("<strong>Key entities:</strong>");
    expect(contentArea.innerHTML).not.toContain("Key characters");
  });

  it("prefers print page counts in Pages mode and falls back to audio when pages are missing", () => {
    stubDocument();
    renderContent({ ...createState("cards"), bookLengthDisplay: "pages" });
    expect(contentArea.innerHTML).toContain("pages");
    expect(contentArea.innerHTML).toContain("audiobook");
  });

  it("prefers standard audiobook runtimes and falls back to pages when audio is missing", () => {
    stubDocument();
    renderContent({ ...createState("cards"), bookLengthDisplay: "audiobook" });
    expect(contentArea.innerHTML).toContain("audiobook");
    const combo = contentArea.innerHTML.match(/<article class="book-card [^"]+" id="book-elsecaller-lopen">([\\s\\S]*?)<\\/article>/);
    expect(combo?.[1]).toContain("144 pages");
  });

  it("shows both available measurements in Both mode and in table view", () => {
    stubDocument();
    renderContent({ ...createState("list"), bookLengthDisplay: "both" });
    expect(contentArea.innerHTML).toContain("pages");
    expect(contentArea.innerHTML).toContain("audiobook");
  });

  it("retains prerequisite guidance for locked cards without empty sections elsewhere", () => {
    stubDocument();
    renderContent(createState("cards"));
    const lockedCount = BOOKS.filter((book) => getStatus(book, []) === "locked").length;
    expect(contentArea.innerHTML.match(/class="lore-box"/g) ?? []).toHaveLength(lockedCount);
    expect(contentArea.innerHTML).toContain("Why wait?");
    expect(contentArea.innerHTML).toContain("Requires Groundwork From:");
    const unlockedBook = BOOKS.find((book) => getStatus(book, []) === "unlocked");
    expect(getWorkMetadataValue(unlockedBook, "moods", [])).toEqual(unlockedBook.moods);
  });

  it("removes connection columns and values from list view", () => {
    stubDocument();
    renderContent(createState("list"));
    expect(contentArea.innerHTML).toContain('class="list-table-wrap"');
    expect(contentArea.innerHTML.match(/<tr id="book-/g)).toHaveLength(BOOKS.length);
    expect(contentArea.innerHTML).toContain("<th>Prerequisites</th>");
    expect(contentArea.innerHTML).not.toContain("Connections / Why wait?");
    expect(contentArea.innerHTML).not.toContain("tie-in-cell");
    expect(contentArea.innerHTML).not.toContain("Why wait?");
    expect(contentArea.innerHTML).not.toContain("Cosmere connections");
    expect(contentArea.innerHTML).not.toContain("Key entities");
  });

  it("does not restore retired sections for completed works", () => {
    stubDocument();
    const completedBook = BOOKS[0];
    renderContent(createState("cards", [completedBook.id]));
    const article = contentArea.innerHTML.match(
      new RegExp(`<article class="book-card [^"]+" id="book-${completedBook.id}">([\\s\\S]*?)</article>`),
    );
    expect(article).not.toBeNull();
    expect(article[1]).not.toContain("Cosmere connections");
    expect(article[1]).not.toContain("Key entities");
    expect(article[1]).not.toContain("lore-box");
  });

  it("removes both retired fields from every active catalog record", () => {
    for (const book of BOOKS) {
      expect(Object.hasOwn(book, "crossovers")).toBe(false);
      expect(Object.hasOwn(book, "keyCharacters")).toBe(false);
    }
  });
});
