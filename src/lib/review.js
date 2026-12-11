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
const EVIDENCE_TYPES = new Set(["official", "corroborated_secondary", "editorial_guidance"]);

export const VISIBILITY_REQUIREMENTS = new Set([
  "always",
  "after_required_prerequisites",
  "after_completion",
  "after_all_works_completed",
]);

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function validReviewDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year
    && date.getUTCMonth() === month - 1
    && date.getUTCDate() === day;
}

function hasOnlyKeys(value, allowedKeys) {
  return isRecord(value) && Object.keys(value).every((key) => allowedKeys.has(key));
}

function validVisibilityRequirement(requirement) {
  if (!isRecord(requirement) || !VISIBILITY_REQUIREMENTS.has(requirement.type)) return false;
  if (requirement.type === "always" || requirement.type === "after_required_prerequisites") {
    return hasOnlyKeys(requirement, new Set(["type"]));
  }
  if (requirement.type === "after_completion") {
    return hasOnlyKeys(requirement, new Set(["type", "workId"]))
      && typeof requirement.workId === "string" && requirement.workId.trim().length > 0;
  }
  return hasOnlyKeys(requirement, new Set(["type", "requiredWorkIds"]))
    && Array.isArray(requirement.requiredWorkIds)
    && requirement.requiredWorkIds.length > 0
    && requirement.requiredWorkIds.every((id) => typeof id === "string" && id.trim().length > 0)
    && new Set(requirement.requiredWorkIds).size === requirement.requiredWorkIds.length;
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
      reviewedEvidence: null,
      reviewedAt: null,
      uncertainty: null,
      reviewedUncertainty: null,
    },
    spoilerReview: {
      status: "not_reviewed",
      visibilityRequirement: null,
      reviewedAt: null,
      reviewedValue: null,
      reviewedContext: null,
      reviewedVisibilityRequirement: null,
    },
  };
}

export function createClaim(value, context = null) {
  return { value, context, review: createDefaultReview() };
}

function reviewedValueForClaim(value) {
  // For a containing list of independently reviewed entries, snapshot the
  // entry values rather than nested review bookkeeping. Entry review changes
  // must not invalidate sibling/list approval; entry content changes still do.
  if (Array.isArray(value) && value.every(isClaimEnvelope)) {
    return value.map((entry) => entry.value);
  }
  return value;
}

export function validateReviewEnvelope(claim) {
  if (!hasOnlyKeys(claim, new Set(["value", "context", "review"]))
    || !Object.hasOwn(claim, "value") || claim.value === undefined
    || !Object.hasOwn(claim, "context")
    || (claim.context !== null && !isRecord(claim.context))
    || !hasOnlyKeys(claim.review, new Set(["factualVerification", "spoilerReview"]))) {
    return false;
  }

  const { factualVerification, spoilerReview } = claim.review;
  const factualKeys = new Set([
    "status", "evidence", "reviewedValue", "reviewedEvidence",
    "reviewedAt", "uncertainty", "reviewedUncertainty",
  ]);
  const spoilerKeys = new Set([
    "status", "visibilityRequirement", "reviewedAt", "reviewedValue",
    "reviewedContext", "reviewedVisibilityRequirement",
  ]);
  if (!hasOnlyKeys(factualVerification, factualKeys)
    || !FACTUAL_STATUSES.has(factualVerification.status)
    || !hasOnlyKeys(spoilerReview, spoilerKeys)
    || !SPOILER_STATUSES.has(spoilerReview.status)) return false;

  if (!Array.isArray(factualVerification.evidence)) return false;
  if (factualVerification.evidence.some((item) => (
    !hasOnlyKeys(item, new Set(["id", "sourceType"]))
    || typeof item.id !== "string" || !item.id.trim()
    || !EVIDENCE_TYPES.has(item.sourceType)
  ))) return false;
  if (new Set(factualVerification.evidence.map((item) => item.id)).size !== factualVerification.evidence.length) return false;
  if (factualVerification.uncertainty !== null
    && (typeof factualVerification.uncertainty !== "string" || !factualVerification.uncertainty.trim())) return false;

  if (factualVerification.status === "verified") {
    if (factualVerification.evidence.length === 0
      || !sameReviewedContent(factualVerification.reviewedValue, reviewedValueForClaim(claim.value))
      || !sameReviewedContent(factualVerification.reviewedEvidence, factualVerification.evidence)
      || !validReviewDate(factualVerification.reviewedAt)
      || !sameReviewedContent(factualVerification.reviewedUncertainty, factualVerification.uncertainty)) return false;
  } else if (factualVerification.reviewedValue !== null
    || factualVerification.reviewedEvidence !== null
    || factualVerification.reviewedAt !== null
    || factualVerification.reviewedUncertainty !== null) {
    return false;
  }

  const requirement = spoilerReview.visibilityRequirement;
  if (requirement !== null && !validVisibilityRequirement(requirement)) return false;
  if (spoilerReview.status === "approved") {
    if (!validVisibilityRequirement(requirement)
      || !sameReviewedContent(spoilerReview.reviewedValue, reviewedValueForClaim(claim.value))
      || !sameReviewedContent(spoilerReview.reviewedContext, claim.context)
      || !sameReviewedContent(spoilerReview.reviewedVisibilityRequirement, requirement)
      || !validReviewDate(spoilerReview.reviewedAt)) return false;
  } else if (spoilerReview.reviewedAt !== null
    || spoilerReview.reviewedValue !== null
    || spoilerReview.reviewedContext !== null
    || spoilerReview.reviewedVisibilityRequirement !== null) {
    return false;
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
      reviewedEvidence: null,
      reviewedAt: null,
      uncertainty: null,
      reviewedUncertainty: null,
    };
    review.spoilerReview = {
      ...review.spoilerReview,
      status: "not_reviewed",
      visibilityRequirement: null,
      reviewedAt: null,
      reviewedValue: null,
      reviewedContext: null,
      reviewedVisibilityRequirement: null,
    };
  } else if (change === "evidence") {
    review.factualVerification = {
      ...review.factualVerification,
      status: "needs_verification",
      reviewedValue: null,
      reviewedEvidence: null,
      reviewedAt: null,
      reviewedUncertainty: null,
    };
  } else if (change === "visibility" || change === "context") {
    review.spoilerReview = {
      ...review.spoilerReview,
      status: "needs_review",
      visibilityRequirement: null,
      reviewedAt: null,
      reviewedValue: null,
      reviewedContext: null,
      reviewedVisibilityRequirement: null,
    };
  } else {
    return invalidateReview(claim, "unknown");
  }

  return { ...claim, review };
}


