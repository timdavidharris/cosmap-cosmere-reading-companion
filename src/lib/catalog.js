import RAW_WORKS from "../data/works.json";
import { getVisibleMetadataValue, isMetadataVisible } from "./visibility.js";
import { isClaimEligible, normalizeWorkReviewContracts } from "./review.js";

const REVIEWED_WORK_FIELDS = new Set([
  "series", "era", "format", "length", "hours", "publicationDate",
  "publicationDatePrecision", "chronoOrder", "startingPathOrder", "browseOrder",
  "recommendationGroup", "vibe", "moods", "unlockHints", "keyCharacters",
  "crossovers", "description", "measurements",
]);

const RELATIONSHIP_TYPES = new Set([
  "required_prerequisite",
  "recommended_context",
  "related_work",
  "derived_from",
]);

function requiredPrerequisiteIds(work) {
  if (Array.isArray(work?.relationships)) {
    return work.relationships
      .filter((relationship) => relationship?.type === "required_prerequisite")
      .map((relationship) => relationship.targetId);
  }
  // Accept the legacy shape only for compatibility validation and older callers.
  return Array.isArray(work?.prereqs) ? [...work.prereqs] : [];
}

// Preserve stable source records while exposing the legacy read-model aliases.
// Every policy-controlled field and edge receives a default-deny review envelope.
const INTERNAL_WORKS = RAW_WORKS.map((rawWork) => {
  const work = normalizeWorkReviewContracts(rawWork);
  return Object.freeze({
    ...work,
    world: rawWork.legacyWorld,
    prereqs: requiredPrerequisiteIds(rawWork),
  });
});

const INTERNAL_WORK_MAP = Object.freeze(
  Object.fromEntries(INTERNAL_WORKS.map((work) => [work.id, work])),
);

// Public catalog collections expose identity only. Protected source records stay
// private to this module and all values must be requested through its access API.
export const WORKS = Object.freeze(INTERNAL_WORKS.map(({ id }) => Object.freeze({ id })));
export const WORK_MAP = Object.freeze(
  Object.fromEntries(WORKS.map((work) => [work.id, work])),
);

// Compatibility aliases for modules not yet migrated to work terminology.
export const BOOKS = WORKS;
export const BOOK_MAP = WORK_MAP;

function resolveWork(work) {
  const id = typeof work === "string" ? work : work?.id;
  return typeof id === "string" && Object.hasOwn(INTERNAL_WORK_MAP, id)
    ? INTERNAL_WORK_MAP[id]
    : work;
}

export function getWorkById(id, completedWorkIds = []) {
  const work = INTERNAL_WORK_MAP[id];
  if (!work) return undefined;
  const safeWork = { id: work.id };
  for (const field of ["title", "world", "worlds", "workType"]) {
    const value = getWorkMetadataValue(work, field, completedWorkIds);
    if (value !== undefined) safeWork[field] = value;
  }
  for (const field of [
    ...REVIEWED_WORK_FIELDS,
  ]) {
    const value = getWorkMetadataValue(work, field, completedWorkIds);
    if (value !== undefined) safeWork[field] = value;
  }
  safeWork.relationships = getVisibleWorkRelationships(work, completedWorkIds);
  safeWork.prerequisites = getVisibleWorkPrerequisites(work).map(({ id: targetId, title }) => ({
    id: targetId,
    title,
  }));
  return safeWork;
}

export function getWorkRelationships(work, type, completedWorkIds = []) {
  const relationships = getVisibleWorkRelationships(work, completedWorkIds);
  return type === undefined
    ? relationships
    : relationships.filter((relationship) => relationship?.type === type);
}

export function getRequiredPrerequisiteIds(work) {
  return requiredPrerequisiteIds(resolveWork(work));
}

