import { state } from "../state.js";
import { BOOKS, getWorkMetadataValue } from "../lib/catalog.js";
import { MOOD_GROUPS, getMoodGroups } from "../lib/moods.js";

const SORT_OPTIONS = [
  { value: "recommended", label: "Suggested Starting Path", field: "startingPathOrder" },
  { value: "chronological", label: "In-World Chronological Order", field: "chronoOrder" },
  { value: "publication-oldest", label: "Publication Date (Oldest First)", field: "publicationDate" },
  { value: "publication-newest", label: "Publication Date (Newest First)", field: "publicationDate" },
  { value: "shortest", label: "Length (Shortest First)", field: "hours" },
  { value: "longest", label: "Length (Longest First)", field: "hours" },
];

function option(value, label) {
  const item = document.createElement("option");
  item.value = value;
  item.textContent = label;
  return item;
}

function replaceOptions(select, options, fallback) {
  const previous = select.value;
  select.replaceChildren();
  options.forEach(({ value, label }) => select.appendChild(option(value, label)));
  const available = options.some(({ value }) => value === previous);
  select.value = available ? previous : fallback;
  return select.value;
}

function hasVisibleValue(field) {
  return BOOKS.some((work) => getWorkMetadataValue(work, field, state.completed) !== undefined);
}

export function populateFilterOptions() {
  const moodSelect = document.getElementById("mood-select");
  const worldSelect = document.getElementById("world-select");
  const sortSelect = document.getElementById("sort-select");

  const moodGroups = Object.keys(MOOD_GROUPS)
    .filter((group) => BOOKS.some((work) => getMoodGroups(work, state.completed).includes(group)));
  const moodOptions = [
    { value: "ALL", label: "All approved moods" },
    ...moodGroups.map((group) => ({ value: group, label: group })),
  ];
  state.moodFilter = replaceOptions(moodSelect, moodOptions, "ALL");
  const moodGroup = moodSelect.closest?.(".filter-group");
  if (moodGroup) moodGroup.hidden = moodGroups.length === 0;

  const worlds = [...new Set(BOOKS
    .map((work) => getWorkMetadataValue(work, "world", state.completed))
    .filter((value) => typeof value === "string" && value.trim()))].sort();
  const worldOptions = [
    { value: "ALL", label: "All approved systems" },
    ...worlds.map((world) => ({ value: world, label: world })),
  ];
  state.worldFilter = replaceOptions(worldSelect, worldOptions, "ALL");
  const worldGroup = worldSelect.closest?.(".filter-group");
  if (worldGroup) worldGroup.hidden = worlds.length === 0;

  const sortOptions = [
    { value: "readiness", label: "Reading Status" },
    ...SORT_OPTIONS
      .filter(({ field }) => hasVisibleValue(field))
      .map(({ value, label }) => ({ value, label })),
  ];
  state.sortBy = replaceOptions(sortSelect, sortOptions, "readiness");
}
