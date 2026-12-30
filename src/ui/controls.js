import { state } from "../state.js";
import { BOOKS, getStatus, isMainProgressWork } from "../lib/catalog.js";
import { BROWSE_CATEGORIES } from "../lib/browseCategories.js";
import { setCompleted, toggleReading, toggleUpNext, moveCompleted, clearProgress } from "../lib/actions.js";
import { saveProgress } from "../lib/storage.js";
import { refreshAll, renderContent } from "./render.js";
import { jumpToBook } from "./jump.js";
import { bindFeedbackForm } from "./feedback.js";
import { saveBookLengthPreference } from "../lib/bookMeasurements.js";
import { focusJourneyBook } from "./quickShelf.js";
import { notifyNewAchievements } from "./achievements.js";

export function populateFilterOptions() {
  const browseCategorySelect = document.getElementById("browse-category-select");
  const worldSelect = document.getElementById("world-select");

  BROWSE_CATEGORIES.forEach((category) => {
    const opt = document.createElement("option");
    opt.value = category;
    opt.textContent = category;
    browseCategorySelect.appendChild(opt);
  });

  const worlds = Array.from(new Set(BOOKS.map((book) => book.world))).sort();
  worlds.forEach((world) => {
    const opt = document.createElement("option");
    opt.value = world;
    opt.textContent = world;
    worldSelect.appendChild(opt);
  });
}

