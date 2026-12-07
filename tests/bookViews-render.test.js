import { afterEach, describe, expect, it, vi } from "vitest";
import { BOOKS } from "../src/lib/catalog.js";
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

  it("renders all catalog works in the table without runtime errors", () => {
    stubDocument();

    expect(() => renderContent(createState("list"))).not.toThrow();
    expect(contentArea.innerHTML).toContain('class="list-table-wrap"');
    expect(contentArea.innerHTML.match(/<tr id="book-/g)).toHaveLength(BOOKS.length);
    expect(contentArea.innerHTML).toContain("Prerequisite details appear after this work is read.");
    expect(contentArea.innerHTML).not.toContain('class="prereq-pill"');
  });
});
