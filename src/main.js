import "./styles/main.css";
import { state } from "./state.js";
import { loadProgress, syncProgressForUser } from "./lib/storage.js";
import { loadBookLengthPreference } from "./lib/bookMeasurements.js";
import { initializeAuth } from "./lib/auth.js";
import { normalize } from "./lib/actions.js";
import { populateFilterOptions, bindControls } from "./ui/controls.js";
import { refreshAll } from "./ui/render.js";
import { bindAchievements } from "./ui/achievements.js";
import { bindProgressBreakdown } from "./ui/header.js";
import { bindShareProgress } from "./ui/shareProgress.js";

state.bookLengthDisplay = loadBookLengthPreference();

const saved = loadProgress();
if (saved) {
  state.completed = saved.completed;
  state.readingIds = saved.readingIds;
  state.upNextIds = saved.upNextIds;
  normalize(state);
} else {
  state.activeTab = "all";
}

document.querySelectorAll(".tab-btn").forEach((button) => {
  const active = button.dataset.tab === state.activeTab;
  button.classList.toggle("active", active);
  button.setAttribute("aria-pressed", String(active));
});

populateFilterOptions();
refreshAll();
bindControls();
bindAchievements();
bindProgressBreakdown();
bindShareProgress();

await initializeAuth(async (user) => {
  await syncProgressForUser(user, state, normalize, refreshAll);
});
