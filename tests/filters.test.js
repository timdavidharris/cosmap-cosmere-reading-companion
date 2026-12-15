import { describe, expect, it } from "vitest";
import { BOOKS } from "../src/lib/catalog.js";
import { getFilteredAndSortedBooks } from "../src/lib/filters.js";
import { START_HERE_BOOK_IDS, shouldShowStarterOnly } from "../src/lib/startHere.js";

const createState = (overrides = {}) => ({
  completed: [],
  readingIds: [],
  upNextIds: [],
  activeTab: "all",
  browseCategoryFilter: "ALL",
  worldFilter: "ALL",
  searchQuery: "",
  sortBy: "readiness",
  viewMode: "cards",
  starterOnly: false,
  prioritizeStartHere: false,
  ...overrides,
});

describe("starter-only first-visit browsing", () => {
  it("limits the catalog to the three curated starter works", () => {
    const books = getFilteredAndSortedBooks(createState({ starterOnly: true, prioritizeStartHere: true }));
    expect(books.map(({ id }) => id)).toEqual(START_HERE_BOOK_IDS);
  });

  it("does not limit the catalog after the reader chooses to explore everything", () => {
    const books = getFilteredAndSortedBooks(createState({ starterOnly: false }));
    expect(books).toHaveLength(BOOKS.length);
  });

  it("keeps search and browse filters working within the starter collection", () => {
    const books = getFilteredAndSortedBooks(createState({
      starterOnly: true,
      searchQuery: "warbreaker",
    }));
    expect(books.map(({ id }) => id)).toEqual(["warbreaker"]);
  });

  it("includes starter works regardless of their readiness status", () => {
    const books = getFilteredAndSortedBooks(createState({
      starterOnly: true,
      activeTab: "all",
    }));
    expect(books).toHaveLength(3);
  });
});

describe("first-visit starter-mode decision", () => {
  it("starts a visitor with no saved snapshot in starter mode", () => {
    expect(shouldShowStarterOnly()).toBe(true);
  });

  it("shows the full catalog for a returning reader with an empty saved snapshot", () => {
    expect(shouldShowStarterOnly({ hasSavedSnapshot: true })).toBe(false);
  });

  it("shows the full catalog for an existing cloud account with an empty progress row", () => {
    expect(shouldShowStarterOnly({ hasAccountHistory: true })).toBe(false);
  });

  it("preserves an explicit starter preference after a progress reset", () => {
    expect(shouldShowStarterOnly({
      hasSavedSnapshot: true,
      preference: true,
      hasAccountHistory: true,
    })).toBe(true);
  });

  it("always shows the full catalog once progress exists", () => {
    expect(shouldShowStarterOnly({ preference: true, hasProgress: true })).toBe(false);
  });
});
