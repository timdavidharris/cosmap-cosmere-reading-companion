import { getWorkMetadataValue } from "./catalog.js";

// Standalone, Stormlight Mainline, Origin Story, and Sci-Fi / Space Age remain
// descriptive book-card tags rather than additional dropdown filters.
export const MOOD_GROUPS = {
  "Adventure & Action": ["Desert / Sea Adventure", "Heist / Rebellion", "Siege / Survival"],
  "Mystery & Intrigue": ["Mystery / Noir", "Political Intrigue"],
  "Dark & Intense": ["Dark / Thriller", "Apocalyptic Stakes"],
  "Magic & Worldbuilding": ["Hard Magic", "Colorful Magic", "Epic Worldbuilding", "Cosmere Lore Deep-Dive"],
  "Light & Heartwarming": ["Whimsical / Cozy", "Comedy", "Romantic / Heartwarming"],
  "Character-Driven": ["Character Study"],
  "Short Reads": ["Short Palate Cleanser"],
};

export function getMoodGroups(book, completedWorkIds = []) {
  const visibleMoods = getWorkMetadataValue(book, "moods", completedWorkIds);
  if (!Array.isArray(visibleMoods)) return [];
  return Object.entries(MOOD_GROUPS)
    .filter(([, moods]) => moods.some((mood) => visibleMoods.includes(mood)))
    .map(([group]) => group);
}
