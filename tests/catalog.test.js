import { describe, expect, it } from "vitest";
import * as catalog from "../src/lib/catalog.js";
import * as visibility from "../src/lib/visibility.js";
import { isMetadataVisible } from "../src/lib/visibility.js";
import {
  BOOKS,
  BOOK_MAP,
  WORKS,
  WORK_MAP,
  getMissingPrereqs,
  getProgressSummary,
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
