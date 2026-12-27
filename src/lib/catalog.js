import RAW_WORKS from "../data/works.json";
import RAW_COLLECTIONS from "../data/collections.json";
import { getVisibleMetadataValue, isMetadataVisible } from "./visibility.js";
import { resolveWhyWaitOptions } from "./whyWaitGuidance.js";

function requiredPrerequisiteIds(work) {
  if (Array.isArray(work?.relationships)) {
    return work.relationships
      .filter((relationship) => relationship?.type === "required_prerequisite")
      .map((relationship) => relationship.targetId);
  }
  // Accept the legacy shape only for compatibility validation and older callers.
  return Array.isArray(work?.prereqs) ? [...work.prereqs] : [];
}

// Preserve the migrated source records while exposing the legacy read-model
// aliases needed by the current UI. Only required-prerequisite edges affect
// readiness; other relationship types remain available to callers.
export const WORKS = RAW_WORKS.map((work) => Object.freeze({
  ...work,
  world: work.legacyWorld,
  prereqs: requiredPrerequisiteIds(work),
}));

export const WORK_MAP = Object.freeze(
  Object.fromEntries(WORKS.map((work) => [work.id, work])),
);

// Collections describe publication containment only; they never become progress items.
export const COLLECTIONS = Object.freeze(RAW_COLLECTIONS.map((collection) => Object.freeze({
  ...collection,
  workIds: Object.freeze([...collection.workIds]),
})));

export function getCollectionsForWork(workId, collections = COLLECTIONS) {
  if (typeof workId !== "string" || !Array.isArray(collections)) return [];
  return collections.filter((collection) => Array.isArray(collection?.workIds)
    && collection.workIds.includes(workId));
}

// Character names live on canonical work records and are protected by the
// same completion-gated metadata access boundary as other spoiler-sensitive data.
export function hasMainCharacterRoster(work) {
  return Array.isArray(work?.mainCharacters) && work.mainCharacters.length > 0;
}

// Compatibility aliases for modules not yet migrated to work terminology.
export const BOOKS = WORKS;
export const BOOK_MAP = WORK_MAP;

export function getWhyWaitOptions(work, completedWorkIds = []) {
  const optionIds = getWorkMetadataValue(work, "unlockHints", completedWorkIds);
  return resolveWhyWaitOptions(optionIds);
}

export function getWorkMeasurements(work, completedWorkIds = []) {
  return getWorkMetadataValue(work, "measurements", completedWorkIds) ?? {};
}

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

export function isExtraWork(work) {
  return work?.progressCategory === "extra";
}

export function isMainProgressWork(work) {
  return Boolean(work) && !isExtraWork(work);
}

export function getProgressByWorkType(completed = [], works = WORKS) {
  const completedIds = new Set(Array.isArray(completed) ? completed : []);
  const groups = new Map();

  for (const work of works) {
    if (!isMainProgressWork(work)) continue;
    const workType = work?.workType;
    if (typeof workType !== "string" || !workType.trim()) continue;

    if (!groups.has(workType)) {
      groups.set(workType, { workType, completed: 0, total: 0 });
    }

    const group = groups.get(workType);
    group.total += 1;
    if (completedIds.has(work.id)) group.completed += 1;
  }

  return [...groups.values()];
}

export function getProgressSummary(completed = []) {
  return getProgressSummaryForWorks(completed, WORKS.filter(isMainProgressWork));
}

export function getExtrasProgressSummary(completed = []) {
  return getProgressSummaryForWorks(completed, WORKS.filter(isExtraWork));
}

