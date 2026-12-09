import RAW_WORKS from "../data/works.json";
import { getVisibleMetadataValue, isMetadataVisible } from "./visibility.js";
import { createClaim, createDefaultReview, isClaimEligible } from "./review.js";

function requiredPrerequisiteIds(work) {
  if (Array.isArray(work?.relationships)) {
    return work.relationships
      .filter((relationship) => relationship?.type === "required_prerequisite")
      .map((relationship) => relationship.targetId);
  }
  // Accept the legacy shape only for compatibility validation and older callers.
  return Array.isArray(work?.prereqs) ? [...work.prereqs] : [];
}

const SAFE_RAW_WORK_FIELDS = new Set([
  "id",
  "title",
  "legacyWorld",
  "worlds",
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

function normalizeMeasurementItems(measurements) {
  if (!measurements || typeof measurements !== "object" || Array.isArray(measurements)) return measurements;
  const normalized = { ...measurements };
  for (const type of ["pages", "audio"]) {
    if (!Array.isArray(normalized[type])) continue;
    normalized[type] = normalized[type].map((item) => (
      isClaimEnvelope(item) ? item : createClaim(item)
    ));
  }
  return normalized;
}

/**
 * Add default, ineligible review envelopes at the runtime boundary without
 * rewriting the legacy source catalog. #66 can persist the normalized schema
 * after the content baseline is rebuilt.
 */
export function normalizeWorkReviewContracts(work) {
  if (!work || typeof work !== "object" || Array.isArray(work)) return work;
  const normalized = { ...work };
  for (const [field, value] of Object.entries(work)) {
    if (SAFE_RAW_WORK_FIELDS.has(field)) continue;
    if (field === "measurements") {
      normalized[field] = normalizeMeasurementItems(value);
    } else if (!isClaimEnvelope(value)) {
      normalized[field] = createClaim(value);
    }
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

// Preserve stable source records while exposing the legacy read-model aliases.
// Every policy-controlled field and edge receives a default-deny review envelope.
export const WORKS = RAW_WORKS.map((rawWork) => {
  const work = normalizeWorkReviewContracts(rawWork);
  return Object.freeze({
    ...work,
    world: rawWork.legacyWorld,
    prereqs: requiredPrerequisiteIds(rawWork),
  });
});

export const WORK_MAP = Object.freeze(
  Object.fromEntries(WORKS.map((work) => [work.id, work])),
);

// Compatibility aliases for modules not yet migrated to work terminology.
export const BOOKS = WORKS;
export const BOOK_MAP = WORK_MAP;

export function getWorkById(id) {
  return WORK_MAP[id];
}

export function getWorkRelationships(work, type) {
  const relationships = Array.isArray(work?.relationships) ? work.relationships : [];
  return type === undefined
    ? [...relationships]
    : relationships.filter((relationship) => relationship?.type === type);
}

export function getRequiredPrerequisiteIds(work) {
  return requiredPrerequisiteIds(work);
}

export function getStatus(work, completed = []) {
  if (!work || !Array.isArray(completed)) return "locked";
  if (completed.includes(work.id)) return "completed";
  const completedIds = new Set(completed);
  return getRequiredPrerequisiteIds(work).every((id) => completedIds.has(id))
    ? "unlocked"
    : "locked";
}

export function getMissingPrereqs(work, completed = []) {
  const completedIds = new Set(Array.isArray(completed) ? completed : []);
  return getRequiredPrerequisiteIds(work)
    .filter((id) => !completedIds.has(id))
    .map((id) => WORK_MAP[id])
    .filter(Boolean);
}

export function getProgressSummary(completed = []) {
  let completedCount = 0;
  let unlockedCount = 0;
  let lockedCount = 0;

  for (const work of WORKS) {
    const status = getStatus(work, completed);
    if (status === "completed") completedCount += 1;
    else if (status === "unlocked") unlockedCount += 1;
    else lockedCount += 1;
  }

  return {
    total: WORKS.length,
    completed: completedCount,
    unlocked: unlockedCount,
    locked: lockedCount,
  };
}

// Structural validation reports identifiers and finding types only.
export function validatePrerequisiteGraph(works = WORKS) {
  const findings = [];
  const byId = new Map(works.map((work) => [work.id, work]));
  const reportedCycles = new Set();
  const visitState = new Map();
  const stack = [];

  for (const work of works) {
    const seen = new Set();
    for (const prerequisiteId of getRequiredPrerequisiteIds(work)) {
      if (!byId.has(prerequisiteId)) {
        findings.push({ type: "missing-reference", bookId: work.id, prerequisiteId });
      }
      if (prerequisiteId === work.id) {
        findings.push({ type: "self-reference", bookId: work.id, prerequisiteId });
      }
      if (seen.has(prerequisiteId)) {
        findings.push({ type: "duplicate-reference", bookId: work.id, prerequisiteId });
      }
      seen.add(prerequisiteId);
    }
  }

  function visit(id) {
    const state = visitState.get(id);
    if (state === "done" || state === "visiting") return;
    visitState.set(id, "visiting");
    stack.push(id);
    const work = byId.get(id);
    for (const prerequisiteId of getRequiredPrerequisiteIds(work)) {
      if (!byId.has(prerequisiteId)) continue;
      if (visitState.get(prerequisiteId) === "visiting") {
        const start = stack.indexOf(prerequisiteId);
        const cycle = [...stack.slice(start), prerequisiteId];
        const canonical = cycle.slice(0, -1).sort().join("|");
        if (!reportedCycles.has(canonical)) {
          reportedCycles.add(canonical);
          findings.push({ type: "cycle", bookId: id, prerequisiteId });
        }
      } else {
        visit(prerequisiteId);
      }
    }
    stack.pop();
    visitState.set(id, "done");
  }

  for (const work of works) visit(work.id);
  return findings;
}


/**
 * Only the explicit #59 safe-as-is exceptions are grandfathered here.
 * All other fields require a claim-level review envelope; raw catalog values
 * are candidates, not approvals.
 */
const SAFE_AS_IS_FIELDS = new Set(["title", "world", "worlds", "workType"]);

export function getWorkMetadataValue(work, field, completedWorkIds = []) {
  if (!work || typeof field !== "string") return undefined;
  const candidate = work[field];
  if (SAFE_AS_IS_FIELDS.has(field)) {
    if (typeof candidate === "string" && candidate.trim()) return candidate;
    if (field === "worlds" && Array.isArray(candidate)
      && candidate.length > 0
      && candidate.every((value) => typeof value === "string" && value.trim())) return candidate;
    return undefined;
  }
  if (!candidate || typeof candidate !== "object" || !Object.hasOwn(candidate, "value")) {
    return undefined;
  }
  if (!isClaimEligible(candidate)) return undefined;
  const visibility = candidate.review.spoilerReview.visibilityRequirement;
  return getVisibleMetadataValue(
    { value: candidate.value, visibility },
    {
      completedWorkIds: Array.isArray(completedWorkIds)
        ? completedWorkIds.filter((id) => Object.hasOwn(WORK_MAP, id))
        : [],
      requiredPrerequisiteIds: getRequiredPrerequisiteIds(work),
      knownWorkIds: Object.keys(WORK_MAP),
    },
  );
}

/**
 * Relationship disclosures require an independently approved review on each
 * edge. The separate prerequisite-title display exception is handled by
 * getVisibleWorkPrerequisites and does not approve edge semantics.
 */
/**
 * Collection titles are a separate #59 safe-as-is exception. Membership and
 * every other collection claim remain review-controlled.
 */
export function getCollectionMetadataValue(collection, field) {
  if (!collection || typeof field !== "string") return undefined;
  if (field === "title") {
    return typeof collection.title === "string" && collection.title.trim()
      ? collection.title
      : undefined;
  }
  return getWorkMetadataValue(collection, field, []);
}

export function getVisibleWorkRelationships(work, completedWorkIds = []) {
  if (!work || !Array.isArray(work.relationships)) return [];
  return work.relationships.filter((relationship) => {
    if (!relationship || typeof relationship !== "object") return false;
    const claim = {
      value: { targetId: relationship.targetId, type: relationship.type },
      context: relationship.context,
      review: relationship.review,
    };
    if (!isClaimEligible(claim)) return false;
    return isMetadataVisible(
      {
        value: true,
        visibility: relationship.review.spoilerReview.visibilityRequirement,
      },
      {
        completedWorkIds: Array.isArray(completedWorkIds)
          ? completedWorkIds.filter((id) => Object.hasOwn(WORK_MAP, id))
          : [],
        requiredPrerequisiteIds: getRequiredPrerequisiteIds(work),
        knownWorkIds: Object.keys(WORK_MAP),
      },
    );
  });
}

export function getVisibleWorkPrerequisites(work) {
  // The narrow #59 display exception preserves the existing prerequisite
  // title/link presentation without approving an edge's readiness semantics.
  return getRequiredPrerequisiteIds(work)
    .map((id) => WORK_MAP[id])
    .filter(Boolean);
}

export { getVisibleMetadataValue, isMetadataVisible };

