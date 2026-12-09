const FACTUAL_STATUSES = new Set([
  "draft",
  "needs_verification",
  "verified",
  "disputed",
]);
const SPOILER_STATUSES = new Set([
  "not_reviewed",
  "needs_review",
  "approved",
  "rejected",
]);
export const VISIBILITY_REQUIREMENTS = new Set([
  "always",
  "after_required_prerequisites",
  "after_completion",
  "after_all_works_completed",
]);

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function canonicalize(value) {
  if (Array.isArray(value)) return value.map(canonicalize);
  if (isRecord(value)) {
    return Object.fromEntries(
      Object.keys(value).sort().map((key) => [key, canonicalize(value[key])]),
    );
  }
  return value;
}

export function sameReviewedContent(left, right) {
  return JSON.stringify(canonicalize(left)) === JSON.stringify(canonicalize(right));
}

export function createDefaultReview() {
  return {
    factualVerification: {
      status: "draft",
      evidence: [],
      reviewedValue: null,
    },
    spoilerReview: {
      status: "not_reviewed",
      visibilityRequirement: null,
      reviewedValue: null,
    },
  };
}

export function validateReviewEnvelope(claim) {
  if (!isRecord(claim) || !Object.hasOwn(claim, "value") || !isRecord(claim.review)) {
    return false;
  }
  const { factualVerification, spoilerReview } = claim.review;
  if (!isRecord(factualVerification) || !FACTUAL_STATUSES.has(factualVerification.status)) {
    return false;
  }
  if (!Array.isArray(factualVerification.evidence)) return false;
  if (factualVerification.evidence.some((item) => (
    !isRecord(item)
    || typeof item.id !== "string" || !item.id.trim()
    || typeof item.sourceType !== "string" || !item.sourceType.trim()
  ))) return false;
  if (!isRecord(spoilerReview) || !SPOILER_STATUSES.has(spoilerReview.status)) return false;

  if (factualVerification.status === "verified") {
    if (factualVerification.evidence.length === 0) return false;
    if (!sameReviewedContent(factualVerification.reviewedValue, claim.value)) return false;
  }
  if (spoilerReview.status === "approved") {
    if (!isRecord(spoilerReview.visibilityRequirement)
      || !VISIBILITY_REQUIREMENTS.has(spoilerReview.visibilityRequirement.type)
      || !sameReviewedContent(spoilerReview.reviewedValue, claim.value)) return false;
  }
  return true;
}

export function isClaimEligible(claim) {
  if (!validateReviewEnvelope(claim)) return false;
  const { factualVerification, spoilerReview } = claim.review;
  return factualVerification.status === "verified"
    && spoilerReview.status === "approved";
}

export function invalidateReview(claim, change = "content") {
  if (!isRecord(claim) || !isRecord(claim.review)) {
    return { ...claim, review: createDefaultReview() };
  }
  const review = {
    factualVerification: { ...claim.review.factualVerification },
    spoilerReview: { ...claim.review.spoilerReview },
  };

  if (change === "content" || change === "unknown") {
    review.factualVerification = {
      ...review.factualVerification,
      status: "draft",
      reviewedValue: null,
    };
    review.spoilerReview = {
      ...review.spoilerReview,
      status: "not_reviewed",
      visibilityRequirement: null,
      reviewedValue: null,
    };
  } else if (change === "evidence") {
    review.factualVerification = {
      ...review.factualVerification,
      status: "needs_verification",
      reviewedValue: null,
    };
  } else if (change === "visibility" || change === "context") {
    review.spoilerReview = {
      ...review.spoilerReview,
      status: "needs_review",
      visibilityRequirement: null,
      reviewedValue: null,
    };
  } else {
    return invalidateReview(claim, "unknown");
  }

  return { ...claim, review };
}

export function getReviewedClaimValue(claim, context) {
  if (!isClaimEligible(claim)) return undefined;
  const { isMetadataVisible } = context;
  return typeof isMetadataVisible === "function"
    && isMetadataVisible(claim.value, claim.review.spoilerReview.visibilityRequirement)
    ? claim.value
    : undefined;
}
