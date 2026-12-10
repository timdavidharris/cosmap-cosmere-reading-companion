import { beforeAll, describe, expect, it, vi } from "vitest";
import { createClaim } from "../src/lib/review.js";

const fixture = vi.hoisted(() => ({ works: [] }));
vi.mock("../src/data/works.json", () => ({ default: fixture.works }));

function approvedEdge(targetId, type) {
  const value = { targetId, type };
  const claim = createClaim(value, { surface: "synthetic-relationship" });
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
  spoiler.visibilityRequirement = { type: "after_completion", workId: "synthetic-owner" };
  spoiler.reviewedAt = "2026-12-10";
  spoiler.reviewedValue = structuredClone(value);
  spoiler.reviewedContext = structuredClone({ surface: "synthetic-relationship" });
  spoiler.reviewedVisibilityRequirement = structuredClone(spoiler.visibilityRequirement);
  return { ...value, context: claim.context, review: claim.review };
}

let catalog;

beforeAll(async () => {
  fixture.works = [
    {
      id: "synthetic-owner",
      relationships: [
        { targetId: "synthetic-prerequisite", type: "required_prerequisite" },
        approvedEdge("synthetic-chronology", "chronology"),
        approvedEdge("synthetic-series", "series"),
        approvedEdge("synthetic-publication", "publication_containment"),
        approvedEdge("synthetic-unknown", "future_unclassified_type"),
      ],
    },
    { id: "synthetic-prerequisite" },
    { id: "synthetic-chronology" },
    { id: "synthetic-series" },
    { id: "synthetic-publication" },
    { id: "synthetic-unknown" },
  ];
  catalog = await import("../src/lib/catalog.js");
});

describe("issue 67 matrix relationship classes not enabled by the current runtime", () => {
  it.each([
    ["chronology", "synthetic-chronology"],
    ["series", "synthetic-series"],
    ["publication_containment", "synthetic-publication"],
    ["unknown", "synthetic-unknown"],
  ])("fails closed for an approved %s edge until that relationship class is explicitly supported", (type, targetId) => {
    const owner = fixture.works[0];
    const visible = catalog.getVisibleWorkRelationships(owner, ["synthetic-owner"]);
    expect(visible).toEqual([]);
    expect(visible.some((edge) => edge.targetId === targetId || edge.type === type)).toBe(false);
  });

  it("does not let matrix-listed non-prerequisite classes alter readiness", () => {
    const owner = fixture.works[0];
    const optionalCompletions = [
      "synthetic-chronology",
      "synthetic-series",
      "synthetic-publication",
      "synthetic-unknown",
    ];

    expect(catalog.getRequiredPrerequisiteIds(owner)).toEqual(["synthetic-prerequisite"]);
    expect(catalog.getStatus(owner, [])).toBe("locked");
    expect(catalog.getStatus(owner, optionalCompletions)).toBe("locked");
    expect(catalog.getStatus(owner, ["synthetic-prerequisite"])).toBe("unlocked");
  });
});
