import { describe, expect, it } from "vitest";
import {
  BOOKS,
  BOOK_MAP,
  WORKS,
  WORK_MAP,
  getMissingPrereqs,
  getPublicationsForWork,
  getCollectionPublicationsForWork,
  getPublicationMeasurements,
  getRecordedPublicationFormats,
  getVisiblePublicationInclusions,
  getProgressSummary,
  getRequiredPrerequisiteIds,
  getStatus,
  getVisibleMetadataValue,
  isMetadataVisible,
  validatePrerequisiteGraph,
} from "../src/lib/catalog.js";

const work = (id, relationships = []) => ({ id, relationships });
const protectedSentinel = "SYNTHETIC_PROTECTED_SENTINEL";

describe("unified catalog access", () => {
  it("loads the migrated work set without changing stable progress identifiers", () => {
    expect(WORKS).toHaveLength(35);
    expect(new Set(WORKS.map((item) => item.id)).size).toBe(35);
    expect(BOOKS).toBe(WORKS);
    expect(BOOK_MAP).toBe(WORK_MAP);
  });

  it("resolves required prerequisites from typed relationships only", () => {
    const item = work("work-c", [
      { targetId: "work-a", type: "required_prerequisite" },
      { targetId: "work-b", type: "recommended_context" },
      { targetId: "work-d", type: "related_work" },
    ]);
    expect(getRequiredPrerequisiteIds(item)).toEqual(["work-a"]);
  });

  it("keeps optional relationships from blocking readiness", () => {
    const item = work("work-c", [
      { targetId: "work-a", type: "related_work" },
    ]);
    expect(getStatus(item, [])).toBe("unlocked");
    expect(getMissingPrereqs(item, [])).toEqual([]);
  });

  it("requires Secret History before The Lost Metal", () => {
    const lostMetal = BOOK_MAP["lost-metal"];
    expect(getRequiredPrerequisiteIds(lostMetal)).toContain("secret-history");
    expect(getStatus(lostMetal, [])).toBe("locked");
    expect(getMissingPrereqs(lostMetal, [])).toContainEqual(
      expect.objectContaining({ id: "secret-history" }),
    );
  });

  it("preserves prerequisite-based status and missing-work resolution", () => {
    const item = BOOK_MAP["words-of-radiance"];
    expect(getStatus(item, [])).toBe("locked");
    expect(getMissingPrereqs(item, []).map((missing) => missing.id))
      .toEqual(getRequiredPrerequisiteIds(item));
    expect(getStatus(item, getRequiredPrerequisiteIds(item))).toBe("unlocked");
    expect(getStatus(item, [item.id])).toBe("completed");
  });

  it("retains progress summary totals", () => {
    const summary = getProgressSummary([]);
    expect(summary.total).toBe(35);
    expect(summary.completed + summary.unlocked + summary.locked).toBe(35);
  });

  it("validates the migrated prerequisite graph without emitting catalog values", () => {
    expect(validatePrerequisiteGraph()).toEqual([]);
  });
});

describe("catalog metadata visibility", () => {
  const wrapped = (type, extra = {}) => ({
    value: protectedSentinel,
    visibility: { type, ...extra },
  });

  it("fails closed when visibility metadata is missing or malformed", () => {
    expect(isMetadataVisible({ value: protectedSentinel })).toBe(false);
    expect(isMetadataVisible(wrapped("unsupported"))).toBe(false);
    expect(getVisibleMetadataValue({ value: protectedSentinel })).toBeUndefined();
  });

  it("evaluates prerequisite and completion thresholds independently", () => {
    const metadata = wrapped("after_required_prerequisites");
    expect(isMetadataVisible(metadata, {
      completedWorkIds: ["work-a"],
      requiredPrerequisiteIds: ["work-a", "work-b"],
    })).toBe(false);
    expect(isMetadataVisible(metadata, {
      completedWorkIds: ["work-a", "work-b"],
      requiredPrerequisiteIds: ["work-a", "work-b"],
    })).toBe(true);
    expect(isMetadataVisible(wrapped("after_completion", { workId: "work-gate" }), {
      completedWorkIds: ["work-a"],
    })).toBe(false);
    expect(isMetadataVisible(wrapped("after_completion", { workId: "work-gate" }), {
      completedWorkIds: ["work-gate"],
    })).toBe(true);
    const readyOrCompleted = wrapped("after_prerequisites_or_completion", { workId: "work-gate" });
    expect(isMetadataVisible(readyOrCompleted, {
      completedWorkIds: ["work-a", "work-b"],
      requiredPrerequisiteIds: ["work-a", "work-b"],
    })).toBe(true);
    expect(isMetadataVisible(readyOrCompleted, {
      completedWorkIds: ["work-gate"],
      requiredPrerequisiteIds: ["work-a", "work-b"],
    })).toBe(true);
    expect(isMetadataVisible(readyOrCompleted, {
      completedWorkIds: ["work-a"],
      requiredPrerequisiteIds: ["work-a", "work-b"],
    })).toBe(false);
  });

  it("permits explicit opt-in only for a valid policy", () => {
    expect(isMetadataVisible(wrapped("after_completion", { workId: "work-gate" }), {
      spoilerOptIn: true,
    })).toBe(true);
    expect(isMetadataVisible(wrapped("unsupported"), { spoilerOptIn: true })).toBe(false);
  });

  it("does not include protected values in policy results", () => {
    const result = isMetadataVisible(wrapped("after_completion", { workId: "work-gate" }));
    expect(typeof result).toBe("boolean");
    expect(JSON.stringify(result)).not.toContain(protectedSentinel);
  });
});


