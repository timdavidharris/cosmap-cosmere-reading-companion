import { afterEach, describe, expect, it, vi } from "vitest";

const fixture = vi.hoisted(() => {
  const sentinel = "SYNTHETIC_REVIEWED_SENTINEL";
  const works = [
    {
      id: "synthetic-work-a",
      title: "Synthetic Work A",
      world: "Synthetic System",
      series: sentinel,
      vibe: sentinel,
      moods: ["Mystery / Noir"],
      keyCharacters: [sentinel],
      crossovers: sentinel,
      chronoOrder: 2,
      startingPathOrder: 2,
      relationships: [{ targetId: "synthetic-work-b", type: "related_work" }],
    },
    {
      id: "synthetic-work-b",
      title: "Synthetic Work B",
      world: "Synthetic System",
      series: sentinel,
      vibe: sentinel,
      moods: ["Adventure / Action"],
      keyCharacters: [sentinel],
      crossovers: sentinel,
      chronoOrder: 1,
      startingPathOrder: 1,
      relationships: [{ targetId: "synthetic-work-a", type: "related_work" }],
    },
  ];
  return { sentinel, works };
});

vi.mock("../src/lib/catalog.js", () => {
  const visibleFields = new Set([
    "series", "vibe", "moods", "keyCharacters", "crossovers",
    "chronoOrder", "startingPathOrder", "length", "publicationDate",
  ]);
  const hasCompletion = (work, completedWorkIds) =>
    Array.isArray(completedWorkIds) && completedWorkIds.includes(work?.id);
  const valueFor = (work, field, completedWorkIds = []) => {
    if (!work) return undefined;
    if (field === "title" || field === "world") return work[field];
    if (!visibleFields.has(field) || !hasCompletion(work, completedWorkIds)) return undefined;
    return work[field];
  };
  const relationshipsFor = (work, completed = []) =>
    hasCompletion(work, completed)
      ? (work.relationships ?? []).map(({ targetId, type }) => ({ targetId, type }))
      : [];
  const prerequisitesFor = (work, completed = []) =>
    hasCompletion(work, completed)
      ? [{ id: "synthetic-work-b", title: "Synthetic Work B" }]
      : [];

  return {
    BOOKS: fixture.works,
    WORKS: fixture.works,
    BOOK_MAP: Object.fromEntries(fixture.works.map((work) => [work.id, work])),
    WORK_MAP: Object.fromEntries(fixture.works.map((work) => [work.id, work])),
    getStatus: (work, completed = []) =>
      completed.includes(work?.id) ? "completed" : "unlocked",
    getMissingPrereqs: (work, completed = []) =>
      prerequisitesFor(work, completed).filter(({ id }) => !completed.includes(id)),
    getProgressSummary: (completed = []) => ({
      total: fixture.works.length,
      completed: completed.length,
      unlocked: fixture.works.length - completed.length,
      locked: 0,
    }),
    getRequiredPrerequisiteIds: () => [],
    getWorkMetadataValue: valueFor,
    getWorkById: (id, completed = []) => {
      const work = fixture.works.find((item) => item.id === id);
      if (!work) return undefined;
      const safe = { id };
      for (const field of ["title", "world", ...visibleFields]) {
        const value = valueFor(work, field, completed);
        if (value !== undefined) safe[field] = value;
      }
      safe.relationships = relationshipsFor(work, completed);
      return safe;
    },
    getWorkRelationships: (work, type, completed = []) => {
      const edges = relationshipsFor(work, completed);
      return type === undefined ? edges : edges.filter((edge) => edge.type === type);
    },
    getVisibleWorkRelationships: relationshipsFor,
    getVisibleWorkPrerequisites: prerequisitesFor,
    getCollectionMetadataValue: () => undefined,
    getVisiblePublicationInclusions: () => [],
    getVisiblePublicationContentsForWork: () => [],
    getRecordedPublicationFormats: () => [],
    getRecordedAccessMedia: () => [],
    getVisiblePublicationMeasurements: () => [],
  };
});

import { getBookSearchText, getFilteredAndSortedBooks } from "../src/lib/filters.js";
import { getMoodGroups } from "../src/lib/moods.js";
import { getWorkById, getWorkRelationships, getVisibleWorkRelationships } from "../src/lib/catalog.js";
import { renderContent } from "../src/ui/bookViews.js";

