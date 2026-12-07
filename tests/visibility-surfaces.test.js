import { describe, expect, it } from "vitest";
import {
  getVisibleWorkRelationships,
  getWorkMetadataValue,
  isMetadataVisible,
} from "../src/lib/catalog.js";
import { getBookSearchText } from "../src/lib/filters.js";
import { getMoodGroups } from "../src/lib/moods.js";
import { BOOKS } from "../src/lib/catalog.js";
import { getFilteredAndSortedBooks } from "../src/lib/filters.js";
import {
  getBookAccessibleLabel,
  renderCardLoreSection,
  renderListTieInsCell,
  renderWhyWait,
} from "../src/ui/bookViews.js";

const SENTINEL = "SYNTHETIC_PROTECTED_SENTINEL";
const SAFE_DESCRIPTION = "SYNTHETIC_SAFE_DESCRIPTION";
const SAFE_MOOD = "SYNTHETIC_SAFE_MOOD";
const SAFE_HINT = "SYNTHETIC_SAFE_HINT";
const work = {
  id: "synthetic-work",
  title: "Synthetic title",
  series: "Synthetic series",
  world: "Synthetic world",
  length: "Synthetic length",
  publicationDate: "2000-01-01",
  chronoOrder: 4,
  vibe: SAFE_DESCRIPTION,
  moods: [SAFE_MOOD],
  unlockHints: [SAFE_HINT],
  keyCharacters: [SENTINEL],
  crossovers: SENTINEL,
  relationships: [{ targetId: "synthetic-prerequisite", type: "required_prerequisite" }],
};

describe("shared metadata visibility across reader surfaces", () => {
  it("shows safe discovery metadata while keeping protected lore gated", () => {
    for (const completedWorkIds of [[], ["synthetic-prerequisite"]]) {
      expect(getWorkMetadataValue(work, "vibe", completedWorkIds)).toBe(SAFE_DESCRIPTION);
      expect(getWorkMetadataValue(work, "moods", completedWorkIds)).toEqual([SAFE_MOOD]);
      expect(getWorkMetadataValue(work, "keyCharacters", completedWorkIds)).toBeUndefined();
      expect(getWorkMetadataValue(work, "crossovers", completedWorkIds)).toBeUndefined();
      expect(getWorkMetadataValue(work, "unlockHints", completedWorkIds))
        .toEqual(completedWorkIds.includes("synthetic-prerequisite") ? [SAFE_HINT] : undefined);
      expect(getVisibleWorkRelationships(work, completedWorkIds)).toEqual([]);
      expect(getMoodGroups(work, completedWorkIds)).toEqual([]);
      const searchText = getBookSearchText(work, completedWorkIds);
      expect(searchText).toContain(SAFE_DESCRIPTION.toLowerCase());
      expect(searchText).toContain(SAFE_MOOD.toLowerCase());
      expect(searchText).not.toContain(SENTINEL.toLowerCase());
      expect(renderWhyWait(work, completedWorkIds)).not.toContain(SENTINEL);
      expect(renderListTieInsCell(work, "unlocked", completedWorkIds)).not.toContain(SENTINEL);
      const card = renderCardLoreSection(work, "unlocked", [], completedWorkIds);
      expect(card).not.toContain(SENTINEL);
      expect(card).toContain(completedWorkIds.includes("synthetic-prerequisite") ? SAFE_HINT : "Additional reading context");
      expect(card).not.toContain("data-jump");
    }
  });

  it("reveals later-threshold fields and relationship labels only after target completion", () => {
    const completed = ["synthetic-prerequisite", "synthetic-work"];
    for (const field of ["vibe", "moods", "unlockHints", "keyCharacters", "crossovers"]) {
      expect(getWorkMetadataValue(work, field, completed)).toEqual(
        field === "moods" ? [SAFE_MOOD]
        : field === "vibe" ? SAFE_DESCRIPTION
          : field === "unlockHints" ? [SAFE_HINT]
            : field === "keyCharacters" ? [SENTINEL]
              : SENTINEL,
      );
    }
    expect(getVisibleWorkRelationships(work, completed)).toEqual(work.relationships);
    expect(getBookSearchText(work, completed)).toContain(SENTINEL.toLowerCase());
    expect(getBookSearchText(work, completed)).toContain(SAFE_DESCRIPTION.toLowerCase());
    expect(renderWhyWait(work, completed)).toContain(SAFE_HINT);
    expect(renderListTieInsCell(work, "completed", completed)).toContain(SENTINEL);
    expect(isMetadataVisible({
      value: SENTINEL,
      visibility: { type: "after_completion", workId: "synthetic-work" },
    }, { completedWorkIds: completed })).toBe(true);
  });

  it("fails closed for unclassified metadata fields, even with unrelated progress", () => {
    expect(getWorkMetadataValue(work, "unclassifiedField", ["synthetic-work"])).toBeUndefined();
    expect(getVisibleWorkRelationships(work, [])).toEqual([]);
  });
  it("keeps accessibility labels on baseline-safe metadata only", () => {
    const label = getBookAccessibleLabel(work, []);
    expect(label).toBe("Mark Synthetic title read");
    expect(label).not.toContain(SENTINEL);
  });

  it("does not use readiness as a substitute for completion", () => {
    const completedPrerequisiteOnly = ["synthetic-prerequisite"];
    expect(getWorkMetadataValue(work, "crossovers", completedPrerequisiteOnly)).toBeUndefined();
    expect(getWorkMetadataValue(work, "unlockHints", completedPrerequisiteOnly)).toEqual([SAFE_HINT]);
    expect(getWorkMetadataValue(work, "crossovers", ["synthetic-work"])).toBe(SENTINEL);
  });
  it("keeps chronology-based ordering from consulting hidden chronology values", () => {
    expect(getWorkMetadataValue(work, "chronoOrder", [])).toBeUndefined();
    expect(getWorkMetadataValue(work, "chronoOrder", ["synthetic-work"])).toBe(4);
    const state = {
      completed: [],
      readingIds: [],
      upNextIds: [],
      activeTab: "all",
      moodFilter: "ALL",
      worldFilter: "ALL",
      searchQuery: "",
      sortBy: "chronological",
    };
    const sorted = getFilteredAndSortedBooks(state);
    expect(sorted.map((item) => item.id)).toEqual(
      [...BOOKS].sort((a, b) => a.browseOrder - b.browseOrder).map((item) => item.id),
    );
  });
});
