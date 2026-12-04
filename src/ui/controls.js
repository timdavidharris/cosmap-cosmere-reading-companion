import { state } from "../state.js";
import { BOOKS } from "../lib/progress.js";
import { MOOD_GROUPS } from "../lib/moods.js";
import { setCompleted, toggleReading, toggleUpNext, clearProgress } from "../lib/actions.js";
import { saveProgress } from "../lib/storage.js";
import { refreshAll, renderContent } from "./render.js";
import { jumpToBook } from "./jump.js";

export function populateFilterOptions() {
  const moodSelect = document.getElementById("mood-select");
  const worldSelect = document.getElementById("world-select");

  Object.keys(MOOD_GROUPS).forEach((group) => {
    const opt = document.createElement("option");
    opt.value = group;
    opt.textContent = group;
    moodSelect.appendChild(opt);
  });

  const worlds = Array.from(new Set(BOOKS.map((b) => b.world))).sort();
  worlds.forEach((w) => {
    const opt = document.createElement("option");
    opt.value = w;
    opt.textContent = w;
    worldSelect.appendChild(opt);
  });
}

export function bindControls() {
  document.getElementById("tabs-row").addEventListener("click", (e) => {
    const btn = e.target.closest(".tab-btn");
    if (!btn) return;
    state.activeTab = btn.dataset.tab;
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderContent();
  });

  document.getElementById("sort-select").addEventListener("change", (e) => {
    state.sortBy = e.target.value;
    renderContent();
  });

  document.getElementById("mood-select").addEventListener("change", (e) => {
    state.moodFilter = e.target.value;
    renderContent();
  });

  document.getElementById("world-select").addEventListener("change", (e) => {
    state.worldFilter = e.target.value;
    renderContent();
  });

  document.getElementById("search-input").addEventListener("input", (e) => {
    state.searchQuery = e.target.value;
    renderContent();
  });

  document.querySelector(".view-toggle").addEventListener("click", (e) => {
    const btn = e.target.closest(".view-btn");
    if (!btn) return;
    state.viewMode = btn.dataset.view;
    document.querySelectorAll(".view-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderContent();
  });

  // Read/unread checkboxes (cards and list views)
  document.body.addEventListener("change", (e) => {
    const toggleId = e.target.dataset.toggle;
    if (!toggleId) return;
    setCompleted(state, toggleId, e.target.checked);
    saveProgress(state);
    refreshAll();
  });

  // Prereq/shelf pills jump to a book; mini buttons set "reading" / "up next"
  document.body.addEventListener("click", (e) => {
    const readingBtn = e.target.closest("[data-reading]");
    if (readingBtn) {
      toggleReading(state, readingBtn.dataset.reading);
      saveProgress(state);
      refreshAll();
      return;
    }
    const upNextBtn = e.target.closest("[data-upnext]");
    if (upNextBtn) {
      toggleUpNext(state, upNextBtn.dataset.upnext);
      saveProgress(state);
      refreshAll();
      return;
    }
    const jumpId = e.target.dataset.jump;
    if (jumpId) jumpToBook(jumpId);
  });

  document.getElementById("reset-btn").addEventListener("click", () => {
    if (!window.confirm("Clear all of your reading progress? This can't be undone.")) return;
    clearProgress(state);
    saveProgress(state);
    refreshAll();
  });
}
