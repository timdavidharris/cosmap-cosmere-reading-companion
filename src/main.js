import "./styles/main.css";
import packageJson from "../package.json";
import { state } from "./state.js";
import { loadProgress, syncProgressForUser } from "./lib/storage.js";
import { loadBookLengthPreference } from "./lib/bookMeasurements.js";
import { initializeAuth } from "./lib/auth.js";
import { normalize } from "./lib/actions.js";
import { populateFilterOptions, bindControls } from "./ui/controls.js";
import { refreshAll } from "./ui/render.js";

state.bookLengthDisplay = loadBookLengthPreference();

const saved = loadProgress();
if (saved) {
  state.completed = saved.completed;
  state.readingIds = saved.readingIds;
  state.upNextIds = saved.upNextIds;
  normalize(state);
}

document.getElementById("app-version").textContent = `v${packageJson.version}`;

populateFilterOptions();
refreshAll();
bindControls();

await initializeAuth((user) => syncProgressForUser(user, state, normalize, refreshAll));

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
