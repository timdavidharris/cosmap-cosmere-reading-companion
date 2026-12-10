import { describe, expect, it } from "vitest";
import {
  createClaim,
  isClaimEligible,
  invalidateReview,
  validateReviewEnvelope,
} from "../src/lib/review.js";
import { isMetadataVisible } from "../src/lib/visibility.js";

const KNOWN_WORKS = ["synthetic-owner", "synthetic-a", "synthetic-b", "synthetic-c"];
const SENTINEL = "SYNTHETIC_REVIEW_LIFECYCLE_SENTINEL";

function approvedClaim(visibilityRequirement = {
  type: "after_completion",
  workId: "synthetic-owner",
}) {
  const claim = createClaim(SENTINEL, { surface: "synthetic-test" });
  const factual = claim.review.factualVerification;
  factual.status = "verified";
  factual.evidence = [{ id: "synthetic-evidence", sourceType: "official" }];
  factual.reviewedValue = structuredClone(claim.value);
  factual.reviewedEvidence = structuredClone(factual.evidence);
  factual.reviewedAt = "2026-12-10";
  factual.uncertainty = null;
  factual.reviewedUncertainty = null;

  const spoiler = claim.review.spoilerReview;
  spoiler.status = "approved";
  spoiler.visibilityRequirement = structuredClone(visibilityRequirement);
  spoiler.reviewedAt = "2026-12-10";
  spoiler.reviewedValue = structuredClone(claim.value);
  spoiler.reviewedContext = structuredClone(claim.context);
  spoiler.reviewedVisibilityRequirement = structuredClone(visibilityRequirement);
  return claim;
}

function mayExpose(claim, completedWorkIds, requiredPrerequisiteIds = []) {
  if (!isClaimEligible(claim)) return false;
  return isMetadataVisible({
    value: claim.value,
    visibility: claim.review.spoilerReview.visibilityRequirement,
  }, {
    completedWorkIds,
    requiredPrerequisiteIds,
    knownWorkIds: KNOWN_WORKS,
  });
}

