import { describe, expect, it } from "vitest";
import { validateWorksCatalog } from "../src/lib/catalogValidation.js";
import { createClaim } from "../src/lib/review.js";

const SENTINEL = "SYNTHETIC_CHARACTER_VALIDATION_SENTINEL";

function snapshotValue(value) {
  return Array.isArray(value) && value.every((entry) => (
    entry !== null && typeof entry === "object"
    && Object.hasOwn(entry, "value") && Object.hasOwn(entry, "review")
  )) ? value.map((entry) => entry.value) : value;
}

function approvedClaim(value, visibilityRequirement) {
  const claim = createClaim(value, { surface: "synthetic-validation" });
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

const work = (id, overrides = {}) => ({
  id,
  title: "Synthetic work",
  relationships: [],
  ...overrides,
});

describe("issue 65 character-entry review contract validation", () => {
  it("accepts separately enveloped entries with independent visibility requirements", () => {
    const entry = approvedClaim(SENTINEL, {
      type: "after_completion",
      workId: "work-b",
    });
    const list = approvedClaim([entry], {
      type: "after_completion",
      workId: "work-a",
    });
    expect(validateWorksCatalog([
      work("work-a", { keyCharacters: list }),
      work("work-b"),
    ], [], { requireReviewContracts: true })).toEqual([]);
  });

  it("rejects a raw nested entry even when the containing list has a review envelope", () => {
    const list = approvedClaim([SENTINEL], {
      type: "after_completion",
      workId: "work-a",
    });
    const findings = validateWorksCatalog([
      work("work-a", { keyCharacters: list }),
    ], [], { requireReviewContracts: true });
    expect(findings).toContainEqual({
      code: "missing-review-envelope",
      recordId: "work-a",
      path: "keyCharacters.value[0].review",
    });
  });

  it("validates each entry's referenced completion work and rejects unknown references", () => {
    const entry = approvedClaim(SENTINEL, {
      type: "after_completion",
      workId: "unknown-work",
    });
    const list = approvedClaim([entry], {
      type: "after_completion",
      workId: "work-a",
    });
    expect(validateWorksCatalog([
      work("work-a", { keyCharacters: list }),
    ], [], { requireReviewContracts: true })).toContainEqual({
      code: "missing-visibility-work-reference",
      recordId: "work-a",
      path: "keyCharacters.value[0].review",
    });
  });

  it("rejects malformed entry review state without echoing entry values", () => {
    const entry = createClaim(SENTINEL);
    entry.review.spoilerReview.status = "approved";
    const list = approvedClaim([entry], {
      type: "after_completion",
      workId: "work-a",
    });
    const findings = validateWorksCatalog([
      work("work-a", { keyCharacters: list }),
    ], [], { requireReviewContracts: true });
    expect(findings).toContainEqual({
      code: "invalid-review-envelope",
      recordId: "work-a",
      path: "keyCharacters.value[0].review",
    });
    expect(JSON.stringify(findings)).not.toContain(SENTINEL);
  });
});
