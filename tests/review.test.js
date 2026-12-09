import { describe, expect, it } from "vitest";
import {
  createClaim,
  createDefaultReview,
  invalidateReview,
  normalizeWorkReviewContracts,
  isClaimEligible,
  sameReviewedContent,
  validateReviewEnvelope,
} from "../src/lib/review.js";
import { isMetadataVisible } from "../src/lib/visibility.js";

const value = { text: "SYNTHETIC_CLAIM", rank: 2 };
const approvedClaim = () => ({
  value,
  context: null,
  review: {
    factualVerification: {
      status: "verified",
      evidence: [{ id: "synthetic-evidence-1", sourceType: "official" }],
      reviewedEvidence: [{ id: "synthetic-evidence-1", sourceType: "official" }],
      reviewedValue: structuredClone(value),
      reviewedAt: "2026-12-09",
      uncertainty: null,
      reviewedUncertainty: null,
    },
    spoilerReview: {
      status: "approved",
      visibilityRequirement: { type: "after_completion", workId: "synthetic-work" },
      reviewedAt: "2026-12-09",
      reviewedValue: structuredClone(value),
      reviewedContext: null,
      reviewedVisibilityRequirement: { type: "after_completion", workId: "synthetic-work" },
    },
  },
});

describe("claim review envelope", () => {
  it("defaults new claims and normalized legacy entries to independent unapproved states", () => {
    const review = createDefaultReview();
    expect(review.factualVerification.status).toBe("draft");
    expect(review.spoilerReview.status).toBe("not_reviewed");
    expect(isClaimEligible({ value, context: null, review })).toBe(false);
    const normalized = normalizeWorkReviewContracts({
      id: "synthetic-work",
      title: "Synthetic title",
      series: "Synthetic unreviewed value",
      relationships: [{ targetId: "synthetic-target", type: "related_work" }],
    });
    expect(normalized.series.review.factualVerification.status).toBe("draft");
    expect(normalized.series.review.spoilerReview.status).toBe("not_reviewed");
    expect(normalized.relationships[0].review.factualVerification.status).toBe("draft");
    expect(isClaimEligible(createClaim("Synthetic new value"))).toBe(false);
  });

  it("requires valid independent factual and spoiler approvals", () => {
    const claim = approvedClaim();
    expect(validateReviewEnvelope(claim)).toBe(true);
    expect(isClaimEligible(claim)).toBe(true);
    claim.review.factualVerification.status = "disputed";
    expect(isClaimEligible(claim)).toBe(false);
    claim.review.factualVerification.status = "verified";
    claim.review.spoilerReview.status = "rejected";
    expect(isClaimEligible(claim)).toBe(false);
  });

  it("rejects stale snapshots, missing evidence, and unknown states", () => {
    const claim = approvedClaim();
    claim.value.text = "SYNTHETIC_CHANGED_CLAIM";
    expect(validateReviewEnvelope(claim)).toBe(false);
    const missingEvidence = approvedClaim();
    missingEvidence.review.factualVerification.evidence = [];
    expect(validateReviewEnvelope(missingEvidence)).toBe(false);
    const changedEvidence = approvedClaim();
    changedEvidence.review.factualVerification.evidence.push({ id: "synthetic-evidence-2", sourceType: "official" });
    expect(validateReviewEnvelope(changedEvidence)).toBe(false);
    const changedContext = approvedClaim();
    changedContext.context = { surface: "synthetic-card" };
    expect(validateReviewEnvelope(changedContext)).toBe(false);
    const changedVisibility = approvedClaim();
    changedVisibility.review.spoilerReview.visibilityRequirement.type = "always";
    expect(validateReviewEnvelope(changedVisibility)).toBe(false);
    const unknown = approvedClaim();
    unknown.review.spoilerReview.status = "safe";
    expect(validateReviewEnvelope(unknown)).toBe(false);
    const missingSpoilerDate = approvedClaim();
    delete missingSpoilerDate.review.spoilerReview.reviewedAt;
    expect(validateReviewEnvelope(missingSpoilerDate)).toBe(false);
    const invalidSpoilerDate = approvedClaim();
    invalidSpoilerDate.review.spoilerReview.reviewedAt = "2026-02-30";
    expect(validateReviewEnvelope(invalidSpoilerDate)).toBe(false);
  });

  it("rejects unknown envelope fields, malformed contexts, and stale non-approved snapshots", () => {
    const extraEnvelope = { ...approvedClaim(), unexpected: "SYNTHETIC" };
    expect(validateReviewEnvelope(extraEnvelope)).toBe(false);

    const extraReviewField = approvedClaim();
    extraReviewField.review.unexpected = {};
    expect(validateReviewEnvelope(extraReviewField)).toBe(false);

    const malformedContext = approvedClaim();
    malformedContext.context = "not-an-object";
    expect(validateReviewEnvelope(malformedContext)).toBe(false);

    const extraEvidenceField = approvedClaim();
    extraEvidenceField.review.factualVerification.evidence[0].locator = "SYNTHETIC";
    expect(validateReviewEnvelope(extraEvidenceField)).toBe(false);

    const staleDraft = createClaim("SYNTHETIC");
    staleDraft.review.factualVerification.reviewedValue = "SYNTHETIC";
    expect(validateReviewEnvelope(staleDraft)).toBe(false);

    const stalePendingSpoiler = createClaim("SYNTHETIC");
    stalePendingSpoiler.review.spoilerReview.reviewedAt = "2026-12-09";
    expect(validateReviewEnvelope(stalePendingSpoiler)).toBe(false);
  });

  it("validates exact visibility requirement shapes and unique completion references", () => {
    const extraRequirementField = createClaim("SYNTHETIC");
    extraRequirementField.review.spoilerReview.visibilityRequirement = {
      type: "after_completion",
      workId: "synthetic-work",
      allowEarly: true,
    };
    expect(validateReviewEnvelope(extraRequirementField)).toBe(false);

    const duplicateRequiredIds = createClaim("SYNTHETIC");
    duplicateRequiredIds.review.spoilerReview.visibilityRequirement = {
      type: "after_all_works_completed",
      requiredWorkIds: ["synthetic-work", "synthetic-work"],
    };
    expect(validateReviewEnvelope(duplicateRequiredIds)).toBe(false);
  });

  it("invalidates only the review dimension affected by a scoped change", () => {
    const evidenceChanged = invalidateReview(approvedClaim(), "evidence");
    expect(evidenceChanged.review.factualVerification.status).toBe("needs_verification");
    expect(evidenceChanged.review.spoilerReview.status).toBe("approved");

    const contextChanged = invalidateReview(approvedClaim(), "context");
    expect(contextChanged.review.factualVerification.status).toBe("verified");
    expect(contextChanged.review.spoilerReview.status).toBe("needs_review");
    expect(contextChanged.review.spoilerReview.reviewedAt).toBeNull();

    const contentChanged = invalidateReview(approvedClaim(), "content");
    expect(contentChanged.review.factualVerification.status).toBe("draft");
    expect(contentChanged.review.spoilerReview.status).toBe("not_reviewed");
  });

  it("compares reviewed values without depending on object key order", () => {
    expect(sameReviewedContent({ a: 1, b: 2 }, { b: 2, a: 1 })).toBe(true);
  });

  it("requires non-empty explicit completion lists and ignores bypass-like inputs", () => {
    expect(isMetadataVisible({
      value: "SYNTHETIC",
      visibility: { type: "after_all_works_completed", requiredWorkIds: [] },
    }, { completedWorkIds: ["synthetic-work"], spoilerOptIn: true })).toBe(false);
    expect(isMetadataVisible({
      value: "SYNTHETIC",
      visibility: { type: "after_all_works_completed", requiredWorkIds: ["synthetic-work"] },
    }, { completedWorkIds: ["synthetic-work"], knownWorkIds: ["synthetic-work"], spoilerOptIn: true })).toBe(true);
    expect(isMetadataVisible({
      value: "SYNTHETIC",
      visibility: { type: "after_all_works_completed", requiredWorkIds: ["synthetic-work"] },
    }, { completedWorkIds: ["synthetic-work", 42], spoilerOptIn: true })).toBe(false);
    expect(isMetadataVisible({
      value: "SYNTHETIC",
      visibility: { type: "after_prerequisites_or_completion", workId: "synthetic-work" },
    }, { completedWorkIds: ["synthetic-work"], spoilerOptIn: true })).toBe(false);
  });
});