export function getStatus(work, completed = []) {
  const record = resolveWork(work);
  if (!record || !Array.isArray(completed)) return "locked";
  if (completed.includes(record.id)) return "completed";
  const completedIds = new Set(completed);
  return requiredPrerequisiteIds(record).every((id) => completedIds.has(id))
    ? "unlocked"
    : "locked";
}

export function getMissingPrereqs(work, completed = []) {
  const record = resolveWork(work);
  if (!record) return [];
  const completedIds = new Set(Array.isArray(completed) ? completed : []);
  return requiredPrerequisiteIds(record)
    .filter((id) => !completedIds.has(id))
    .map((id) => WORK_MAP[id])
    .filter(Boolean)
    .map((target) => ({
      id: target.id,
      title: getWorkMetadataValue(target, "title"),
      world: getWorkMetadataValue(target, "world"),
    }));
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
export function validatePrerequisiteGraph(works = INTERNAL_WORKS) {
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
  const record = resolveWork(work);
  if (!record || typeof field !== "string") return undefined;
  const candidate = record[field];
  if (SAFE_AS_IS_FIELDS.has(field)) {
    if (typeof candidate === "string" && candidate.trim()) return candidate;
    if (field === "worlds" && Array.isArray(candidate)
      && candidate.length > 0
      && candidate.every((value) => typeof value === "string" && value.trim())) return candidate;
    return undefined;
  }
  if (!REVIEWED_WORK_FIELDS.has(field)) return undefined;
  if (field === "measurements") {
    if (!candidate || typeof candidate !== "object" || Array.isArray(candidate)) return undefined;
    const visibleEntries = (entries) => Array.isArray(entries)
      ? entries.flatMap((entry) => {
        if (!isClaimEligible(entry)) return [];
        const visible = getVisibleMetadataValue(
          {
            value: entry.value,
            visibility: entry.review.spoilerReview.visibilityRequirement,
          },
          {
            completedWorkIds,
            requiredPrerequisiteIds: requiredPrerequisiteIds(record),
            knownWorkIds: Object.keys(WORK_MAP),
          },
        );
        return visible === undefined ? [] : [visible];
      })
      : [];
    const pages = visibleEntries(candidate.pages);
    const audio = visibleEntries(candidate.audio);
    return pages.length || audio.length ? { pages, audio } : undefined;
  }
  if (!candidate || typeof candidate !== "object" || !Object.hasOwn(candidate, "value")) {
    return undefined;
  }
  if (!isClaimEligible(candidate)) return undefined;
  const visibility = candidate.review.spoilerReview.visibilityRequirement;
  return getVisibleMetadataValue(
    { value: candidate.value, visibility },
    {
      completedWorkIds,
      requiredPrerequisiteIds: requiredPrerequisiteIds(record),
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
  return undefined;
}

export function getVisibleWorkRelationships(work, completedWorkIds = []) {
  const record = resolveWork(work);
  if (!record || !Array.isArray(record.relationships)) return [];
  return record.relationships.filter((relationship) => {
    if (!relationship || typeof relationship !== "object"
      || !RELATIONSHIP_TYPES.has(relationship.type)
      || typeof relationship.targetId !== "string"
      || !Object.hasOwn(WORK_MAP, relationship.targetId)) return false;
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
        completedWorkIds,
        requiredPrerequisiteIds: getRequiredPrerequisiteIds(work),
        knownWorkIds: Object.keys(WORK_MAP),
      },
    );
  }).map(({ targetId, type }) => ({ targetId, type }));
}

export function getVisibleWorkPrerequisites(work) {
  // The narrow #59 display exception preserves the existing prerequisite
  // title/link presentation without approving an edge's readiness semantics.
  return requiredPrerequisiteIds(resolveWork(work))
    .map((id) => WORK_MAP[id])
    .filter(Boolean)
    .map((target) => ({
      id: target.id,
      title: getWorkMetadataValue(target, "title"),
      world: getWorkMetadataValue(target, "world"),
    }));
}

export { isMetadataVisible };