function getProgressSummaryForWorks(completed = [], works = []) {
  let completedCount = 0;
  let unlockedCount = 0;
  let lockedCount = 0;

  for (const work of works) {
    const status = getStatus(work, completed);
    if (status === "completed") completedCount += 1;
    else if (status === "unlocked") unlockedCount += 1;
    else lockedCount += 1;
  }

  return {
    total: works.length,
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


const METADATA_VISIBILITY = Object.freeze({
  title: "always",
  series: "always",
  workType: "always",
  progressCategory: "always",
  world: "always",
  publicationDate: "always",
  publicationDatePrecision: "always",
  measurements: "always",
  chronoOrder: "always",
  browseOrder: "always",
  // Browse categories are spoiler-safe discovery metadata for every work.
  browseCategories: "always",
  // Preserve existing presentation thresholds while resolving values through this boundary.
  // Approved high-level reading guidance remains available to locked-work details.
  unlockHints: "always",
  mainCharacters: "after_completion",
});

/**
 * Resolve a field through the shared visibility policy. Unknown fields fail
 * closed. The policy is deliberately independent of readiness status.
 */
export function getWorkMetadataValue(work, field, completedWorkIds = []) {
  const threshold = METADATA_VISIBILITY[field];
  if (!work || !threshold) return undefined;
  const value = field === "mainCharacters" && WORK_MAP[work.id] !== work
    ? undefined
    : work[field];
  if (value === undefined) return undefined;
  const visibility = threshold === "after_completion" || threshold === "after_prerequisites_or_completion"
    ? { type: threshold, workId: work.id }
    : { type: threshold };
  return getVisibleMetadataValue(
    { value, visibility },
    {
      completedWorkIds,
      requiredPrerequisiteIds: getRequiredPrerequisiteIds(work),
    },
  );
}

/**
 * Recommended-context links are reading suggestions, not spoiler-bearing
 * dependencies, so they are always available for discovery. Other relationship
 * labels and jump targets remain hidden until the owning work is completed.
 */
export function getVisibleWorkRelationships(work, completedWorkIds = []) {
  if (!work) return [];
  const relationships = getWorkRelationships(work);
  const completionGate = {
    value: true,
    visibility: { type: "after_completion", workId: work.id },
  };
  const otherRelationshipsVisible = isMetadataVisible(completionGate, {
    completedWorkIds,
    requiredPrerequisiteIds: getRequiredPrerequisiteIds(work),
  });

  return relationships.filter((relationship) => (
    relationship?.type === "recommended_context" || otherRelationshipsVisible
  ));
}

export function getVisibleWorkPrerequisites(work) {
  // Prerequisite titles are approved reading-order context, not gated lore.
  return getRequiredPrerequisiteIds(work)
    .map((id) => WORK_MAP[id])
    .filter(Boolean);
}

/**
 * Reverse-lookup works that declare this work as a required prerequisite.
 * This is a narrowly scoped public relationship read path: unlock titles are
 * approved reading-path context and do not inherit the completion gate used
 * for other relationship types.
 */
export function getWorkUnlocks(work, works = WORKS) {
  if (!work || typeof work.id !== "string" || !Array.isArray(works)) return [];
  return works.filter((dependent) => (
    getWorkRelationships(dependent, "required_prerequisite")
      .some((relationship) => relationship.targetId === work.id)
  ));
}

/**
 * Return public unlock relationships with readiness derived from the canonical
 * prerequisite helpers. A dependent can be listed even while other groundwork
 * remains; its status communicates whether it is ready, completed, or locked.
 */
export function getVisibleWorkUnlocks(work, completedWorkIds = [], works = WORKS) {
  return getWorkUnlocks(work, works).map((dependent) => ({
    work: dependent,
    status: getStatus(dependent, completedWorkIds),
    missingPrerequisites: getMissingPrereqs(dependent, completedWorkIds),
  }));
}

/**
 * Return reader-facing teaser copy only when every review dimension is approved.
 * This field is intentionally independent of reading progress: approved
 * high-level teasers are safe at every stage, including locked works.
 */
export function getApprovedTeaser(work) {
  const teaser = work?.teaser;
  const review = teaser?.review;
  if (!teaser || typeof teaser !== "object" || Array.isArray(teaser)) return undefined;
  if (typeof teaser.text !== "string" || teaser.text.trim().length === 0) return undefined;
  if (!review || typeof review !== "object" || Array.isArray(review)) return undefined;
  if (review.factualVerification !== "approved"
    || review.spoilerReview !== "approved"
    || review.approval !== "approved") return undefined;
  return teaser.text;
}

export { getVisibleMetadataValue, isMetadataVisible };
