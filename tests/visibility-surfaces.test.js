import { describe, expect, it } from "vitest";
import {
  getCollectionMetadataValue,
  getWorkById,
  getWorkRelationships,
  getVisibleWorkRelationships,
  getWorkMetadataValue,
  isMetadataVisible,
} from "../src/lib/catalog.js";
import { getBookSearchText, getFilteredAndSortedBooks } from "../src/lib/filters.js";
import { getMoodGroups } from "../src/lib/moods.js";
import { BOOKS, WORKS } from "../src/lib/catalog.js";
import {
  getBookAccessibleLabel,
  renderCardLoreSection,
  renderListTieInsCell,
  renderWhyWait,
} from "../src/ui/bookViews.js";

const KNOWN_TARGET_ID = WORKS[0].id;
const SENTINEL = "SYNTHETIC_PROTECTED_SENTINEL";
const SAFE_DESCRIPTION = "SYNTHETIC_SAFE_DESCRIPTION";
const SAFE_MOOD = "SYNTHETIC_SAFE_MOOD";
const SAFE_HINT = "SYNTHETIC_SAFE_HINT";

function approvedReview(value, visibilityRequirement = { type: "always" }) {
  const evidence = [{ id: "synthetic-evidence-1", sourceType: "official" }];
  return {
    factualVerification: {
      status: "verified",
      evidence,
      reviewedEvidence: structuredClone(evidence),
      reviewedValue: structuredClone(value),
      reviewedAt: "2026-12-09",
      uncertainty: null,
      reviewedUncertainty: null,
    },
    spoilerReview: {
      status: "approved",
      visibilityRequirement,
      reviewedVisibilityRequirement: structuredClone(visibilityRequirement),
      reviewedValue: structuredClone(value),
      reviewedContext: null,
    },
  };
}

function approvedClaim(value, visibilityRequirement) {
  return { value, context: null, review: approvedReview(value, visibilityRequirement) };
}

const work = {
  id: "synthetic-work",
  title: "Synthetic title",
  series: approvedClaim("Synthetic collection label"),
  world: "Synthetic world",
  length: approvedClaim("Synthetic length"),
  publicationDate: approvedClaim("2000-01-01"),
  chronoOrder: approvedClaim(4, { type: "after_completion", workId: "warbreaker" }),
  vibe: approvedClaim(SAFE_DESCRIPTION),
  moods: approvedClaim([SAFE_MOOD]),
  unlockHints: approvedClaim([SAFE_HINT]),
  keyCharacters: approvedClaim([SENTINEL], { type: "after_completion", workId: "warbreaker" }),
  crossovers: approvedClaim(SENTINEL, { type: "after_completion", workId: "warbreaker" }),
  relationships: [{
    targetId: KNOWN_TARGET_ID,
    type: "required_prerequisite",
    context: null,
    review: approvedReview(
      { targetId: KNOWN_TARGET_ID, type: "required_prerequisite" },
      { type: "after_completion", workId: "warbreaker" },
    ),
  }],
};

