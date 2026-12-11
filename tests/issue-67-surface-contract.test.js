import { afterEach, describe, expect, it, vi } from "vitest";

const fixture = vi.hoisted(() => {
  const sentinel = "SYNTHETIC_PROTECTED_SENTINEL";
  const work = {
    id: "synthetic-work",
    title: "Synthetic safe title",
    world: "Synthetic safe system",
    series: sentinel,
    era: sentinel,
    format: sentinel,
    length: sentinel,
    hours: sentinel,
    publicationDate: sentinel,
    publicationDatePrecision: sentinel,
    chronoOrder: sentinel,
    startingPathOrder: sentinel,
    browseOrder: sentinel,
    recommendationGroup: sentinel,
    vibe: sentinel,
    moods: [sentinel],
    unlockHints: [sentinel],
    keyCharacters: [sentinel],
    crossovers: sentinel,
    description: sentinel,
    measurements: { pages: [sentinel], audio: [sentinel] },
    relationships: [{ targetId: "synthetic-target", type: sentinel }],
  };
  return { sentinel, work, works: [work] };
});

vi.mock("../src/lib/catalog.js", () => ({
  BOOKS: fixture.works,
  WORKS: fixture.works,
  WORK_MAP: { "synthetic-work": { id: "synthetic-work" } },
  BOOK_MAP: { "synthetic-work": { id: "synthetic-work" } },
  getStatus: () => "unlocked",
  getMissingPrereqs: () => [],
  getProgressSummary: () => ({ total: 1, completed: 0, unlocked: 1, locked: 0 }),
  getRequiredPrerequisiteIds: () => [],
  getWorkMetadataValue: (work, field) => (
    field === "title" ? "Synthetic safe title"
      : field === "world" ? "Synthetic safe system"
        : undefined
  ),
  getVisibleWorkPrerequisites: () => [],
  getVisibleWorkRelationships: () => [],
  getWorkRelationships: () => [],
  getWorkById: () => ({ id: "synthetic-work", title: "Synthetic safe title" }),
  getCollectionMetadataValue: () => undefined,
    getVisiblePublicationInclusions: () => [],
  getVisiblePublicationContentsForWork: () => [],
    getRecordedPublicationFormats: () => [],
    getRecordedAccessMedia: () => [],
    getVisiblePublicationMeasurements: () => [],
}));

import { getBookSearchText, getFilteredAndSortedBooks } from "../src/lib/filters.js";
import { renderContent, getBookAccessibleLabel } from "../src/ui/bookViews.js";
import { renderQuickShelf } from "../src/ui/quickShelf.js";
import { updateProgressAndCounts } from "../src/ui/header.js";

const contentArea = { innerHTML: "" };
const resultsSummary = { textContent: "" };

function state(viewMode = "cards") {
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

function installDocument(elements = {}) {
  vi.stubGlobal("document", {
    getElementById: (id) => elements[id] ?? (
      id === "content-area" ? contentArea
        : id === "results-summary" ? resultsSummary
          : null
    ),
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
  contentArea.innerHTML = "";
  resultsSummary.textContent = "";
});

describe("issue 67 synthetic disclosure-surface regression", () => {
  it.each(["cards", "list"])("keeps denied raw fields out of %s rendering and accessible labels", (viewMode) => {
    installDocument();
    renderContent(state(viewMode));

    expect(contentArea.innerHTML).toContain("Synthetic safe title");
    expect(getBookAccessibleLabel(fixture.work, [])).toBe("Mark Synthetic safe title read");
    expect(contentArea.innerHTML).not.toContain(fixture.sentinel);
    expect(contentArea.innerHTML).not.toContain("Synthetic safe system" + fixture.sentinel);
  });

  it("excludes denied values before search, filtering, and grouping", () => {
    expect(getBookSearchText(fixture.work, [])).toBe("synthetic safe title synthetic safe system");

    const filtered = getFilteredAndSortedBooks({
      ...state(),
      searchQuery: fixture.sentinel,
    });
    expect(filtered).toEqual([]);
    expect(JSON.stringify(filtered)).not.toContain(fixture.sentinel);

    const moodFiltered = getFilteredAndSortedBooks({
      ...state(),
      moodFilter: fixture.sentinel,
    });
    expect(moodFiltered).toEqual([]);
    expect(JSON.stringify(moodFiltered)).not.toContain(fixture.sentinel);
  });

  it("keeps denied values out of quick shelves and their navigation labels", () => {
    const shelf = { innerHTML: "" };
    const stats = { innerHTML: "" };
    installDocument({ "shelf-pills": shelf, "journey-stats": stats });
    renderQuickShelf(state());

    expect(shelf.innerHTML).toContain("Synthetic safe title");
    expect(shelf.innerHTML).not.toContain(fixture.sentinel);
    expect(stats.innerHTML).not.toContain(fixture.sentinel);
  });

  it("keeps denied values out of progress text and accessible progress attributes", () => {
    const elements = {
      "progress-text": { textContent: "" },
      "progress-percent": { textContent: "" },
      "progress-fill": {
        style: {},
        getTotalLength: () => 100,
      },
      "journey-progress": { setAttribute: vi.fn() },
      "count-unlocked": { textContent: "" },
      "count-unread": { textContent: "" },
      "count-locked": { textContent: "" },
      "count-completed": { textContent: "" },
      "count-all": { textContent: "" },
    };
    installDocument(elements);
    updateProgressAndCounts(state());

    const rendered = JSON.stringify(elements);
    expect(rendered).not.toContain(fixture.sentinel);
    expect(elements["journey-progress"].setAttribute).toHaveBeenCalledWith("aria-valuemax", 1);
    expect(elements["journey-progress"].setAttribute).toHaveBeenCalledWith("aria-valuenow", 0);
  });

  it("renders a neutral empty state when a protected sentinel is used as a query", () => {
    installDocument();
    renderContent({ ...state(), searchQuery: fixture.sentinel });

    expect(contentArea.innerHTML).toContain("No books found");
    expect(contentArea.innerHTML).not.toContain(fixture.sentinel);
    expect(resultsSummary.textContent).toBe("0 of 1 books");
  });
});
