// Single shared state object. Progress is saved per user; the rest is UI state.
export const state = {
  completed: [],
  readingIds: [],
  upNextIds: [],
  activeTab: "unlocked",
  sortBy: "readiness",
  browseCategoryFilter: "ALL",
  worldFilter: "ALL",
  searchQuery: "",
  viewMode: "cards",
  bookLengthDisplay: "both",
  prioritizeStartHere: false,
  starterOnly: false,
};
