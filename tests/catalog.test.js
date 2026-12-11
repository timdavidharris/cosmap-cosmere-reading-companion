import { describe, expect, it } from "vitest";
import * as catalog from "../src/lib/catalog.js";
import * as visibility from "../src/lib/visibility.js";
import { isMetadataVisible } from "../src/lib/visibility.js";
import { createClaim, normalizePublicationReviewContracts } from "../src/lib/review.js";
import {
  BOOKS,
  BOOK_MAP,
  WORKS,
  WORK_MAP,
  getMissingPrereqs,
  getProgressSummary,
  getVisiblePublicationInclusions,
  getVisiblePublicationContentsForWork,
  getRecordedPublicationFormats,
  getRecordedAccessMedia,
  getPublicationMeasurements,
  getVisiblePublicationMeasurements,
  getWorkMetadataValue,
  getRequiredPrerequisiteIds,
  getStatus,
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

  it("keeps optional and derivation relationships from blocking readiness", () => {
    const item = work("work-c", [
      { targetId: "work-a", type: "related_work" },
      { targetId: "work-b", type: "derived_from" },
    ]);
    expect(getStatus(item, [])).toBe("unlocked");
    expect(getMissingPrereqs(item, [])).toEqual([]);
  });

  it("requires Secret History before The Lost Metal", () => {
    const lostMetal = BOOK_MAP["lost-metal"];
    expect(getRequiredPrerequisiteIds(lostMetal)).toContain("secret-history");
    expect(getStatus(lostMetal, [])).toBe("locked");
  });

  it("does not use legacy prereqs values when typed relationships are absent", () => {
    const item = { id: "work-c", prereqs: ["work-a"] };
    expect(getRequiredPrerequisiteIds(item)).toEqual([]);
    expect(getStatus(item, [])).toBe("unlocked");
    expect(getMissingPrereqs(item, [])).toEqual([]);
  });

  it("uses typed required edges instead of conflicting legacy prereqs values", () => {
    const item = {
      id: "work-c",
      prereqs: ["work-b"],
      relationships: [{ targetId: "work-a", type: "required_prerequisite" }],
    };
    expect(getRequiredPrerequisiteIds(item)).toEqual(["work-a"]);
    expect(getStatus(item, ["work-b"])).toBe("locked");
    expect(getStatus(item, ["work-a"])).toBe("unlocked");
  });

  it("excludes legacy and non-gating edges from prerequisite graph cycle checks", () => {
    const works = [
      { id: "work-a", prereqs: ["work-b"], relationships: [
        { targetId: "work-b", type: "related_work" },
      ] },
      { id: "work-b", prereqs: ["work-a"], relationships: [
        { targetId: "work-a", type: "recommended_context" },
      ] },
    ];
    expect(validatePrerequisiteGraph(works)).toEqual([]);
  });

  it("validates missing, duplicate, self, and cyclic required edges", () => {
    const works = [
      { id: "work-a", relationships: [
        { targetId: "missing-work", type: "required_prerequisite" },
        { targetId: "work-a", type: "required_prerequisite" },
        { targetId: "work-b", type: "required_prerequisite" },
        { targetId: "work-b", type: "required_prerequisite" },
      ] },
      { id: "work-b", relationships: [
        { targetId: "work-a", type: "required_prerequisite" },
      ] },
    ];
    const types = validatePrerequisiteGraph(works).map((finding) => finding.type);
    expect(types).toEqual(expect.arrayContaining([
      "missing-reference",
      "self-reference",
      "duplicate-reference",
      "cycle",
    ]));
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
    expect(catalog.getVisibleMetadataValue).toBeUndefined();
  });

  it("evaluates prerequisite and completion thresholds independently", () => {
    const metadata = wrapped("after_required_prerequisites");
    expect(isMetadataVisible(metadata, {
      completedWorkIds: ["work-a"],
      requiredPrerequisiteIds: ["work-a", "work-b"],
      knownWorkIds: ["work-a", "work-b", "work-gate"],
    })).toBe(false);
    expect(isMetadataVisible(metadata, {
      completedWorkIds: ["work-a", "work-b"],
      requiredPrerequisiteIds: ["work-a", "work-b"],
      knownWorkIds: ["work-a", "work-b", "work-gate"],
    })).toBe(true);
    expect(isMetadataVisible(wrapped("after_completion", { workId: "work-gate" }), {
      completedWorkIds: ["work-a"],
      knownWorkIds: ["work-a", "work-gate"],
    })).toBe(false);
    expect(isMetadataVisible(wrapped("after_completion", { workId: "work-gate" }), {
      completedWorkIds: ["work-gate"],
      knownWorkIds: ["work-gate"],
    })).toBe(true);
    const legacyThreshold = wrapped("after_prerequisites_or_completion", { workId: "work-gate" });
    expect(isMetadataVisible(legacyThreshold, {
      completedWorkIds: ["work-a", "work-b"],
      requiredPrerequisiteIds: ["work-a", "work-b"],
    })).toBe(false);
    expect(isMetadataVisible(legacyThreshold, {
      completedWorkIds: ["work-gate"],
      requiredPrerequisiteIds: ["work-a", "work-b"],
    })).toBe(false);
  });

  it("does not permit global opt-in to bypass an explicit threshold", () => {
    expect(isMetadataVisible(wrapped("after_completion", { workId: "work-gate" }), {
      spoilerOptIn: true,
      knownWorkIds: ["work-gate"],
    })).toBe(false);
    expect(isMetadataVisible(wrapped("unsupported"), { spoilerOptIn: true })).toBe(false);
  });

  it("does not include protected values in policy results", () => {
    const result = isMetadataVisible(wrapped("after_completion", { workId: "work-gate" }));
    expect(typeof result).toBe("boolean");
    expect(JSON.stringify(result)).not.toContain(protectedSentinel);
  });
});

