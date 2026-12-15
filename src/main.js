import "./styles/main.css";
import "./styles/startGuide.css";
import { state } from "./state.js";
import { loadProgress, loadStarterOnlyPreference, saveStarterOnlyPreference, syncProgressForUser } from "./lib/storage.js";
import { loadBookLengthPreference } from "./lib/bookMeasurements.js";
import { initializeAuth } from "./lib/auth.js";
import { normalize } from "./lib/actions.js";
import { shouldShowStarterOnly } from "./lib/startHere.js";
import { populateFilterOptions, bindControls } from "./ui/controls.js";
import { refreshAll } from "./ui/render.js";
import { bindStartGuide } from "./ui/startGuide.js";
import { bindAchievements } from "./ui/achievements.js";

state.bookLengthDisplay = loadBookLengthPreference();

const saved = loadProgress();
if (saved) {
  state.completed = saved.completed;
  state.readingIds = saved.readingIds;
  state.upNextIds = saved.upNextIds;
  normalize(state);
  state.starterOnly = shouldShowStarterOnly({
    hasSavedSnapshot: true,
    preference: loadStarterOnlyPreference(),
    hasProgress: Boolean(state.completed.length || state.readingIds.length || state.upNextIds.length),
  });
} else {
  state.activeTab = "all";
  state.prioritizeStartHere = true;
  state.starterOnly = shouldShowStarterOnly({ preference: loadStarterOnlyPreference() });
}

document.querySelectorAll(".tab-btn").forEach((button) => {
  const active = button.dataset.tab === state.activeTab;
  button.classList.toggle("active", active);
  button.setAttribute("aria-pressed", String(active));
});

populateFilterOptions();
refreshAll();
bindControls();
bindStartGuide();
bindAchievements();

await initializeAuth(async (user) => {
  const hasAccountHistory = await syncProgressForUser(user, state, normalize, refreshAll);
  const hasProgress = Boolean(state.completed.length || state.readingIds.length || state.upNextIds.length);
  if (hasAccountHistory || hasProgress) {
    state.starterOnly = shouldShowStarterOnly({
      hasSavedSnapshot: Boolean(saved),
      preference: loadStarterOnlyPreference(),
      hasAccountHistory,
      hasProgress,
    });
    state.prioritizeStartHere = state.starterOnly;
    saveStarterOnlyPreference(state.starterOnly);
    refreshAll();
  }
});

// Expand the brand header at the top of the page and collapse it on scroll.
const appHeader = document.querySelector(".app-header");
if (appHeader) {
  // Use separate collapse/expand thresholds to prevent flicker near the trigger.
  const collapseAt = 80;
  const expandAt = 24;
  const updateHeaderOnScroll = () => {
    const scrollY = window.scrollY;
    if (scrollY > collapseAt) {
      appHeader.classList.add("is-scrolled");
    } else if (scrollY < expandAt) {
      appHeader.classList.remove("is-scrolled");
    }
  };
  updateHeaderOnScroll();
  window.addEventListener("scroll", updateHeaderOnScroll, { passive: true });
}