describe("issue 67 synthetic review lifecycle cross-product", () => {
  it("requires both independent approvals across every supported status combination", () => {
    const factualStatuses = ["draft", "needs_verification", "verified", "disputed"];
    const spoilerStatuses = ["not_reviewed", "needs_review", "approved", "rejected"];

    for (const factualStatus of factualStatuses) {
      for (const spoilerStatus of spoilerStatuses) {
        const claim = approvedClaim();
        claim.review.factualVerification.status = factualStatus;
        claim.review.spoilerReview.status = spoilerStatus;

        // Non-approved states must not retain approval snapshots.
        if (factualStatus !== "verified") {
          Object.assign(claim.review.factualVerification, {
            reviewedValue: null,
            reviewedEvidence: null,
            reviewedAt: null,
            reviewedUncertainty: null,
          });
        }
        if (spoilerStatus !== "approved") {
          Object.assign(claim.review.spoilerReview, {
            reviewedValue: null,
            reviewedContext: null,
            reviewedVisibilityRequirement: null,
            reviewedAt: null,
          });
        }

        expect(isClaimEligible(claim)).toBe(
          factualStatus === "verified" && spoilerStatus === "approved",
        );
        expect(mayExpose(claim, ["synthetic-owner"])).toBe(
          factualStatus === "verified" && spoilerStatus === "approved",
        );
      }
    }
  });

  it("denies missing, unknown, malformed, and stale review contracts", () => {
    const missing = approvedClaim();
    delete missing.review.spoilerReview;
    expect(validateReviewEnvelope(missing)).toBe(false);
    expect(isClaimEligible(missing)).toBe(false);

    const unknownFactual = approvedClaim();
    unknownFactual.review.factualVerification.status = "accepted";
    expect(isClaimEligible(unknownFactual)).toBe(false);

    const unknownSpoiler = approvedClaim();
    unknownSpoiler.review.spoilerReview.status = "safe";
    expect(isClaimEligible(unknownSpoiler)).toBe(false);

    const changedValue = approvedClaim();
    changedValue.value = "SYNTHETIC_CHANGED_VALUE";
    expect(isClaimEligible(changedValue)).toBe(false);
    expect(mayExpose(changedValue, ["synthetic-owner"])).toBe(false);

    const changedEvidence = approvedClaim();
    changedEvidence.review.factualVerification.evidence.push({
      id: "synthetic-new-evidence",
      sourceType: "official",
    });
    expect(isClaimEligible(changedEvidence)).toBe(false);

    const changedContext = approvedClaim();
    changedContext.context = { surface: "synthetic-other-surface" };
    expect(isClaimEligible(changedContext)).toBe(false);

    const changedVisibility = approvedClaim();
    changedVisibility.review.spoilerReview.visibilityRequirement = {
      type: "after_all_works_completed",
      requiredWorkIds: ["synthetic-a", "synthetic-b"],
    };
    expect(isClaimEligible(changedVisibility)).toBe(false);
  });

  it("applies invalidation to the intended review dimension and denies exposure", () => {
    const contentChanged = invalidateReview(approvedClaim(), "content");
    expect(contentChanged.review.factualVerification.status).toBe("draft");
    expect(contentChanged.review.spoilerReview.status).toBe("not_reviewed");
    expect(isClaimEligible(contentChanged)).toBe(false);

    const evidenceChanged = invalidateReview(approvedClaim(), "evidence");
    expect(evidenceChanged.review.factualVerification.status).toBe("needs_verification");
    expect(evidenceChanged.review.spoilerReview.status).toBe("approved");
    expect(isClaimEligible(evidenceChanged)).toBe(false);

    const contextChanged = invalidateReview(approvedClaim(), "context");
    expect(contextChanged.review.factualVerification.status).toBe("verified");
    expect(contextChanged.review.spoilerReview.status).toBe("needs_review");
    expect(isClaimEligible(contextChanged)).toBe(false);

    const visibilityChanged = invalidateReview(approvedClaim(), "visibility");
    expect(visibilityChanged.review.spoilerReview.status).toBe("needs_review");
    expect(isClaimEligible(visibilityChanged)).toBe(false);
  });

  it("requires every explicitly listed work and counts deliberate out-of-order completion", () => {
    const claim = approvedClaim({
      type: "after_all_works_completed",
      requiredWorkIds: ["synthetic-a", "synthetic-b"],
    });

    expect(mayExpose(claim, [])).toBe(false);
    expect(mayExpose(claim, ["synthetic-a"])).toBe(false);
    expect(mayExpose(claim, ["synthetic-b"])).toBe(false);
    expect(mayExpose(claim, ["synthetic-a", "synthetic-b"])).toBe(true);
    // Explicit completion counts even when the owner and unrelated prerequisites are absent.
    expect(mayExpose(claim, ["synthetic-a", "synthetic-b"])).toBe(true);
  });

  it("fails closed for malformed progress and invalid or incomplete visibility requirements", () => {
    const claim = approvedClaim();
    expect(mayExpose(claim, ["synthetic-owner", 42])).toBe(false);
    expect(mayExpose(claim, ["synthetic-owner", "unknown-work"])).toBe(false);
    expect(mayExpose(claim, "synthetic-owner")).toBe(false);

    const emptyAllOf = approvedClaim({
      type: "after_all_works_completed",
      requiredWorkIds: [],
    });
    expect(validateReviewEnvelope(emptyAllOf)).toBe(false);
    expect(mayExpose(emptyAllOf, ["synthetic-owner"])).toBe(false);

    const unknownRequiredWork = approvedClaim({
      type: "after_all_works_completed",
      requiredWorkIds: ["unknown-work"],
    });
    expect(validateReviewEnvelope(unknownRequiredWork)).toBe(true);
    expect(mayExpose(unknownRequiredWork, ["unknown-work"])).toBe(false);

    const unknownVisibility = approvedClaim({
      type: "after_prerequisites_or_completion",
      workId: "synthetic-owner",
    });
    expect(validateReviewEnvelope(unknownVisibility)).toBe(false);
    expect(mayExpose(unknownVisibility, ["synthetic-owner"])).toBe(false);
  });

  it("requires a non-empty validated prerequisite set for prerequisite visibility", () => {
    const claim = approvedClaim({ type: "after_required_prerequisites" });
    expect(mayExpose(claim, ["synthetic-a"], [])).toBe(false);
    expect(mayExpose(claim, ["synthetic-a"], ["synthetic-a", "synthetic-b"])).toBe(false);
    expect(mayExpose(claim, ["synthetic-a", "synthetic-b"], [
      "synthetic-a",
      "synthetic-b",
    ])).toBe(true);
  });
});
