import "./styles/main.css";
import { state } from "./state.js";
import { loadProgress, syncProgressForUser } from "./lib/storage.js";
import { initializeAuth } from "./lib/auth.js";
import { normalize } from "./lib/actions.js";
import { populateFilterOptions, bindControls } from "./ui/controls.js";
import { refreshAll } from "./ui/render.js";

const saved = loadProgress();
if (saved) {
  state.completed = saved.completed;
  state.readingIds = saved.readingIds;
  state.upNextIds = saved.upNextIds;
  normalize(state);
}

populateFilterOptions();
refreshAll();
bindControls();

await initializeAuth((user) => syncProgressForUser(user, state, normalize, refreshAll));

// Expand the brand header at the top of the page and collapse it on scroll.
const appHeader = document.querySelector(".app-header");
if (appHeader) {
  const updateHeaderOnScroll = () => {
    appHeader.classList.toggle("is-scrolled", window.scrollY > 32);
  };
  updateHeaderOnScroll();
  window.addEventListener("scroll", updateHeaderOnScroll, { passive: true });
}
