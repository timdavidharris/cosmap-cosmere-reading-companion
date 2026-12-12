/**
 * Canonical reader-facing explanations for the locked-work "Why wait?" section.
 * Keep this vocabulary small, general, and safe before a reader completes the work.
 */
export const WHY_WAIT_OPTIONS = Object.freeze({
  "setting-magic": "Introduces a distinct setting or magic system.",
  "series-continuity": "Continues a story or character journey established in earlier works.",
  "cosmere-concepts": "Explores ideas and mechanics that appear across the Cosmere.",
  "cosmere-context": "Adds broader context for the Cosmere beyond a single world or series.",
  "timeline-context": "Helps place the work within the wider Cosmere timeline.",
});

export const WHY_WAIT_OPTION_IDS = Object.freeze(Object.keys(WHY_WAIT_OPTIONS));

/**
 * Resolve stored option IDs to approved copy. Unknown IDs are omitted so
 * malformed catalog data cannot leak arbitrary strings into reader-facing UI.
 */
export function resolveWhyWaitOptions(optionIds) {
  if (!Array.isArray(optionIds)) return [];
  return optionIds
    .map((id) => WHY_WAIT_OPTIONS[id])
    .filter((label) => typeof label === "string");
}
