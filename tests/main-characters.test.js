import { describe, expect, it } from "vitest";
import APPROVED_ROSTERS from "../src/data/main-characters-v2.json";
import {
  BOOKS,
  WORKS,
  getRequiredPrerequisiteIds,
  getWorkMetadataValue,
  hasMainCharacterRoster,
} from "../src/lib/catalog.js";
import { getBookSearchText } from "../src/lib/filters.js";
import { renderMainCharacters, renderContent } from "../src/ui/bookViews.js";

const contentArea = { innerHTML: "" };
const resultsSummary = { textContent: "" };

function createState(viewMode, completed = [], searchQuery = "") {
  return {
    completed,
    readingIds: [],
    upNextIds: [],
    activeTab: "all",
    moodFilter: "ALL",
    worldFilter: "ALL",
    searchQuery,
    sortBy: "readiness",
    viewMode,
  };
}

function stubDocument(vi) {
  vi.stubGlobal("document", {
    getElementById(id) {
      if (id === "content-area") return contentArea;
      if (id === "results-summary") return resultsSummary;
      return null;
    },
  });
}

describe("approved main-character metadata", () => {
  it("maps every approved roster record to exactly one canonical work title", () => {
    expect(APPROVED_ROSTERS.works).toHaveLength(WORKS.length);
    expect(APPROVED_ROSTERS.works.every((entry) => (
      WORKS.filter((work) => work.title === entry.book).length === 1
    ))).toBe(true);
    expect(APPROVED_ROSTERS.works.filter((entry) => entry.main_characters.length > 0)).toHaveLength(29);
    expect(WORKS.filter(hasMainCharacterRoster)).toHaveLength(29);
  });

  it("requires explicit completion of the owning work, including out-of-order completion", () => {
    const work = BOOKS.find((item) => (
      hasMainCharacterRoster(item) && getRequiredPrerequisiteIds(item).length > 0
    ));
    const prerequisites = getRequiredPrerequisiteIds(work);

    expect(getWorkMetadataValue(work, "mainCharacters", [])).toBeUndefined();
    expect(getWorkMetadataValue(work, "mainCharacters", prerequisites)).toBeUndefined();
    expect(Array.isArray(getWorkMetadataValue(work, "mainCharacters", [work.id]))).toBe(true);
    expect(getWorkMetadataValue(work, "mainCharacters", [])).toBeUndefined();
  });

  it("omits empty rosters and keeps names out of search until completion", () => {
    const emptyRoster = APPROVED_ROSTERS.works.find((entry) => entry.main_characters.length === 0);
    const emptyWork = BOOKS.find((item) => item.title === emptyRoster.book);
    expect(hasMainCharacterRoster(emptyWork)).toBe(false);
    expect(renderMainCharacters(emptyWork, [emptyWork.id])).toBe("");

    const work = BOOKS.find(hasMainCharacterRoster);
    const characters = getWorkMetadataValue(work, "mainCharacters", [work.id]);
    const lockedSearch = getBookSearchText(work, []);
    const unlockedSearch = getBookSearchText(work, [work.id]);
    expect(characters.every((name) => !lockedSearch.includes(name.toLowerCase()))).toBe(true);
    expect(characters.every((name) => unlockedSearch.includes(name.toLowerCase()))).toBe(true);
  });

  it("uses the same neutral placeholder and completion gate in cards and table rows", async () => {
    const work = BOOKS.find(hasMainCharacterRoster);
    const characters = getWorkMetadataValue(work, "mainCharacters", [work.id]);

    const { vi } = await import("vitest");
    stubDocument({ stubGlobal: vi.stubGlobal.bind(vi) });
    // The helper accepts Vitest's vi object; no real roster values are asserted.
    renderContent(createState("cards"), [work]);
    expect(contentArea.innerHTML).toContain("<strong>Characters hidden</strong>");
    expect(contentArea.innerHTML).toContain("Mark this book as read to reveal its main characters.");
    expect(characters.every((name) => !contentArea.innerHTML.includes(name))).toBe(true);

    renderContent(createState("list"), [work]);
    expect(contentArea.innerHTML).toContain("<th>Main characters</th>");
    expect(contentArea.innerHTML).toContain("<strong>Characters hidden</strong>");
    expect(characters.every((name) => !contentArea.innerHTML.includes(name))).toBe(true);

    renderContent(createState("cards", [work.id]), [work]);
    expect(contentArea.innerHTML).toContain("<strong>Main characters</strong>");
    expect(characters.every((name) => contentArea.innerHTML.includes(name))).toBe(true);

    renderContent(createState("list", [work.id]), [work]);
    expect(characters.every((name) => contentArea.innerHTML.includes(name))).toBe(true);
  });
});
