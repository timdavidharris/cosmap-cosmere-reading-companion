import { getWorkMetadataValue } from "./catalog.js";
import { BROWSE_CATEGORIES } from "./browseCategoryTaxonomy.js";

export { BROWSE_CATEGORIES };

// Browse categories are spoiler-safe discovery metadata and are always visible.
export function getBrowseCategories(work, completedWorkIds = []) {
  const categories = getWorkMetadataValue(work, "browseCategories", completedWorkIds);
  return Array.isArray(categories) ? categories : [];
}
