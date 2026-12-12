/**
 * Canonical reader-facing explanations for the locked-work "Why wait?" section.
 * Keep this vocabulary small, consistent in perspective, and safe before a reader completes the work.
 */
export const WHY_WAIT_OPTIONS = Object.freeze({
  "series-continuity": "Continues an established story or character journey.",
  "setting-magic": "Builds on a world or magic system introduced earlier.",
  "cosmere-mechanics": "Relies on shared rules of Cosmere magic.",
  "cosmere-lore": "Draws on wider Cosmere history and connections.",
  "timeline-placement": "Builds on earlier events in the Cosmere timeline.",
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
