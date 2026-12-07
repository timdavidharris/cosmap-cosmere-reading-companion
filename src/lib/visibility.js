const VISIBILITY_TYPES = new Set([
  "always",
  "after_required_prerequisites",
  "after_prerequisites_or_completion",
  "after_completion",
]);

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

/**
 * Decide whether a wrapped metadata field may be presented to a reader.
 * Missing or malformed policy metadata fails closed. Visibility is independent
 * of the target work's ready/completed status.
 */
export function isMetadataVisible(metadata, {
  completedWorkIds = [],
  requiredPrerequisiteIds = [],
  spoilerOptIn = false,
} = {}) {
  if (!isRecord(metadata) || !Object.hasOwn(metadata, "value")) return false;

  const visibility = metadata.visibility;
  if (!isRecord(visibility) || !VISIBILITY_TYPES.has(visibility.type)) return false;
  if (spoilerOptIn === true) return true;
  if (visibility.type === "always") return true;

  const completed = new Set(
    Array.isArray(completedWorkIds)
      ? completedWorkIds.filter((id) => typeof id === "string")
      : [],
  );

  if (visibility.type === "after_required_prerequisites") {
    if (!Array.isArray(requiredPrerequisiteIds)) return false;
    return requiredPrerequisiteIds.every((id) => (
      typeof id === "string" && completed.has(id)
    ));
  }

  if (visibility.type === "after_prerequisites_or_completion") {
    if (typeof visibility.workId !== "string" || visibility.workId.length === 0) return false;
    if (completed.has(visibility.workId)) return true;
    if (!Array.isArray(requiredPrerequisiteIds)) return false;
    return requiredPrerequisiteIds.every((id) => (
      typeof id === "string" && completed.has(id)
    ));
  }

  return typeof visibility.workId === "string"
    && visibility.workId.length > 0
    && completed.has(visibility.workId);
}

/**
 * Return only the approved value. Undefined means the field is not visible.
 */
export function getVisibleMetadataValue(metadata, context) {
  return isMetadataVisible(metadata, context) ? metadata.value : undefined;
}