describe("public catalog exports", () => {
  it("does not expose the low-level value-returning visibility helper", () => {
    expect(Object.hasOwn(catalog, "getVisibleMetadataValue")).toBe(false);
    expect(Object.hasOwn(catalog, "isMetadataVisible")).toBe(false);
    expect(Object.hasOwn(visibility, "getVisibleMetadataValue")).toBe(false);
  });
});

describe("visibility reference validation", () => {
  const gatedClaim = (type, extra = {}) => ({
    value: protectedSentinel,
    visibility: { type, ...extra },
  });

  it("fails closed when known work IDs are missing or malformed", () => {
    const gated = gatedClaim("after_completion", { workId: "synthetic-work" });
    expect(isMetadataVisible(gated, { completedWorkIds: ["synthetic-work"] })).toBe(false);
    expect(isMetadataVisible(gated, {
      completedWorkIds: ["synthetic-work"],
      knownWorkIds: [],
    })).toBe(false);
    expect(isMetadataVisible(gated, {
      completedWorkIds: ["synthetic-work"],
      knownWorkIds: ["synthetic-work", ""],
    })).toBe(false);
    expect(isMetadataVisible(gated, {
      completedWorkIds: ["synthetic-work"],
      knownWorkIds: ["synthetic-work"],
    })).toBe(true);
  });
});


