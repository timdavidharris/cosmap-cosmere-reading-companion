const VISIBILITY_TYPES = new Set([
  "always",
  "after_required_prerequisites",
  "after_completion",
  "after_all_works_completed",
]);

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function validIds(value) {
  return Array.isArray(value)
    && value.length > 0
    && value.every((id) => typeof id === "string" && id.trim().length > 0);
}

/**
 * Decide whether a reviewed metadata claim may be presented to a reader.
 * Review eligibility is checked by the catalog boundary before this function.
 * Readiness is never treated as spoiler authorization.
 */
export function isMetadataVisible(metadata, {
  completedWorkIds = [],
  requiredPrerequisiteIds = [],
  knownWorkIds,
} = {}) {
  if (!isRecord(metadata) || !Object.hasOwn(metadata, "value")) return false;

  const visibility = metadata.visibility;
  if (!isRecord(visibility) || !VISIBILITY_TYPES.has(visibility.type)) return false;

  const known = Array.isArray(knownWorkIds)
    && knownWorkIds.length > 0
    && knownWorkIds.every((id) => typeof id === "string" && id.trim().length > 0)
    ? new Set(knownWorkIds)
    : null;
  const isKnown = (id) => typeof id === "string" && id.trim().length > 0
    && known !== null && known.has(id);
  const progressIsValid = Array.isArray(completedWorkIds)
    && completedWorkIds.every(isKnown);
  const completed = new Set(progressIsValid ? completedWorkIds : []);

  if (visibility.type === "always") return true;

  if (visibility.type === "after_required_prerequisites") {
    if (!validIds(requiredPrerequisiteIds) || !requiredPrerequisiteIds.every(isKnown)) return false;
    return requiredPrerequisiteIds.every((id) => completed.has(id));
  }

  if (visibility.type === "after_all_works_completed") {
    if (!validIds(visibility.requiredWorkIds) || !visibility.requiredWorkIds.every(isKnown)) return false;
    return visibility.requiredWorkIds.every((id) => completed.has(id));
  }

  return isKnown(visibility.workId) && completed.has(visibility.workId);
}



/**
 * Character lists must retain the containing work's own completion gate.
 * An all-of requirement may add stricter gates, but it must include the owner.
 */
export function includesOwningWorkCompletion(visibility, owningWorkId) {
  if (!isRecord(visibility)
    || typeof owningWorkId !== "string"
    || !owningWorkId.trim()) return false;
  if (visibility.type === "after_completion") {
    return visibility.workId === owningWorkId;
  }
  return visibility.type === "after_all_works_completed"
    && validIds(visibility.requiredWorkIds)
    && visibility.requiredWorkIds.includes(owningWorkId);
}