const contentArea = { innerHTML: "" };
const resultsSummary = { textContent: "" };
const initialState = (overrides = {}) => ({
  completed: [],
  readingIds: [],
  upNextIds: [],
  activeTab: "all",
  moodFilter: "ALL",
  worldFilter: "ALL",
  searchQuery: "",
  sortBy: "readiness",
  viewMode: "cards",
  ...overrides,
});

function installDocument() {
  vi.stubGlobal("document", {
    getElementById: (id) => id === "content-area" ? contentArea
      : id === "results-summary" ? resultsSummary : null,
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
  contentArea.innerHTML = "";
  resultsSummary.textContent = "";
});

describe("issue 65 consumer enforcement and immediate revocation", () => {
  it("re-renders card and detail disclosures from current completion state", () => {
    installDocument();
    const state = initialState({ completed: ["synthetic-work-a"] });

    renderContent(state);
    expect(contentArea.innerHTML).toContain(fixture.sentinel);

    state.completed = [];
    renderContent(state);
    expect(contentArea.innerHTML).not.toContain(fixture.sentinel);
    expect(contentArea.innerHTML).toContain("Synthetic Work A");
  });

  it("removes newly unauthorized values from search and mood filtering immediately", () => {
    const query = fixture.sentinel;
    expect(getBookSearchText(fixture.works[0], [])).not.toContain(query.toLowerCase());
    expect(getFilteredAndSortedBooks(initialState({ searchQuery: query }))).toEqual([]);
    expect(getMoodGroups(fixture.works[0], [])).toEqual([]);

    const completed = ["synthetic-work-a"];
    expect(getBookSearchText(fixture.works[0], completed)).toContain(query.toLowerCase());
    expect(getFilteredAndSortedBooks(initialState({
      completed,
      searchQuery: query,
    })).map(({ id }) => id)).toEqual(["synthetic-work-a"]);
    expect(getFilteredAndSortedBooks(initialState({
      completed,
      moodFilter: "Mystery & Intrigue",
    })).map(({ id }) => id)).toEqual(["synthetic-work-a"]);

    expect(getBookSearchText(fixture.works[0], [])).not.toContain(query.toLowerCase());
    expect(getFilteredAndSortedBooks(initialState({
      completed: [],
      searchQuery: query,
    }))).toEqual([]);
    expect(getFilteredAndSortedBooks(initialState({
      completed: [],
      moodFilter: "Mystery & Intrigue",
    }))).toEqual([]);
  });

  it("falls back to stable catalog order when reviewed sort values are revoked", () => {
    const baseline = getFilteredAndSortedBooks(initialState({ sortBy: "chronological" }));
    expect(baseline.map(({ id }) => id)).toEqual(["synthetic-work-a", "synthetic-work-b"]);

    const reviewed = getFilteredAndSortedBooks(initialState({
      completed: ["synthetic-work-a", "synthetic-work-b"],
      sortBy: "chronological",
    }));
    expect(reviewed.map(({ id }) => id)).toEqual(["synthetic-work-b", "synthetic-work-a"]);

    const revoked = getFilteredAndSortedBooks(initialState({ sortBy: "chronological" }));
    expect(revoked.map(({ id }) => id)).toEqual(["synthetic-work-a", "synthetic-work-b"]);
  });

  it("keeps relationship disclosures behind the same current-progress boundary", () => {
    const work = fixture.works[0];
    expect(getVisibleWorkRelationships(work, [])).toEqual([]);
    expect(getWorkRelationships(work, undefined, [])).toEqual([]);
    expect(getWorkById(work.id, []).relationships).toEqual([]);

    const completed = [work.id];
    expect(getVisibleWorkRelationships(work, completed)).toEqual([
      { targetId: "synthetic-work-b", type: "related_work" },
    ]);
    expect(getWorkRelationships(work, undefined, completed)).toEqual([
      { targetId: "synthetic-work-b", type: "related_work" },
    ]);
    expect(getWorkById(work.id, completed).relationships).toHaveLength(1);

    expect(getVisibleWorkRelationships(work, [])).toEqual([]);
    expect(getWorkRelationships(work, undefined, [])).toEqual([]);
    expect(getWorkById(work.id, []).relationships).toEqual([]);
  });
});
