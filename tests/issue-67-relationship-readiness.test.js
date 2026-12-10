import { beforeAll, describe, expect, it, vi } from "vitest";
import { createClaim } from "../src/lib/review.js";

const fixture = vi.hoisted(() => ({ works: [] }));
vi.mock("../src/data/works.json", () => ({ default: fixture.works }));

function approvedClaim(value, visibilityRequirement = { type: "always" }, context = null) {
  const claim = createClaim(value, context);
  const factual = claim.review.factualVerification;
  factual.status = "verified";
  factual.evidence = [{ id: "synthetic-evidence", sourceType: "official" }];
  factual.reviewedValue = structuredClone(value);
  factual.reviewedEvidence = structuredClone(factual.evidence);
  factual.reviewedAt = "2026-12-10";
  factual.uncertainty = null;
  factual.reviewedUncertainty = null;

  const spoiler = claim.review.spoilerReview;
  spoiler.status = "approved";
  spoiler.visibilityRequirement = structuredClone(visibilityRequirement);
  spoiler.reviewedAt = "2026-12-10";
  spoiler.reviewedValue = structuredClone(value);
  spoiler.reviewedContext = structuredClone(context);
  spoiler.reviewedVisibilityRequirement = structuredClone(visibilityRequirement);
  return claim;
}

function edge(targetId, type, review = true) {
  const value = { targetId, type };
  return {
    targetId,
    type,
    ...(review ? approvedClaim(value, { type: "after_completion", workId: "synthetic-owner" }, { surface: "synthetic-relationship" }) : {}),
  };
}

let catalog;

beforeAll(async () => {
  const targetDescription = approvedClaim(
    "SYNTHETIC_TARGET_METADATA_SENTINEL",
    { type: "after_completion", workId: "synthetic-target" },
    { surface: "synthetic-detail" },
  );
  fixture.works = [
    {
      id: "synthetic-owner",
      title: "Synthetic owner title",
      relationships: [
        edge("synthetic-prerequisite-a", "required_prerequisite"),
        edge("synthetic-prerequisite-b", "required_prerequisite", false),
        edge("synthetic-recommendation", "recommended_context"),
        edge("synthetic-related", "related_work"),
        edge("synthetic-derived", "derived_from"),
        edge("synthetic-unknown", "future_unclassified_type"),
      ],
    },
    { id: "synthetic-prerequisite-a", title: "Synthetic prerequisite A" },
    { id: "synthetic-prerequisite-b", title: "Synthetic prerequisite B" },
    { id: "synthetic-recommendation", title: "Synthetic recommendation" },
    { id: "synthetic-related", title: "Synthetic related work" },
    { id: "synthetic-derived", title: "Synthetic derived work" },
    {
      id: "synthetic-target",
      title: "Synthetic target title",
      description: targetDescription,
    },
    { id: "synthetic-unknown", title: "Synthetic unknown target" },
  ];
  catalog = await import("../src/lib/catalog.js");
});

describe("issue 67 relationship disclosure and readiness separation", () => {
  it("uses only required-prerequisite edges for readiness, regardless of optional edge types", () => {
    const owner = fixture.works[0];
    expect(catalog.getRequiredPrerequisiteIds(owner)).toEqual([
      "synthetic-prerequisite-a",
      "synthetic-prerequisite-b",
    ]);

    expect(catalog.getStatus(owner, [])).toBe("locked");
    expect(catalog.getStatus(owner, ["synthetic-recommendation"])).toBe("locked");
    expect(catalog.getStatus(owner, ["synthetic-related", "synthetic-derived"])).toBe("locked");
    expect(catalog.getStatus(owner, [
      "synthetic-prerequisite-a",
      "synthetic-prerequisite-b",
    ])).toBe("unlocked");
  });

  it("keeps relationship disclosure independently gated by each edge review", () => {
    const owner = fixture.works[0];
    const visible = catalog.getVisibleWorkRelationships(owner, ["synthetic-owner"]);
    expect(visible).toEqual([
      { targetId: "synthetic-prerequisite-a", type: "required_prerequisite" },
      { targetId: "synthetic-recommendation", type: "recommended_context" },
      { targetId: "synthetic-related", type: "related_work" },
      { targetId: "synthetic-derived", type: "derived_from" },
    ]);
    expect(visible.some(({ targetId }) => targetId === "synthetic-prerequisite-b")).toBe(false);
    expect(visible.some(({ targetId }) => targetId === "synthetic-unknown")).toBe(false);
  });

  it("does not let a visible relationship authorize target-work metadata", () => {
    const owner = fixture.works[0];
    const visibleRecommendation = catalog.getWorkRelationships(owner, "recommended_context", ["synthetic-owner"]);
    expect(visibleRecommendation).toEqual([
      { targetId: "synthetic-recommendation", type: "recommended_context" },
    ]);

    expect(catalog.getWorkMetadataValue(
      "synthetic-target",
      "description",
      [],
    )).toBeUndefined();
    expect(catalog.getWorkMetadataValue(
      "synthetic-target",
      "description",
      ["synthetic-target"],
    )).toBe("SYNTHETIC_TARGET_METADATA_SENTINEL");
  });

  it("does not broaden the prerequisite title/card-link exception to synthetic edges", () => {
    const owner = fixture.works[0];
    expect(catalog.getVisibleWorkPrerequisites(owner, [
      "synthetic-owner",
      "synthetic-prerequisite-a",
      "synthetic-prerequisite-b",
    ])).toEqual([]);
    // The edge claim is approved, but its target title has no grandfathered
    // baseline fingerprint or separate title claim authorization.
    expect(catalog.getWorkMetadataValue(
      "synthetic-prerequisite-a",
      "title",
    )).toBeUndefined();
  });

  it("keeps all relationship projections empty for malformed completion input", () => {
    const owner = fixture.works[0];
    expect(catalog.getVisibleWorkRelationships(owner, "synthetic-owner")).toEqual([]);
    expect(catalog.getVisibleWorkRelationships(owner, ["synthetic-owner", "unknown-work"])).toEqual([]);
  });
});
