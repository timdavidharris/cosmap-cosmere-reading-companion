import RAW_WORKS from "../data/works.json";
import RAW_PUBLICATIONS from "../data/publications.json";
import { getVisibleMetadataValue, isMetadataVisible } from "./visibility.js";

export const PUBLICATIONS = Object.freeze(RAW_PUBLICATIONS.map((publication) => Object.freeze({
  ...publication,
  workIds: Object.freeze([...(publication.workIds || [])]),
  formats: Object.freeze([...(publication.formats || [])]),
  accessMedia: Object.freeze([...(publication.accessMedia || [])]),
  measurements: Object.freeze([...(publication.measurements || [])]),
})));

export const PUBLICATION_MAP = Object.freeze(
  Object.fromEntries(PUBLICATIONS.map((publication) => [publication.id, publication])),
);

/**
 * Return publications that explicitly contain a work. This is a packaging
 * lookup only; it never creates a second work or progress identity.
 */
export function getPublicationsForWork(workId, publications = PUBLICATIONS) {
  if (typeof workId !== "string" || !Array.isArray(publications)) return [];
  return publications.filter((publication) => publication.workIds?.includes(workId));
}

export function getCollectionPublicationsForWork(workId, publications = PUBLICATIONS) {
  return getPublicationsForWork(workId, publications)
    .filter((publication) => publication.kind === "collection");
}

export function getPublicationMeasurements(
  publicationId,
  workId,
  publications = PUBLICATIONS,
  completedWorkIds = [],
) {
  if (!Array.isArray(publications)) return [];
  const publication = publications.find((item) => item.id === publicationId);
  if (!publication || !publication.workIds?.includes(workId)) return [];
  const work = WORK_MAP[workId];
  if (!isMetadataVisible(
    { value: publication.measurements || [], visibility: publication.visibility },
    { completedWorkIds, requiredPrerequisiteIds: getRequiredPrerequisiteIds(work) },
  )) return [];
  return (publication.measurements || []).filter((measurement) => measurement.workId === workId);
}

export function getVisiblePublicationInclusions(work, completedWorkIds = [], publications = PUBLICATIONS) {
  if (!work) return [];
  const requiredPrerequisiteIds = getRequiredPrerequisiteIds(work);
  return getCollectionPublicationsForWork(work.id, publications)
    .filter((publication) => isMetadataVisible(
      { value: publication.title, visibility: publication.visibility },
      { completedWorkIds, requiredPrerequisiteIds },
    ))
    .map((publication) => publication.title);
}

export function getRecordedPublicationFormats(workId, publications = PUBLICATIONS, completedWorkIds = []) {
  const work = WORK_MAP[workId];
  const requiredPrerequisiteIds = getRequiredPrerequisiteIds(work);
  return [...new Set(getPublicationsForWork(workId, publications)
    .filter((publication) => isMetadataVisible(
      { value: publication.formats, visibility: publication.visibility },
      { completedWorkIds, requiredPrerequisiteIds },
    ))
    .flatMap((publication) => publication.formats || []))];
}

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


const METADATA_VISIBILITY = Object.freeze({
  title: "always",
  series: "always",
  world: "always",
  length: "always",
  publicationDate: "always",
  publicationDatePrecision: "always",
  hours: "always",
  chronoOrder: "always",
  startingPathOrder: "always",
  browseOrder: "always",
  // Preserve the legacy presentation thresholds while resolving values through this boundary.
  vibe: "always",
  moods: "always",
  // Approved high-level reading guidance remains available to locked-work details.
  unlockHints: "always",
  keyCharacters: "after_prerequisites_or_completion",
  crossovers: "after_prerequisites_or_completion",
});

/**
 * Resolve a field through the shared visibility policy. Unknown fields fail
 * closed. The policy is deliberately independent of readiness status.
 */
export function getWorkMetadataValue(work, field, completedWorkIds = []) {
  const threshold = METADATA_VISIBILITY[field];
  if (!work || !threshold) return undefined;
  const visibility = threshold === "after_completion" || threshold === "after_prerequisites_or_completion"
    ? { type: threshold, workId: work.id }
    : { type: threshold };
  return getVisibleMetadataValue(
    { value: work[field], visibility },
    {
      completedWorkIds,
      requiredPrerequisiteIds: getRequiredPrerequisiteIds(work),
    },
  );
}

/**
 * Relationship labels and jump targets are hidden until the owning work has
 * been completed. Returning an empty array keeps hidden edges out of the DOM.
 */
export function getVisibleWorkRelationships(work, completedWorkIds = []) {
  if (!work) return [];
  return getVisibleMetadataValue(
    {
      value: getWorkRelationships(work),
      visibility: { type: "after_completion", workId: work.id },
    },
    {
      completedWorkIds,
      requiredPrerequisiteIds: getRequiredPrerequisiteIds(work),
    },
  ) ?? [];
}

export function getVisibleWorkPrerequisites(work) {
  // Prerequisite titles are approved reading-order context, not gated lore.
  return getRequiredPrerequisiteIds(work)
    .map((id) => WORK_MAP[id])
    .filter(Boolean);
}

export { getVisibleMetadataValue, isMetadataVisible };

