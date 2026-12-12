import { getWorkMetadataValue } from "./catalog.js";

export const BROWSE_CATEGORIES = Object.freeze([
  "Adventure & Action",
  "Mystery & Intrigue",
  "Dark & Intense",
  "Magic & Worldbuilding",
  "Light & Heartwarming",
  "Character-Driven",
  "Short Reads",
]);

// Browse categories are spoiler-safe discovery metadata and are always visible.
export function getBrowseCategories(work, completedWorkIds = []) {
  const categories = getWorkMetadataValue(work, "browseCategories", completedWorkIds);
  return Array.isArray(categories) ? categories : [];
}
