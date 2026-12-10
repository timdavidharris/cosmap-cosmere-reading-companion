import { describe, expect, it } from "vitest";
import { getWorkMetadataValue, WORKS } from "../src/lib/catalog.js";
import { validateReviewContracts } from "../src/lib/catalogValidation.js";
import { createClaim } from "../src/lib/review.js";
import { includesOwningWorkCompletion } from "../src/lib/visibility.js";

const SENTINEL = "SYNTHETIC_CHARACTER_LIST_OWNER_SENTINEL";

function snapshotValue(value) {
  return Array.isArray(value) && value.every((entry) => (
    entry !== null && typeof entry === "object"
    && Object.hasOwn(entry, "value") && Object.hasOwn(entry, "review")
  )) ? value.map((entry) => entry.value) : value;
}

function approvedClaim(value, visibilityRequirement) {
  const claim = createClaim(value, { surface: "synthetic-character-list-owner-test" });
  const factual = claim.review.factualVerification;
  factual.status = "verified";
  factual.evidence = [{ id: "synthetic-evidence", sourceType: "official" }];
  factual.reviewedValue = structuredClone(snapshotValue(value));
  factual.reviewedEvidence = structuredClone(factual.evidence);
  factual.reviewedAt = "2026-12-10";
  factual.uncertainty = null;
  factual.reviewedUncertainty = null;

  const spoiler = claim.review.spoilerReview;
  spoiler.status = "approved";
  spoiler.visibilityRequirement = structuredClone(visibilityRequirement);
  spoiler.reviewedAt = "2026-12-10";
  spoiler.reviewedValue = structuredClone(snapshotValue(value));
  spoiler.reviewedContext = structuredClone(claim.context);
  spoiler.reviewedVisibilityRequirement = structuredClone(visibilityRequirement);
  return claim;
}

function syntheticWorks(listRequirement) {
  const entry = approvedClaim(SENTINEL, { type: "always" });
  return [
    {
      id: "synthetic-owner",
      title: "Synthetic owner",
      relationships: [],
      keyCharacters: approvedClaim([entry], listRequirement),
    },
    {
      id: "synthetic-other",
      title: "Synthetic other",
      relationships: [],
    },
  ];
}

describe("issue 65 containing character-list owner gate", () => {
  it("rejects an approved list whose completion gate names an unrelated work", () => {
    const findings = validateReviewContracts(syntheticWorks({
      type: "after_completion",
      workId: "synthetic-other",
    }));

    expect(findings).toContainEqual({
      code: "character-list-requires-owning-work-completion",
      recordId: "synthetic-owner",
      path: "keyCharacters.review.spoilerReview.visibilityRequirement",
    });
  });

  it("accepts owner completion and all-of requirements that include the owner", () => {
    expect(validateReviewContracts(syntheticWorks({
      type: "after_completion",
      workId: "synthetic-owner",
    }))).toEqual([]);

    expect(validateReviewContracts(syntheticWorks({
      type: "after_all_works_completed",
      requiredWorkIds: ["synthetic-owner", "synthetic-other"],
    }))).toEqual([]);
  });

  it("does not expose a list when only an unrelated completion gate is satisfied", () => {
    const [unrelatedGate] = WORKS.map(({ id }) => id);
    const work = {
      id: "synthetic-owner",
      relationships: [],
      keyCharacters: approvedClaim(
        [approvedClaim(SENTINEL, { type: "always" })],
        { type: "after_completion", workId: unrelatedGate },
      ),
    };

    expect(getWorkMetadataValue(work, "keyCharacters", [unrelatedGate])).toBeUndefined();
  });

  it("requires the owner in any all-of requirement and rejects weaker visibility types", () => {
    expect(includesOwningWorkCompletion(
      { type: "after_all_works_completed", requiredWorkIds: ["synthetic-other"] },
      "synthetic-owner",
    )).toBe(false);
    expect(includesOwningWorkCompletion(
      { type: "after_required_prerequisites" },
      "synthetic-owner",
    )).toBe(false);
    expect(includesOwningWorkCompletion(
      { type: "always" },
      "synthetic-owner",
    )).toBe(false);
  });
});