function setActiveControl(buttons, activeButton) {
  buttons.forEach((button) => {
    const active = button === activeButton;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
}

export function bindControls() {
  bindFeedbackForm();
  document.getElementById("tabs-row").addEventListener("click", (event) => {
    const button = event.target.closest(".tab-btn");
    if (!button) return;
    state.activeTab = button.dataset.tab;
    setActiveControl(document.querySelectorAll(".tab-btn"), button);
    renderContent();
  });

  document.getElementById("sort-select").addEventListener("change", (event) => {
    state.sortBy = event.target.value;
    renderContent();
  });

  document.getElementById("browse-category-select").addEventListener("change", (event) => {
    state.browseCategoryFilter = event.target.value;
    renderContent();
  });

  document.getElementById("world-select").addEventListener("change", (event) => {
    state.worldFilter = event.target.value;
    renderContent();
  });

  document.getElementById("search-input").addEventListener("input", (event) => {
    state.searchQuery = event.target.value;
    renderContent();
  });

  document.querySelector(".view-toggle").addEventListener("click", (event) => {
    const button = event.target.closest(".view-btn");
    if (!button) return;
    state.viewMode = button.dataset.view;
    setActiveControl(document.querySelectorAll(".view-btn"), button);
    renderContent();
  });

  // Locked completion uses the same in-app confirmation modal as other account actions.
  const lockedCompletionModal = document.getElementById("locked-completion-modal");
  let pendingLockedCompletion = null;

  lockedCompletionModal.addEventListener("close", () => {
    if (lockedCompletionModal.returnValue !== "confirm" && pendingLockedCompletion) {
      if (pendingLockedCompletion.checkbox) pendingLockedCompletion.checkbox.checked = false;
    }
    pendingLockedCompletion = null;
  });

  document.getElementById("confirm-locked-completion").addEventListener("click", () => {
    if (!pendingLockedCompletion) {
      lockedCompletionModal.close("cancel");
      return;
    }

    const { toggleId, checkbox, trigger } = pendingLockedCompletion;
    const previousCompleted = [...state.completed];
    setCompleted(state, toggleId, true, { allowLocked: true });
    notifyNewAchievements(previousCompleted, state.completed);
    if (trigger) trigger.classList.add("is-read");
    else checkbox.checked = true;
    saveProgress(state);
    refreshAll({ highlightRecommendations: !previousCompleted.includes(toggleId) });
    lockedCompletionModal.close("confirm");
    focusBookStatus(toggleId);
  });

  // The cover bookmark opens a shared modal with bookmark-shaped status choices.
  const readingStatusModal = document.getElementById("reading-status-modal");
  const readingStatusTitle = document.getElementById("reading-status-book-title");
  const readingStatusOptions = readingStatusModal.querySelectorAll("[data-status-choice]");
  let pendingReadingStatus = null;
  let activeBookOpening = null;

  function focusBookStatus(bookId) {
    const statusTrigger = Array.from(document.querySelectorAll("[data-book-status]"))
      .find((button) => button.dataset.bookStatus === bookId);
    statusTrigger?.focus();
  }

  function closeBookOpening(opening = activeBookOpening?.opening, restoreFocus = true) {
    if (!opening) return;
    const trigger = opening.querySelector("[data-open-book-details]");
    const cover = opening.querySelector(".book-cover");
    const page = opening.querySelector(".book-title-page");
    if (page) page.inert = true;
    if (cover) cover.inert = false;
    opening.classList.remove("is-open");
    trigger?.setAttribute("aria-expanded", "false");
    activeBookOpening = null;
    if (restoreFocus) trigger?.focus();
  }

  function syncReadingStatusOptions() {
    if (!pendingReadingStatus) return;
    const { book, currentValue, locked } = pendingReadingStatus;
    readingStatusTitle.textContent = book.title;
    readingStatusOptions.forEach((option) => {
      const choice = option.dataset.statusChoice;
      const isMainWork = isMainProgressWork(book);
      option.hidden = choice !== "read" && !isMainWork;
      option.disabled = choice !== "read" && (!isMainWork || locked);
      option.classList.toggle("is-selected", choice === currentValue);
      option.setAttribute("aria-pressed", String(choice === currentValue));
      option.classList.toggle("is-read", choice === "read");
      option.classList.toggle("is-reading", choice === "reading");
      option.classList.toggle("is-upnext", choice === "upnext");
    });
  }

  document.body.addEventListener("click", (event) => {
    const openBookTrigger = event.target.closest("[data-open-book-details]");
    if (openBookTrigger) {
      const opening = openBookTrigger.closest("[data-book-opening]");
      const cover = opening?.querySelector(".book-cover");
      const page = opening?.querySelector(".book-title-page");
      if (!opening || !cover || !page) return;
      if (activeBookOpening && activeBookOpening.opening !== opening) closeBookOpening(undefined, false);
      activeBookOpening = { opening, trigger: openBookTrigger };
      opening.classList.add("is-open");
      openBookTrigger.setAttribute("aria-expanded", "true");
      cover.inert = true;
      page.inert = false;
      page.querySelector(".book-title-page-title")?.focus();
      return;
    }

    const closeBookTrigger = event.target.closest("[data-close-book-details]");
    if (closeBookTrigger) {
      closeBookOpening(closeBookTrigger.closest("[data-book-opening]"));
      return;
    }

    const statusTrigger = event.target.closest("[data-book-status]");
    if (statusTrigger) {
      const book = BOOKS.find((item) => item.id === statusTrigger.dataset.bookStatus);
      if (!book) return;
      const status = getStatus(book, state.completed);
      if (activeBookOpening) closeBookOpening();
      pendingReadingStatus = {
        book,
        trigger: statusTrigger,
        currentValue: state.completed.includes(book.id) ? "read"
          : state.readingIds.includes(book.id) ? "reading"
            : state.upNextIds.includes(book.id) ? "upnext" : "",
        locked: status === "locked",
      };
      syncReadingStatusOptions();
      readingStatusModal.showModal();
      return;
    }

    const statusOption = event.target.closest("[data-status-choice]");
    if (statusOption && pendingReadingStatus) {
      if (statusOption.disabled) return;
      const { book, trigger, locked, currentValue } = pendingReadingStatus;
      const id = book.id;
      const selectedStatus = statusOption.dataset.statusChoice;
      const previousCompleted = [...state.completed];
      readingStatusModal.close("selected");
      pendingReadingStatus = null;
      if (selectedStatus === currentValue) return;

      if (selectedStatus === "read") {
        if (state.completed.includes(id)) return;
        if (locked) {
          pendingLockedCompletion = { toggleId: id, trigger };
          lockedCompletionModal.showModal();
          return;
        }
        setCompleted(state, id, true);
        notifyNewAchievements(previousCompleted, state.completed);
      } else if (selectedStatus === "reading") {
        if (state.completed.includes(id)) setCompleted(state, id, false);
        toggleReading(state, id);
      } else if (selectedStatus === "upnext") {
        if (state.completed.includes(id)) setCompleted(state, id, false);
        toggleUpNext(state, id);
      } else {
        if (state.completed.includes(id)) setCompleted(state, id, false);
        if (state.readingIds.includes(id)) toggleReading(state, id);
        if (state.upNextIds.includes(id)) toggleUpNext(state, id);
      }

      saveProgress(state);
      refreshAll({ highlightRecommendations: selectedStatus === "read" && !previousCompleted.includes(id) });
      focusBookStatus(id);
      return;
    }

    if (event.target.closest("[data-close-reading-status]")) {
      readingStatusModal.close("cancel");
      pendingReadingStatus = null;
    }
  });

  readingStatusModal.addEventListener("close", () => {
    pendingReadingStatus = null;
  });

  document.body.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !activeBookOpening) return;
    event.preventDefault();
    closeBookOpening();
  });

  document.body.addEventListener("change", (event) => {
    const toggleId = event.target.dataset.toggle;
    if (!toggleId) return;
    const book = BOOKS.find((item) => item.id === toggleId);
    const lockedOverride = event.target.checked && book && getStatus(book, state.completed) === "locked";

    if (lockedOverride) {
      event.target.checked = false;
      pendingLockedCompletion = { toggleId, checkbox: event.target };
      lockedCompletionModal.showModal();
      return;
    }

    const previousCompleted = [...state.completed];
    setCompleted(state, toggleId, event.target.checked);
    if (event.target.checked) notifyNewAchievements(previousCompleted, state.completed);
    saveProgress(state);
    refreshAll({ highlightRecommendations: event.target.checked && !previousCompleted.includes(toggleId) });
  });

  // Prerequisite and journey picks jump to a book; quick actions set reading / up next.
  document.body.addEventListener("click", (event) => {
    const historyMoveButton = event.target.closest("[data-history-move]");
    if (historyMoveButton) {
      const id = historyMoveButton.dataset.historyMove;
      const direction = historyMoveButton.dataset.direction;
      const moved = moveCompleted(state, id, direction);
      if (moved) {
        saveProgress(state);
        refreshAll();

        // Re-rendering replaces the clicked control; restore keyboard focus
        // to an available control for the same history entry.
        const newIndex = state.completed.indexOf(id);
        const focusDirection = (
          (direction === "earlier" && newIndex === 0)
          || (direction === "later" && newIndex === state.completed.length - 1)
        ) ? (direction === "earlier" ? "later" : "earlier") : direction;
        const focusTarget = Array.from(document.querySelectorAll("[data-history-move]"))
          .find((button) => button.dataset.historyMove === id
            && button.dataset.direction === focusDirection);
        focusTarget?.focus();
      }
      return;
    }

    const readingButton = event.target.closest("[data-reading]");
    if (readingButton) {
      toggleReading(state, readingButton.dataset.reading);
      saveProgress(state);
      refreshAll();
      focusJourneyBook(readingButton.dataset.reading);
      return;
    }
    const upNextButton = event.target.closest("[data-upnext]");
    if (upNextButton) {
      toggleUpNext(state, upNextButton.dataset.upnext);
      saveProgress(state);
      refreshAll();
      focusJourneyBook(upNextButton.dataset.upnext);
      return;
    }
    const jumpButton = event.target.closest("[data-jump]");
    if (jumpButton) {
      if (activeBookOpening) closeBookOpening();
      jumpToBook(jumpButton.dataset.jump);
    }
  });

  const clearProgressModal = document.getElementById("clear-progress-modal");
  document.getElementById("reset-btn").addEventListener("click", () => {
    document.getElementById("account-menu").open = false;
    clearProgressModal.showModal();
  });

  document.getElementById("confirm-clear-progress").addEventListener("click", () => {
    clearProgress(state);
    state.activeTab = "all";
    state.searchQuery = "";
    state.browseCategoryFilter = "ALL";
    state.worldFilter = "ALL";
    state.sortBy = "readiness";
    document.getElementById("search-input").value = "";
    document.getElementById("browse-category-select").value = "ALL";
    document.getElementById("world-select").value = "ALL";
    document.getElementById("sort-select").value = "readiness";
    setActiveControl(document.querySelectorAll(".tab-btn"), document.querySelector(".tab-btn[data-tab=all]"));
    saveProgress(state);
    refreshAll();
    clearProgressModal.close();
  });

  const themeToggle = document.getElementById("theme-toggle");
  const themeLabel = document.getElementById("theme-toggle-label");
  const themeIcon = document.querySelector(".theme-toggle-icon");
  const applyTheme = (theme) => {
    document.documentElement.dataset.theme = theme;
    const isDark = theme === "dark";
    themeToggle.setAttribute("aria-pressed", String(isDark));
    themeLabel.textContent = isDark ? "Switch to light mode" : "Switch to dark mode";
    themeIcon.textContent = isDark ? "☀" : "☾";
  };
  applyTheme(document.documentElement.dataset.theme || "light");
  themeToggle.addEventListener("click", () => {
    const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
    try { localStorage.setItem("cosmap-theme", nextTheme); } catch { /* Theme still works for this session. */ }
  });

  const lengthDisplaySelect = document.getElementById("book-length-display");
  lengthDisplaySelect.value = state.bookLengthDisplay;
  lengthDisplaySelect.addEventListener("change", (event) => {
    state.bookLengthDisplay = saveBookLengthPreference(event.target.value);
    renderContent();
  });

  const accountMenu = document.getElementById("account-menu");
  accountMenu.addEventListener("click", (event) => {
    if (event.target.closest("button")) accountMenu.open = false;
  });
}
