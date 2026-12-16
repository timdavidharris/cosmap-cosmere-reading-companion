import { describe, expect, it } from "vitest";
import { BOOKS } from "../src/lib/catalog.js";
import { getFilteredAndSortedBooks } from "../src/lib/filters.js";

const createState = (overrides = {}) => ({
  completed: [], readingIds: [], upNextIds: [], activeTab: "all",
  browseCategoryFilter: "ALL", worldFilter: "ALL", searchQuery: "",
  sortBy: "readiness", viewMode: "cards", ...overrides,
});

describe("full-catalog browsing", () => {
  it("always includes the full catalog when no user filters are active", () => {
    expect(getFilteredAndSortedBooks(createState())).toHaveLength(BOOKS.length);
  });
  it("does not apply a legacy starter-only flag to catalog results", () => {
    expect(getFilteredAndSortedBooks(createState({ starterOnly: true }))).toHaveLength(BOOKS.length);
  });
  it("keeps search and browse filters working across the full catalog", () => {
    expect(getFilteredAndSortedBooks(createState({ searchQuery: "warbreaker" })).map(({ id }) => id)).toEqual(["warbreaker"]);
  });
  it("does not change sorting based on legacy starter prioritization", () => {
    const normal = getFilteredAndSortedBooks(createState());
    const legacy = getFilteredAndSortedBooks(createState({ prioritizeStartHere: true }));
    expect(legacy.map(({ id }) => id)).toEqual(normal.map(({ id }) => id));
  });
});