const SAFE_RAW_WORK_FIELDS = new Set([
  "id",
  "title",
  "legacyWorld",
  "worlds",
  "world",
  "workType",
  "relationships",
  "prereqs",
]);

function isClaimEnvelope(value) {
  return value !== null && typeof value === "object"
    && Object.hasOwn(value, "value")
    && Object.hasOwn(value, "context")
    && value.review !== null && typeof value.review === "object";
}

/**
 * Add default, ineligible review envelopes at the runtime boundary without
 * rewriting legacy source data. Content migration can later persist this shape.
 */
export function normalizeWorkReviewContracts(work) {
  if (!isRecord(work)) return work;
  const normalized = { ...work };
  for (const [field, value] of Object.entries(work)) {
    if (SAFE_RAW_WORK_FIELDS.has(field)) continue;
    if (field === "measurements") {
      if (isRecord(value)) {
        normalized[field] = { ...value };
        for (const type of ["pages", "audio"]) {
          if (Array.isArray(normalized[field][type])) {
            normalized[field][type] = normalized[field][type].map((item) => (
              isClaimEnvelope(item) ? item : createClaim(item)
            ));
          }
        }
      }
    } else if (!isClaimEnvelope(value)) {
      normalized[field] = createClaim(value);
    }
  }
  // Character entries are independently reviewed claims nested inside the
  // containing list claim. Raw entries receive default-deny envelopes.
  const characterList = normalized.keyCharacters;
  if (isClaimEnvelope(characterList) && Array.isArray(characterList.value)) {
    normalized.keyCharacters = {
      ...characterList,
      value: characterList.value.map((entry) => (
        isClaimEnvelope(entry) ? entry : createClaim(entry)
      )),
    };
  }
  normalized.relationships = Array.isArray(work.relationships)
    ? work.relationships.map((edge) => ({
      ...edge,
      context: edge.context ?? null,
      review: edge.review ?? createDefaultReview(),
    }))
    : work.relationships;
  return normalized;
}

/** Normalize collection membership into independently reviewed edge claims. */
export function normalizeCollectionReviewContracts(collection) {
  if (!isRecord(collection)) return collection;
  const normalized = { ...collection };
  for (const [field, value] of Object.entries(collection)) {
    if (field === "id" || field === "title" || field === "workIds") continue;
    if (!isClaimEnvelope(value)) normalized[field] = createClaim(value);
  }
  if (Array.isArray(collection.workIds)) {
    normalized.workIds = collection.workIds.map((entry) => {
      if (isClaimEnvelope(entry)) return entry;
      const value = isRecord(entry) ? entry.value ?? entry.targetId : entry;
      return createClaim(value, isRecord(entry) ? entry.context ?? null : null);
    });
  }
  return normalized;
}


/** Normalize publication claims into the shared default-deny review contract. */
export function normalizePublicationReviewContracts(publication) {
  if (!isRecord(publication)) return publication;
  const normalized = { ...publication };
  for (const field of ["title", "kind", "formats", "accessMedia"]) {
    if (Object.hasOwn(publication, field) && !isClaimEnvelope(publication[field])) {
      normalized[field] = createClaim(publication[field]);
    }
  }
  if (Array.isArray(publication.workIds)) {
    normalized.workIds = publication.workIds.map((entry) => {
      if (isClaimEnvelope(entry)) return entry;
      const value = isRecord(entry) ? entry.value ?? entry.workId : entry;
      return createClaim(value, isRecord(entry) ? entry.context ?? null : null);
    });
  }
  if (Array.isArray(publication.measurements)) {
    normalized.measurements = publication.measurements.map((entry) => (
      isClaimEnvelope(entry) ? entry : createClaim(entry)
    ));
  }
  return normalized;
}
