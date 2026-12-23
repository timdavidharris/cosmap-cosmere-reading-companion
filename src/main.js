import "./styles/main.css";
import { isAtlasPreviewEnabled } from "./lib/designPreview.js";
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

const atlasPreviewEnabled = isAtlasPreviewEnabled(window.location.search);
if (atlasPreviewEnabled) {
  document.documentElement.dataset.designPreview = "atlas";
  await import("./styles/atlas.css");

  const notice = document.createElement("aside");
  notice.className = "atlas-preview-notice";
  notice.setAttribute("aria-label", "Design preview notice");
  const message = document.createElement("span");
  message.textContent = "Atlas preview · experimental design direction";
  const exitLink = document.createElement("a");
  const standardUrl = new URL(window.location.href);
  standardUrl.searchParams.delete("design-preview");
  exitLink.href = standardUrl.toString();
  exitLink.textContent = "Return to standard CosMap";
  notice.append(message, exitLink);
  document.querySelector(".container")?.prepend(notice);
}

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
