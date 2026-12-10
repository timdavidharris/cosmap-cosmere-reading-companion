import { describe, expect, it } from "vitest";
import { getWorkMetadataValue, WORKS } from "../src/lib/catalog.js";
import { isClaimEligible, createClaim, normalizeWorkReviewContracts } from "../src/lib/review.js";

const SENTINEL = "SYNTHETIC_CHARACTER_ENTRY_SENTINEL";
const [LIST_GATE, ENTRY_GATE] = WORKS.slice(0, 2).map(({ id }) => id);

function snapshotValue(value) {
  return Array.isArray(value) && value.every((entry) => (
    entry !== null && typeof entry === "object"
    && Object.hasOwn(entry, "value") && Object.hasOwn(entry, "review")
  )) ? value.map((entry) => entry.value) : value;
}

function approvedClaim(value, visibilityRequirement) {
  const claim = createClaim(value, { surface: "synthetic-character-entry-test" });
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

function syntheticWork(keyCharacters) {
  return { id: "synthetic-owner", keyCharacters, relationships: [] };
}

describe("issue 65 independent character-entry visibility", () => {
  it("normalizes raw character entries into default-deny individual claims", () => {
    const normalized = normalizeWorkReviewContracts({
      id: "synthetic-owner",
      title: "Synthetic title",
      keyCharacters: [SENTINEL],
    });

    expect(isClaimEligible(normalized.keyCharacters)).toBe(false);
    expect(normalized.keyCharacters.value).toHaveLength(1);
    expect(isClaimEligible(normalized.keyCharacters.value[0])).toBe(false);
    expect(normalized.keyCharacters.value[0].value).toBe(SENTINEL);
    expect(getWorkMetadataValue(normalized, "keyCharacters", [LIST_GATE, ENTRY_GATE]))
      .toBeUndefined();
  });

  it("preserves a current list approval while default-denying newly wrapped raw entries", () => {
    const approvedList = approvedClaim(
      [SENTINEL],
      { type: "after_completion", workId: LIST_GATE },
    );
    const normalized = normalizeWorkReviewContracts({
      id: "synthetic-owner",
      title: "Synthetic title",
      keyCharacters: approvedList,
    });

    expect(isClaimEligible(normalized.keyCharacters)).toBe(true);
    expect(isClaimEligible(normalized.keyCharacters.value[0])).toBe(false);
    expect(getWorkMetadataValue(
      normalized,
      "keyCharacters",
      [LIST_GATE, ENTRY_GATE],
    )).toEqual([]);
  });

  it("does not let an approved containing list authorize raw or unreviewed entries", () => {
    const list = approvedClaim(
      [SENTINEL],
      { type: "after_completion", workId: LIST_GATE },
    );
    expect(getWorkMetadataValue(
      syntheticWork(list),
      "keyCharacters",
      [LIST_GATE, ENTRY_GATE],
    )).toEqual([]);
  });

  it("requires both list and entry visibility requirements and revokes either independently", () => {
    const entry = approvedClaim(
      SENTINEL,
      { type: "after_completion", workId: ENTRY_GATE },
    );
    const list = approvedClaim(
      [entry],
      { type: "after_completion", workId: LIST_GATE },
    );
    const work = syntheticWork(list);

    expect(getWorkMetadataValue(work, "keyCharacters", [])).toBeUndefined();
    expect(getWorkMetadataValue(work, "keyCharacters", [LIST_GATE])).toEqual([]);
    expect(getWorkMetadataValue(work, "keyCharacters", [ENTRY_GATE])).toBeUndefined();
    expect(getWorkMetadataValue(work, "keyCharacters", [LIST_GATE, ENTRY_GATE]))
      .toEqual([SENTINEL]);

    // Removing either completion immediately revokes the dependent entry.
    expect(getWorkMetadataValue(work, "keyCharacters", [LIST_GATE])).toEqual([]);
    expect(getWorkMetadataValue(work, "keyCharacters", [ENTRY_GATE])).toBeUndefined();
  });

  it("keeps sibling entries independently eligible when one entry review changes", () => {
    const disputedEntry = approvedClaim(
      "SYNTHETIC_DISPUTED_ENTRY",
      { type: "after_completion", workId: ENTRY_GATE },
    );
    const approvedEntry = approvedClaim(
      "SYNTHETIC_APPROVED_SIBLING",
      { type: "after_completion", workId: ENTRY_GATE },
    );
    const list = approvedClaim(
      [disputedEntry, approvedEntry],
      { type: "after_completion", workId: LIST_GATE },
    );

    disputedEntry.review.factualVerification.status = "disputed";
    expect(isClaimEligible(list)).toBe(true);
    expect(getWorkMetadataValue(
      syntheticWork(list),
      "keyCharacters",
      [LIST_GATE, ENTRY_GATE],
    )).toEqual(["SYNTHETIC_APPROVED_SIBLING"]);
  });

  it("fails closed when an individual entry approval becomes stale or disputed", () => {
    const entry = approvedClaim(
      SENTINEL,
      { type: "after_completion", workId: ENTRY_GATE },
    );
    const list = approvedClaim(
      [entry],
      { type: "after_completion", workId: LIST_GATE },
    );
    const work = syntheticWork(list);

    entry.value = "SYNTHETIC_CHANGED_ENTRY_SENTINEL";
    expect(getWorkMetadataValue(work, "keyCharacters", [LIST_GATE, ENTRY_GATE])).toBeUndefined();

    const disputed = approvedClaim(
      SENTINEL,
      { type: "after_completion", workId: ENTRY_GATE },
    );
    disputed.review.factualVerification.status = "disputed";
    const disputedList = approvedClaim(
      [disputed],
      { type: "after_completion", workId: LIST_GATE },
    );
    expect(getWorkMetadataValue(
      syntheticWork(disputedList),
      "keyCharacters",
      [LIST_GATE, ENTRY_GATE],
    )).toEqual([]);
  });
});