describe("publication catalog access", () => {
  function approved(value, visibilityRequirement = { type: "always" }) {
    const claim = createClaim(value);
    const factual = claim.review.factualVerification;
    factual.status = "verified";
    factual.evidence = [{ id: "synthetic-evidence", sourceType: "official" }];
    factual.reviewedValue = value;
    factual.reviewedEvidence = factual.evidence;
    factual.reviewedAt = "2026-12-10";
    const spoiler = claim.review.spoilerReview;
    spoiler.status = "approved";
    spoiler.visibilityRequirement = visibilityRequirement;
    spoiler.reviewedAt = "2026-12-10";
    spoiler.reviewedValue = value;
    spoiler.reviewedContext = null;
    spoiler.reviewedVisibilityRequirement = visibilityRequirement;
    return claim;
  }
  const fixtures = () => [
    normalizePublicationReviewContracts({
      id: "publication-standalone", title: approved("Synthetic Standalone"), kind: approved("standalone"),
      formats: approved(["paperback", "ebook"]), accessMedia: approved(["physical", "digital"]),
      workIds: [approved("work-a")],
      measurements: [
        approved({ workId: "work-a", type: "print_pages", value: 384, unit: "pages", basis: "edition" }),
        approved({ workId: "work-a", type: "standard_audiobook_runtime", value: 12.5, unit: "hours", basis: "recording" }),
        approved({ workId: "work-a", type: "unsupported_runtime", value: 7, unit: "hours", basis: "recording" }),
      ],
    }),
    normalizePublicationReviewContracts({
      id: "publication-collection", title: approved("Synthetic Collection"), kind: approved("collection"),
      formats: approved(["paperback"]), accessMedia: approved(["physical"]),
      workIds: [approved("work-a"), approved("work-b")],
      measurements: [approved({ workId: "work-a", type: "print_pages", value: 40, unit: "pages", basis: "section", basisLabel: "Synthetic section" })],
    }),
    normalizePublicationReviewContracts({
      id: "publication-hidden", title: approved("Hidden Collection", { type: "after_completion", workId: WORKS[0].id }),
      kind: approved("collection"), formats: approved(["large-print"]), accessMedia: approved(["physical"]),
      workIds: [approved("work-a")],
      measurements: [approved({ workId: "work-a", type: "print_pages", value: 390, unit: "pages", basis: "edition" })],
    }),
    normalizePublicationReviewContracts({
      id: "publication-unreviewed", title: "Unreviewed Collection", kind: "collection", formats: ["ebook"],
      accessMedia: ["digital"], workIds: ["work-a"],
    }),
  ];
  it("keeps work identity stable across standalone and collection appearances", () => {
    const publications = fixtures();
    const workA = { id: "work-a", relationships: [] };
    expect(WORKS).toHaveLength(35);
    expect(getStatus(workA, [])).toBe("unlocked");
    expect(getVisiblePublicationInclusions(workA, [], publications)).toEqual(["Synthetic Collection"]);
    expect(getVisiblePublicationInclusions(workA, [WORKS[0].id], publications)).toEqual(["Synthetic Collection", "Hidden Collection"]);
    expect(getRecordedPublicationFormats(workA, [], publications)).toEqual(["paperback", "ebook"]);
    expect(getRecordedAccessMedia(workA, [], publications)).toEqual(["physical", "digital"]);
    expect(getRecordedPublicationFormats(workA, [WORKS[0].id], publications)).toContain("large-print");
  });
  it("reveals collection contents only when every membership edge is approved and visible", () => {
    const workA = WORKS[0].id;
    const workB = WORKS[1].id;
    const publication = normalizePublicationReviewContracts({
      id: "publication-contents",
      title: approved("Synthetic Contents Collection"),
      kind: approved("collection"),
      formats: approved(["paperback"]),
      accessMedia: approved(["physical"]),
      workIds: [approved(workA), approved(workB)],
      measurements: [],
    });
    const contents = getVisiblePublicationContentsForWork({ id: workA }, [], [publication]);
    expect(contents).toHaveLength(1);
    expect(contents[0].title).toBe("Synthetic Contents Collection");
    expect(contents[0].contents).toEqual([
      getWorkMetadataValue({ id: workA }, "title", []),
      getWorkMetadataValue({ id: workB }, "title", []),
    ]);

    publication.workIds[1] = createClaim(workB);
    expect(getVisiblePublicationContentsForWork({ id: workA }, [], [publication])[0].contents).toBeNull();
  });

  it("keeps measurements associated with both publication and contained work", () => {
    const publications = fixtures();
    expect(getPublicationMeasurements("publication-standalone", "work-a", [], publications)).toHaveLength(2);
    expect(getPublicationMeasurements("publication-collection", "work-b", [], publications)).toEqual([]);
    expect(getVisiblePublicationMeasurements({ id: "work-a", relationships: [] }, [], publications))
      .toHaveLength(3);
    expect(getVisiblePublicationMeasurements({ id: "work-a", relationships: [] }, [], publications))
      .toEqual(expect.arrayContaining([
        expect.objectContaining({ type: "print_pages", value: 384, publicationTitle: "Synthetic Standalone" }),
        expect.objectContaining({ type: "standard_audiobook_runtime", value: 12.5 }),
        expect.objectContaining({ type: "print_pages", value: 40, basis: "section" }),
      ]));
  });
  it("fails closed for unreviewed and not-yet-visible publication claims", () => {
    const publications = fixtures();
    expect(getVisiblePublicationInclusions({ id: "work-a", relationships: [] }, [], publications))
      .not.toContain("Unreviewed Collection");
    expect(getVisiblePublicationInclusions({ id: "work-a", relationships: [] }, [], publications))
      .not.toContain("Hidden Collection");
  });
});
