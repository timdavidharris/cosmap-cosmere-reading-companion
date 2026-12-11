import { afterEach, describe, expect, it, vi } from "vitest";
import { BOOKS, getStatus, getWorkMetadataValue, getVisiblePublicationInclusions } from "../src/lib/catalog.js";
import { renderContent } from "../src/ui/bookViews.js";

const contentArea = { innerHTML: "" };
const resultsSummary = { textContent: "" };

function createState(viewMode) {
  return {
    completed: [],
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

  it("renders all catalog works as cards without runtime errors", () => {
    stubDocument();

    expect(() => renderContent(createState("cards"))).not.toThrow();
    expect(contentArea.innerHTML).toContain('class="cards-grid"');
    expect(contentArea.innerHTML.match(/class="book-card /g)).toHaveLength(BOOKS.length);
    expect(resultsSummary.textContent).toBe(`${BOOKS.length} of ${BOOKS.length} books`);
  });

  it("renders only safe-as-is fields while unreviewed catalog metadata stays hidden", () => {
    stubDocument();

    expect(() => renderContent(createState("cards"))).not.toThrow();

    const unlockedBook = BOOKS.find((book) => getStatus(book, []) === "unlocked");
    const lockedBook = BOOKS.find((book) => getStatus(book, []) === "locked");

    expect(unlockedBook).toBeDefined();
    expect(lockedBook).toBeDefined();
    for (const book of BOOKS) {
      expect(getWorkMetadataValue(book, "vibe", [])).toBeUndefined();
      expect(getWorkMetadataValue(book, "moods", [])).toBeUndefined();
      expect(getWorkMetadataValue(book, "unlockHints", [])).toBeUndefined();
      expect(getWorkMetadataValue(book, "crossovers", [])).toBeUndefined();
      expect(getWorkMetadataValue(book, "keyCharacters", [])).toBeUndefined();
    }

    expect(contentArea.innerHTML).not.toContain('class="vibe-text"');
    expect(contentArea.innerHTML).not.toContain('class="mood-tag"');
    expect(contentArea.innerHTML).not.toContain("Why wait?");
    expect(contentArea.innerHTML).toContain("Requires Groundwork From:");
    expect(contentArea.innerHTML).not.toContain("Cosmere connections");
    expect(contentArea.innerHTML).not.toContain("Also included in:");
    expect(getVisiblePublicationInclusions(unlockedBook, [])).toEqual([]);
  });

  it("hides the why-wait section for completed works", () => {
    stubDocument();

    const completedBook = BOOKS[0];
    const state = createState("cards");
    state.completed = [completedBook.id];

    renderContent(state);

    const article = contentArea.innerHTML.match(
      new RegExp(`<article class="book-card [^"]+" id="book-${completedBook.id}">([\\s\\S]*?)</article>`),
    );

    expect(article).not.toBeNull();
    expect(article[1]).not.toContain("Why wait?");
    expect(article[1]).not.toContain("why-list");
    expect(article[1]).not.toContain('class="lore-box"');
    expect(article[1]).not.toContain("Cosmere connections");
  });

  it("renders all catalog works in the table without runtime errors", () => {
    stubDocument();

    expect(() => renderContent(createState("list"))).not.toThrow();
    expect(contentArea.innerHTML).toContain('class="list-table-wrap"');
    expect(contentArea.innerHTML.match(/<tr id="book-/g)).toHaveLength(BOOKS.length);
    expect(contentArea.innerHTML).not.toContain("Prerequisite details appear after this work is read.");
  });
});
