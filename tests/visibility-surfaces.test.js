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
  relationships: [{ targetId: "warbreaker", type: "required_prerequisite" }],
};

describe("shared metadata visibility across reader surfaces", () => {
  it("preserves locked-work details while keeping protected lore gated", () => {
    for (const completedWorkIds of [[], ["synthetic-prerequisite"]]) {
      expect(getWorkMetadataValue(work, "vibe", completedWorkIds)).toBe(SAFE_DESCRIPTION);
      expect(getWorkMetadataValue(work, "moods", completedWorkIds)).toEqual([SAFE_MOOD]);
      expect(getWorkMetadataValue(work, "keyCharacters", completedWorkIds)).toBeUndefined();
      expect(getWorkMetadataValue(work, "crossovers", completedWorkIds)).toBeUndefined();
      expect(getWorkMetadataValue(work, "unlockHints", completedWorkIds)).toEqual([SAFE_HINT]);
      expect(getVisibleWorkRelationships(work, completedWorkIds)).toEqual([]);
      expect(getMoodGroups(work, completedWorkIds)).toEqual([]);
      const searchText = getBookSearchText(work, completedWorkIds);
      expect(searchText).toContain(SAFE_DESCRIPTION.toLowerCase());
      expect(searchText).toContain(SAFE_MOOD.toLowerCase());
      expect(searchText).not.toContain(SENTINEL.toLowerCase());
      expect(renderWhyWait(work, completedWorkIds)).not.toContain(SENTINEL);
      expect(renderListTieInsCell(work, "locked", completedWorkIds)).not.toContain(SENTINEL);
      const card = renderCardLoreSection(work, "locked", [{ id: "warbreaker", title: "Warbreaker" }], completedWorkIds);
      expect(card).not.toContain(SENTINEL);
      expect(card).toContain(SAFE_HINT);
      expect(card).toContain("Requires Groundwork From:");
      expect(card).toContain("Warbreaker");
      expect(card).toContain('data-jump="warbreaker"');
    }
  });

  it("reveals connection metadata when required prerequisites are complete", () => {
    const ready = ["warbreaker"];
    expect(getWorkMetadataValue(work, "keyCharacters", ready)).toEqual([SENTINEL]);
    expect(getWorkMetadataValue(work, "crossovers", ready)).toBe(SENTINEL);
    expect(getBookSearchText(work, ready)).toContain(SENTINEL.toLowerCase());
    expect(renderListTieInsCell(work, "unlocked", ready)).toContain(SENTINEL);
    const readyCard = renderCardLoreSection(work, "unlocked", [], ready);
    expect(readyCard).toContain(SENTINEL);
    expect(readyCard).not.toContain("Requires Groundwork From:");
    expect(readyCard).not.toContain("Why wait?");
  });

  it("renders unlocked table connection markup as inert text", () => {
    const injectedText = '<img src=x onerror="SYNTHETIC_EXECUTION_SENTINEL">';
    const injectionWork = {
      ...work,
      relationships: [],
      crossovers: injectedText,
    };

    const html = renderListTieInsCell(injectionWork, "unlocked");

    expect(html).toBe("&lt;img src=x onerror=&quot;SYNTHETIC_EXECUTION_SENTINEL&quot;&gt;");
    expect(html).not.toContain("<img");
    expect(html).not.toContain('onerror="');
  });

  it("reveals relationship labels only after target completion", () => {
    const completed = ["warbreaker", "synthetic-work"];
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

  it("uses prerequisite readiness for connection metadata but completion for relationship labels", () => {
    const completedPrerequisiteOnly = ["warbreaker"];
    expect(getWorkMetadataValue(work, "crossovers", completedPrerequisiteOnly)).toBe(SENTINEL);
    expect(getWorkMetadataValue(work, "keyCharacters", completedPrerequisiteOnly)).toEqual([SENTINEL]);
    expect(getWorkMetadataValue(work, "unlockHints", completedPrerequisiteOnly)).toEqual([SAFE_HINT]);
    expect(getWorkMetadataValue(work, "crossovers", ["synthetic-work"])).toBe(SENTINEL);
    expect(getVisibleWorkRelationships(work, completedPrerequisiteOnly)).toEqual([]);
    expect(getVisibleWorkRelationships(work, ["synthetic-work"])).toEqual(work.relationships);
  });
  it("keeps chronology-based ordering from consulting hidden chronology values", () => {
    expect(getWorkMetadataValue(work, "chronoOrder", [])).toBe(4);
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
      [...BOOKS].sort((a, b) => a.chronoOrder - b.chronoOrder).map((item) => item.id),
    );
  });
});
