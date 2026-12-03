// Single shared state object. Everything that changes what's on screen lives here.
// Progress fields (completed / readingId / upNextId) are saved per user;
// the rest is just current UI settings.
export const state = {
  completed: [],
  readingId: null,
  upNextId: null,
  activeTab: "unlocked",
  sortBy: "readiness",
  moodFilter: "ALL",
  worldFilter: "ALL",
  searchQuery: "",
  viewMode: "cards",
};