describe("publication access and work identity", () => {
  const publications = [
    {
      id: "publication-standalone",
      title: "Synthetic Standalone",
      kind: "standalone",
      formats: ["paperback", "ebook"],
      accessMedia: ["physical", "digital"],
      workIds: ["work-a"],
      visibility: { type: "always" },
      measurements: [
        { workId: "work-a", type: "print_pages", value: 384, unit: "pages", basis: "edition" },
        { workId: "work-a", type: "standard_audiobook_runtime", value: 12.5, unit: "hours", basis: "recording" },
      ],
    },
    {
      id: "publication-collection",
      title: "Synthetic Collection",
      kind: "collection",
      formats: ["paperback"],
      accessMedia: ["physical"],
      workIds: ["work-a", "work-b"],
      visibility: { type: "always" },
      measurements: [
        { workId: "work-a", type: "print_pages", value: 40, unit: "pages", basis: "section" },
      ],
    },
    {
      id: "publication-hidden",
      title: "Hidden Synthetic Collection",
      kind: "collection",
      formats: ["large-print"],
      accessMedia: ["physical"],
      workIds: ["work-a"],
      visibility: { type: "after_completion", workId: "work-b" },
      measurements: [
        { workId: "work-a", type: "print_pages", value: 390, unit: "pages", basis: "edition" },
      ],
    },
  ];

  it("resolves multiple publication appearances without creating new work identities", () => {
    expect(getPublicationsForWork("work-a", publications)).toHaveLength(3);
    expect(getCollectionPublicationsForWork("work-a", publications).map((item) => item.id))
      .toEqual(["publication-collection", "publication-hidden"]);
    expect(getPublicationsForWork("work-b", publications).map((item) => item.id))
      .toEqual(["publication-collection"]);
  });

  it("keeps publication measurements associated with the containing work and publication", () => {
    expect(getPublicationMeasurements("publication-standalone", "work-a", publications))
      .toHaveLength(2);
    expect(getPublicationMeasurements("publication-collection", "work-b", publications))
      .toEqual([]);
    expect(getPublicationMeasurements("publication-hidden", "work-a", publications))
      .toEqual([]);
    expect(getPublicationMeasurements("publication-hidden", "work-a", publications, ["work-b"]))
      .toHaveLength(1);
    expect(getRecordedPublicationFormats("work-a", publications))
      .toEqual(["paperback", "ebook"]);
    expect(getRecordedPublicationFormats("work-a", publications, ["work-b"]))
      .toContain("large-print");
  });

  it("applies the shared visibility policy to collection-inclusion titles", () => {
    const item = { id: "work-a", relationships: [] };
    expect(getVisiblePublicationInclusions(item, [], publications))
      .toEqual(["Synthetic Collection"]);
    expect(getVisiblePublicationInclusions(item, ["work-b"], publications))
      .toEqual(["Synthetic Collection", "Hidden Synthetic Collection"]);
  });

  it("does not convert derivation relationships into readiness prerequisites", () => {
    const item = work("work-c", [
      { targetId: "work-a", type: "derived_from" },
    ]);
    expect(getRequiredPrerequisiteIds(item)).toEqual([]);
    expect(getStatus(item, [])).toBe("unlocked");
    expect(getMissingPrereqs(item, [])).toEqual([]);
  });
});