describe("shared metadata visibility across reader surfaces", () => {
  it("exposes only approved always-visible claims before the owning work is complete", () => {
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
      expect(renderWhyWait(work, completedWorkIds)).toContain(SAFE_HINT);
      const card = renderCardLoreSection(
        work,
        "locked",
        [{ id: "synthetic-prerequisite", title: "Synthetic prerequisite" }],
        completedWorkIds,
      );
      expect(card).not.toContain(SENTINEL);
      expect(card).toContain(SAFE_HINT);
      expect(card).toContain("Requires Groundwork From:");
      expect(card).toContain("Synthetic prerequisite");
      expect(card).toContain('data-jump="synthetic-prerequisite"');
    }
  });

  it("does not confuse prerequisite readiness with spoiler authorization", () => {
    const prerequisiteOnly = ["synthetic-prerequisite"];
    expect(getWorkMetadataValue(work, "keyCharacters", prerequisiteOnly)).toBeUndefined();
    expect(getWorkMetadataValue(work, "crossovers", prerequisiteOnly)).toBeUndefined();
    expect(getVisibleWorkRelationships(work, prerequisiteOnly)).toEqual([]);
  });

  it("reveals approved connection metadata only after the explicitly required completion", () => {
    const completed = ["warbreaker"];
    expect(getWorkMetadataValue(work, "keyCharacters", completed)).toEqual([SENTINEL]);
    expect(getWorkMetadataValue(work, "crossovers", completed)).toBe(SENTINEL);
    expect(getVisibleWorkRelationships(work, completed)).toEqual([{
      targetId: KNOWN_TARGET_ID,
      type: "required_prerequisite",
    }]);
    expect(getBookSearchText(work, completed)).toContain(SENTINEL.toLowerCase());
    expect(renderListTieInsCell(work, "completed", completed)).toContain(SENTINEL);
    expect(renderCardLoreSection(work, "completed", [], completed)).toContain(SENTINEL);
    expect(renderWhyWait(work, completed)).toContain(SAFE_HINT);
  });


  it("returns only approved relationship fields and rejects malformed references", () => {
    const knownTargetId = KNOWN_TARGET_ID;
    const approvedEdge = (targetId, type, extra = {}) => {
      const value = { targetId, type };
      return {
        ...value,
        context: null,
        review: approvedReview(
          value,
          { type: "after_completion", workId: "warbreaker" },
        ),
        ...extra,
      };
    };

    const safeRelationships = getVisibleWorkRelationships({
      ...work,
      relationships: [approvedEdge(knownTargetId, "related_work", {
        internalMarker: "SYNTHETIC_INTERNAL_SENTINEL",
        evidence: ["SYNTHETIC_EVIDENCE_SENTINEL"],
      })],
    }, ["warbreaker"]);
    expect(safeRelationships).toEqual([{
      targetId: knownTargetId,
      type: "related_work",
    }]);
    expect(JSON.stringify(safeRelationships)).not.toContain("SYNTHETIC_INTERNAL_SENTINEL");
    expect(JSON.stringify(safeRelationships)).not.toContain("SYNTHETIC_EVIDENCE_SENTINEL");

    expect(getVisibleWorkRelationships({
      ...work,
      relationships: [approvedEdge("synthetic-unknown-target", "related_work")],
    }, ["warbreaker"])).toEqual([]);
    expect(getVisibleWorkRelationships({
      ...work,
      relationships: [approvedEdge(knownTargetId, "synthetic-unsupported-type")],
    }, ["warbreaker"])).toEqual([]);
  });

  it("renders approved untrusted text as inert text", () => {
    const injectedText = '<img src=x onerror="SYNTHETIC_EXECUTION_SENTINEL">';
    const injectionWork = {
      ...work,
      crossovers: approvedClaim(injectedText),
    };

    const html = renderListTieInsCell(injectionWork, "completed", ["warbreaker"]);
    expect(html).toBe("&lt;img src=x onerror=&quot;SYNTHETIC_EXECUTION_SENTINEL&quot;&gt;");
    expect(html).not.toContain("<img");
    expect(html).not.toContain('onerror="');
  });

  it("fails closed for unclassified or malformed metadata", () => {
    expect(getWorkMetadataValue(work, "unclassifiedField", ["warbreaker"])).toBeUndefined();
    expect(getWorkMetadataValue({ ...work, moods: [SAFE_MOOD] }, "moods", ["warbreaker"])).toBeUndefined();
    expect(getVisibleWorkRelationships({ ...work, relationships: [{ targetId: KNOWN_TARGET_ID, type: "required_prerequisite" }] }, ["warbreaker"])).toEqual([]);
  });

  it("returns only individually approved measurement entries", () => {
    const measuredWork = {
      ...work,
      measurements: {
        pages: [
          approvedClaim({ value: 321, edition: "Synthetic edition" }),
          { value: { value: 999 }, context: null, review: {} },
        ],
        audio: [approvedClaim({ type: "standard_audiobook", hours: 12.5 })],
      },
    };
    expect(getWorkMetadataValue(measuredWork, "measurements")).toEqual({
      pages: [{ value: 321, edition: "Synthetic edition" }],
      audio: [{ type: "standard_audiobook", hours: 12.5 }],
    });
    expect(getWorkMetadataValue({
      ...work,
      measurements: { pages: [{ value: 999 }] },
    }, "measurements")).toBeUndefined();
  });

  it("preserves only the explicit safe-as-is field exceptions", () => {
    expect(getWorkMetadataValue(work, "title")).toBe("Synthetic title");
    expect(getWorkMetadataValue(work, "world")).toBe("Synthetic world");
    expect(getWorkMetadataValue({ ...work, worlds: ["Synthetic planetary system"] }, "worlds"))
      .toEqual(["Synthetic planetary system"]);
    expect(getWorkMetadataValue({ ...work, workType: "Synthetic essay" }, "workType"))
      .toBe("Synthetic essay");
    expect(getCollectionMetadataValue({ id: "synthetic-collection", title: "Synthetic collection" }, "title"))
      .toBe("Synthetic collection");
    expect(getCollectionMetadataValue({ id: "synthetic-collection", title: "Synthetic collection", workIds: ["synthetic-work"] }, "workIds"))
      .toBeUndefined();
    expect(getCollectionMetadataValue({
      id: "synthetic-collection",
      title: "Synthetic collection",
      world: "Synthetic world",
    }, "world")).toBeUndefined();
  });

  it("keeps public catalog record and relationship helpers behind the access boundary", () => {
    const safeWork = getWorkById("warbreaker");
    expect(safeWork.title).toBeDefined();
    expect(safeWork.world).toBeDefined();
    expect(safeWork.vibe).toBeUndefined();
    expect(safeWork.crossovers).toBeUndefined();
    expect(getWorkRelationships(work)).toEqual([]);
  });

  it("keeps accessibility labels on baseline-safe metadata only", () => {
    const label = getBookAccessibleLabel(work, []);
    expect(label).toBe("Mark Synthetic title read");
    expect(label).not.toContain(SENTINEL);
  });

  it("does not consult unreviewed chronology for derived ordering", () => {
    expect(getWorkMetadataValue(work, "chronoOrder", [])).toBeUndefined();
    expect(getWorkMetadataValue(work, "chronoOrder", ["warbreaker"])).toBe(4);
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
    expect(sorted.map((item) => item.id)).toEqual(BOOKS.map((item) => item.id));
  });

  it("requires explicit non-empty completion references and rejects legacy thresholds", () => {
    expect(isMetadataVisible({
      value: SENTINEL,
      visibility: { type: "after_all_works_completed", requiredWorkIds: [] },
    }, { completedWorkIds: ["warbreaker"], spoilerOptIn: true })).toBe(false);
    expect(isMetadataVisible({
      value: SENTINEL,
      visibility: { type: "after_prerequisites_or_completion", workId: "warbreaker" },
    }, { completedWorkIds: ["warbreaker"], spoilerOptIn: true })).toBe(false);
  });
});
