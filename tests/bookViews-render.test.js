import { afterEach, describe, expect, it, vi } from "vitest";
import { BOOKS, getStatus, getWorkMetadataValue } from "../src/lib/catalog.js";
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

  it("does not render the short card blurb surface", () => {
    stubDocument();

    renderContent(createState("cards"));

    expect(contentArea.innerHTML.match(/class="book-card /g)).toHaveLength(BOOKS.length);
    expect(contentArea.innerHTML).not.toContain('class="vibe-text"');
  });

  it("keeps safe details visible while withholding protected lore before completion", () => {
    stubDocument();

    expect(() => renderContent(createState("cards"))).not.toThrow();

    const unlockedBook = BOOKS.find((book) => getStatus(book, []) === "unlocked");
    const lockedBook = BOOKS.find((book) => getStatus(book, []) === "locked");

    expect(unlockedBook).toBeDefined();
    expect(lockedBook).toBeDefined();
    expect(getWorkMetadataValue(unlockedBook, "vibe", [])).toBe(unlockedBook.vibe);
    expect(getWorkMetadataValue(unlockedBook, "moods", [])).toEqual(unlockedBook.moods);
    expect(getWorkMetadataValue(lockedBook, "vibe", [])).toBe(lockedBook.vibe);
    expect(getWorkMetadataValue(lockedBook, "moods", [])).toEqual(lockedBook.moods);

    expect(contentArea.innerHTML.match(/class="vibe-text"/g)).toHaveLength(BOOKS.length);
    const expectedMoodTags = BOOKS.reduce((total, book) => total + book.moods.length, 0);
    expect(contentArea.innerHTML.match(/class="mood-tag"/g)).toHaveLength(expectedMoodTags);
    expect(contentArea.innerHTML.match(/class="lore-box"/g)).toHaveLength(BOOKS.length);
    expect(contentArea.innerHTML).toContain("Why wait?");
    expect(contentArea.innerHTML).toContain("Requires Groundwork From:");

    for (const book of BOOKS) {
      const locked = getStatus(book, []) === "locked";
      expect(getWorkMetadataValue(book, "crossovers", []) === undefined).toBe(locked);
      expect(getWorkMetadataValue(book, "keyCharacters", []) === undefined).toBe(locked);
    }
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
    expect(article[1]).toContain('class="lore-box"');
    expect(article[1]).toContain("Cosmere connections");
  });

  it("renders all catalog works in the table without runtime errors", () => {
    stubDocument();

    expect(() => renderContent(createState("list"))).not.toThrow();
    expect(contentArea.innerHTML).toContain('class="list-table-wrap"');
    expect(contentArea.innerHTML.match(/<tr id="book-/g)).toHaveLength(BOOKS.length);
    expect(contentArea.innerHTML).not.toContain("Prerequisite details appear after this work is read.");
  });
});
