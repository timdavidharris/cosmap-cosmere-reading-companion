import { BOOKS, getStatus, getProgressSummary, getExtrasProgressSummary, getWorkMetadataValue, isMainProgressWork } from "../lib/catalog.js";
import { getReadingRecommendations } from "../lib/recommendations.js";
import { START_HERE_BOOK_IDS } from "../lib/starterBooks.js";
import { escapeHtml } from "../lib/html.js";

export function renderJourneySeries(book, completedWorkIds = []) {
  const series = getWorkMetadataValue(book, "series", completedWorkIds);
  if (typeof series !== "string" || series.trim() === "") return "";
  return `<span class="pick-series">${escapeHtml(series)}</span>`;
}

function renderJourneySpine(title) {
  return `
    <div class="journey-side-book" aria-label="Book: ${escapeHtml(title)}">
      <div class="journey-side-book-spine"><strong>${escapeHtml(title)}</strong></div>
    </div>
  `;
}

function renderViewBookButton(book) {
  return `<button type="button" class="journey-pick-link" data-jump="${escapeHtml(book.id)}">View book</button>`;
}

function renderJourneyCard(book, state) {
  const title = getWorkMetadataValue(book, "title", state.completed);
  if (typeof title !== "string" || title.trim() === "") return "";
  return `
    <article class="journey-pick journey-pick-shelf">
      ${renderJourneySpine(title)}
      ${renderViewBookButton(book)}
    </article>
  `;
}

function renderShelfCategory(title, books, state) {
  if (books.length === 0) return "";
  return `
    <section class="journey-shelf-category" aria-label="${title}">
      <h4>${title}</h4>
      <div class="journey-shelf-cards">
        ${books.map((book) => renderJourneyCard(book, state)).join("")}
      </div>
    </section>
  `;
}

function renderJourneyActions(book, state) {
  const reading = state.readingIds.includes(book.id);
  const upNext = state.upNextIds.includes(book.id);
  const readingAttributes = reading ? 'disabled aria-pressed="true"' : 'aria-pressed="false"';
  const upNextAttributes = upNext ? 'disabled aria-pressed="true"' : 'aria-pressed="false"';
  return `
    <div class="journey-recommendation-actions">
      ${renderViewBookButton(book)}
      <button type="button" class="journey-add-reading" data-reading="${escapeHtml(book.id)}" ${readingAttributes}>${reading ? "Currently Reading ✓" : "Add to Reading"}</button>
      <button type="button" class="journey-add-upnext" data-upnext="${escapeHtml(book.id)}" ${upNextAttributes}>${upNext ? "In Up Next ✓" : "Add to Up Next"}</button>
    </div>
  `;
}

function renderRecommendationCard(recommendation, label, work, state) {
  if (!work) return "";
  const title = getWorkMetadataValue(work, "title", state.completed);
  if (typeof title !== "string" || title.trim() === "") return "";
  return `
    <article class="journey-pick journey-pick-recommendation">
      <span class="journey-recommendation-label">${label}</span>
      ${renderJourneySpine(title)}
      ${renderJourneyActions(work, state)}
    </article>
  `;
}

function renderStarterEntryCard(book, state) {
  const title = getWorkMetadataValue(book, "title", state.completed);
  if (typeof title !== "string" || title.trim() === "") return "";
  const status = getStatus(book, state.completed);
  const canAdd = status === "unlocked";
  const reading = state.readingIds.includes(book.id);
  const upNext = state.upNextIds.includes(book.id);
  return `
    <article class="journey-pick journey-pick-starter">
      ${renderJourneySpine(title)}
      <div class="journey-recommendation-actions">
        ${renderViewBookButton(book)}
        <button type="button" class="journey-add-reading" data-reading="${escapeHtml(book.id)}" ${!canAdd || reading ? "disabled" : ""}>${reading ? "Currently Reading ✓" : "Add to Reading"}</button>
        <button type="button" class="journey-add-upnext" data-upnext="${escapeHtml(book.id)}" ${!canAdd || upNext ? "disabled" : ""}>${upNext ? "In Up Next ✓" : "Add to Up Next"}</button>
      </div>
    </article>
  `;
}

function renderStarterEntryState(state, available) {
  const starterCards = START_HERE_BOOK_IDS
    .map((id) => available.get(id))
    .filter(Boolean)
    .map((book) => renderStarterEntryCard(book, state))
    .filter(Boolean);
  if (starterCards.length === 0) return "";
  return `
    <section class="journey-shelf-category journey-starter-entries" aria-label="Suggested starting points">
      <h4>Start your Cosmere journey</h4>
      <p class="journey-starter-intro">Choose an entry point that interests you. You can start reading now or save it to Up Next.</p>
      <div class="journey-shelf-cards">${starterCards.join("")}</div>
    </section>
  `;
}

/** Render reader-curated shelves and either starter entry points or eligible recommendations. */
export function renderJourneyContent(state, {
  books = BOOKS,
  recommendations = getReadingRecommendations(state.completed, {
    works: books,
    readingIds: state.readingIds,
    upNextIds: state.upNextIds,
  }),
} = {}) {
  const available = new Map(books.map((book) => [book.id, book]));
  const currentlyReading = state.readingIds
    .map((id) => available.get(id))
    .filter((book) => book && isMainProgressWork(book) && getStatus(book, state.completed) === "unlocked");
  const upNext = state.upNextIds
    .map((id) => available.get(id))
    .filter((book) => book && isMainProgressWork(book) && getStatus(book, state.completed) === "unlocked");

  const hasMainCompletion = state.completed.some((id) => isMainProgressWork(available.get(id)));
  const showStarterEntries = !hasMainCompletion && currentlyReading.length === 0;
  const recommendationCards = showStarterEntries ? [] : [
    recommendations.continueJourney
      ? renderRecommendationCard(recommendations.continueJourney, "Continue your journey", available.get(recommendations.continueJourney.workId), state)
      : "",
    recommendations.changeOfPace
      ? renderRecommendationCard(recommendations.changeOfPace, "Need a change of pace?", available.get(recommendations.changeOfPace.workId), state)
      : "",
  ].filter(Boolean);

  return [
    renderShelfCategory("Currently Reading", currentlyReading, state),
    renderShelfCategory("Up Next", upNext, state),
    showStarterEntries ? renderStarterEntryState(state, available) : "",
    recommendationCards.length
      ? `<section class="journey-shelf-category journey-recommendations" aria-label="Recommendations">
          <h4>Recommendations</h4>
          <div class="journey-shelf-cards">${recommendationCards.join("")}</div>
        </section>`
      : "",
  ].filter(Boolean).join("");
}

export function shouldShowPickUpHeader(state) {
  const isMainOrUnknown = (id) => {
    const work = BOOKS.find((book) => book.id === id);
    return !work || isMainProgressWork(work);
  };
  return state.completed.some(isMainOrUnknown) || state.readingIds.some(isMainOrUnknown);
}

let previousRecommendationIds = new Set();

export function renderQuickShelf(state, { highlightRecommendations = false } = {}) {
  const shelfPills = document.getElementById("shelf-pills");
  const shelfHeader = document.getElementById("quick-shelf-header");
  if (shelfHeader) shelfHeader.hidden = !shouldShowPickUpHeader(state);
  const stats = document.getElementById("journey-stats");
  const progress = getProgressSummary(state.completed);
  const extras = getExtrasProgressSummary(state.completed);
  const recommendations = getReadingRecommendations(state.completed, {
    readingIds: state.readingIds,
    upNextIds: state.upNextIds,
  });

  stats.innerHTML = [
    { label: "Read", value: progress.completed, className: "stat-read" },
    { label: "Ready", value: progress.unlocked, className: "stat-ready" },
    { label: "To unlock", value: progress.locked, className: "stat-locked" },
    { label: "Extras", value: `${extras.completed}/${extras.total}`, className: "stat-extras" },
  ].map((item) => `<div class="journey-stat ${item.className}"><strong>${item.value}</strong><span>${item.label}</span></div>`).join("");

  const recommendationIds = [
    recommendations.continueJourney?.workId,
    recommendations.changeOfPace?.workId,
  ].filter(Boolean);
  const hasNewRecommendation = highlightRecommendations
    && recommendationIds.some((id) => !previousRecommendationIds.has(id));

  shelfPills.innerHTML = renderJourneyContent(state, { recommendations });
  if (hasNewRecommendation) {
    const recommendationSection = shelfPills.querySelector(".journey-recommendations");
    if (recommendationSection) {
      recommendationSection.classList.remove("recommendations-new");
      void recommendationSection.offsetWidth;
      recommendationSection.classList.add("recommendations-new");
    }
    const announcement = document.getElementById("recommendation-announcement");
    if (announcement) {
      announcement.textContent = "";
      announcement.textContent = "New reading recommendations are available.";
    }
  }
  previousRecommendationIds = new Set(recommendationIds);
}function renderJourneyCard(book, state) {
  const title = getWorkMetadataValue(book, "title", state.completed);
  if (typeof title !== "string" || title.trim() === "") return "";
  return `
    <article class="journey-pick journey-pick-shelf">
      ${renderJourneySpine(title)}
      ${renderViewBookButton(book)}
    </article>
  `;
}

function renderShelfCategory(title, books, state, statusLabel) {
  if (books.length === 0) return "";
  return `
    <section class="journey-shelf-category" aria-label="${title}">
      <h4>${title}</h4>
      <div class="journey-shelf-cards">
        ${books.map((book) => renderJourneyCard(book, state, statusLabel)).join("")}
      </div>
    </section>
  `;
}

function renderJourneyActions(book, state) {
  const reading = state.readingIds.includes(book.id);
  const upNext = state.upNextIds.includes(book.id);
  return `
    <div class="journey-recommendation-actions">
      ${renderViewBookButton(book)}
      <button type="button" class="journey-add-reading" data-reading="${escapeHtml(book.id)}" ${reading ? "disabled aria-pressed=\\"true\\"" : "aria-pressed=\\"false\\""}>${reading ? "Currently Reading ✓" : "Add to Reading"}</button>
      <button type="button" class="journey-add-upnext" data-upnext="${escapeHtml(book.id)}" ${upNext ? "disabled aria-pressed=\\"true\\"" : "aria-pressed=\\"false\\""}>${upNext ? "In Up Next ✓" : "Add to Up Next"}</button>
    </div>
  `;
}

function renderRecommendationCard(recommendation, label, work, state) {
  if (!work) return "";
  const title = getWorkMetadataValue(work, "title", state.completed);
  if (typeof title !== "string" || title.trim() === "") return "";
  return `
    <article class="journey-pick journey-pick-recommendation">
      <div class="journey-side-book">
        <div class="journey-side-book-spine"><strong>${escapeHtml(title)}</strong></div>
        <div class="journey-side-book-content">
          <span class="pick-status">${label}</span>
          ${renderJourneySeries(work, state.completed)}
          <p>${recommendationExplanation(recommendation)}</p>
          ${renderJourneyActions(work, state)}
        </div>
      </div>
    </article>
  `;
}

function renderStarterEntryCard(book, state) {
  const title = getWorkMetadataValue(book, "title", state.completed);
  if (typeof title !== "string" || title.trim() === "") return "";
  const teaser = getApprovedTeaser(book);
  const status = getStatus(book, state.completed);
  const canAdd = status === "unlocked";
  const reading = state.readingIds.includes(book.id);
  const upNext = state.upNextIds.includes(book.id);
  return `
    <article class="journey-pick journey-pick-starter">
      <div class="journey-side-book">
        <div class="journey-side-book-spine"><strong>${escapeHtml(title)}</strong></div>
        <div class="journey-side-book-content">
          <span class="pick-status">${escapeHtml(START_HERE_BOOK_LABELS[book.id] ?? "Starter")}</span>
          ${renderJourneySeries(book, state.completed)}
          ${teaser ? `<p>${escapeHtml(teaser)}</p>` : ""}
          <div class="journey-recommendation-actions">
            <button type="button" class="journey-pick-link" data-jump="${escapeHtml(book.id)}">View book</button>
            <button type="button" class="journey-add-reading" data-reading="${escapeHtml(book.id)}" ${!canAdd || reading ? "disabled" : ""}>${reading ? "Currently Reading ✓" : "Add to Reading"}</button>
            <button type="button" class="journey-add-upnext" data-upnext="${escapeHtml(book.id)}" ${!canAdd || upNext ? "disabled" : ""}>${upNext ? "In Up Next ✓" : "Add to Up Next"}</button>
          </div>
        </div>
      </div>
    </article>
  `;
}

function renderStarterEntryState(state, available) {
  const starterCards = START_HERE_BOOK_IDS
    .map((id) => available.get(id))
    .filter(Boolean)
    .map((book) => renderStarterEntryCard(book, state))
    .filter(Boolean);
  if (starterCards.length === 0) return "";
  return `
    <section class="journey-shelf-category journey-starter-entries" aria-label="Suggested starting points">
      <h4>Start your Cosmere journey</h4>
      <p class="journey-starter-intro">Choose an entry point that interests you. You can start reading now or save it to Up Next.</p>
      <div class="journey-shelf-cards">${starterCards.join("")}</div>
    </section>
  `;
}

/** Render reader-curated shelves and either starter entry points or eligible recommendations. */
export function renderJourneyContent(state, {
  books = BOOKS,
  recommendations = getReadingRecommendations(state.completed, {
    works: books,
    readingIds: state.readingIds,
    upNextIds: state.upNextIds,
  }),
} = {}) {
  const available = new Map(books.map((book) => [book.id, book]));
  const currentlyReading = state.readingIds
    .map((id) => available.get(id))
    .filter((book) => book && isMainProgressWork(book) && getStatus(book, state.completed) === "unlocked");
  const upNext = state.upNextIds
    .map((id) => available.get(id))
    .filter((book) => book && isMainProgressWork(book) && getStatus(book, state.completed) === "unlocked");

  const hasMainCompletion = state.completed.some((id) => isMainProgressWork(available.get(id)));
  const showStarterEntries = !hasMainCompletion && currentlyReading.length === 0;
  const recommendationCards = showStarterEntries ? [] : [
    recommendations.continueJourney
      ? renderRecommendationCard(recommendations.continueJourney, "Continue your journey", available.get(recommendations.continueJourney.workId), state)
      : "",
    recommendations.changeOfPace
      ? renderRecommendationCard(recommendations.changeOfPace, "Need a change of pace?", available.get(recommendations.changeOfPace.workId), state)
      : "",
  ].filter(Boolean);

  return [
    renderShelfCategory("Currently Reading", currentlyReading, state, "Currently reading"),
    renderShelfCategory("Up Next", upNext, state, "Up next"),
    showStarterEntries ? renderStarterEntryState(state, available) : "",
    recommendationCards.length
      ? `<section class="journey-shelf-category journey-recommendations" aria-label="Recommendations">
          <h4>Recommendations</h4>
          <div class="journey-shelf-cards">${recommendationCards.join("")}</div>
        </section>`
      : "",
  ].filter(Boolean).join("");
}

export function shouldShowPickUpHeader(state) {
  const isMainOrUnknown = (id) => {
    const work = BOOKS.find((book) => book.id === id);
    return !work || isMainProgressWork(work);
  };
  return state.completed.some(isMainOrUnknown) || state.readingIds.some(isMainOrUnknown);
}

let previousRecommendationIds = new Set();

export function renderQuickShelf(state, { highlightRecommendations = false } = {}) {
  const shelfPills = document.getElementById("shelf-pills");
  const shelfHeader = document.getElementById("quick-shelf-header");
  if (shelfHeader) shelfHeader.hidden = !shouldShowPickUpHeader(state);
  const stats = document.getElementById("journey-stats");
  const progress = getProgressSummary(state.completed);
  const extras = getExtrasProgressSummary(state.completed);
  const recommendations = getReadingRecommendations(state.completed, {
    readingIds: state.readingIds,
    upNextIds: state.upNextIds,
  });

  stats.innerHTML = [
    { label: "Read", value: progress.completed, className: "stat-read" },
    { label: "Ready", value: progress.unlocked, className: "stat-ready" },
    { label: "To unlock", value: progress.locked, className: "stat-locked" },
    { label: "Extras", value: `${extras.completed}/${extras.total}`, className: "stat-extras" },
  ].map((item) => `<div class="journey-stat ${item.className}"><strong>${item.value}</strong><span>${item.label}</span></div>`).join("");

  const recommendationIds = [
    recommendations.continueJourney?.workId,
    recommendations.changeOfPace?.workId,
  ].filter(Boolean);
  const hasNewRecommendation = highlightRecommendations
    && recommendationIds.some((id) => !previousRecommendationIds.has(id));

  shelfPills.innerHTML = renderJourneyContent(state, { recommendations });
  if (hasNewRecommendation) {
    const recommendationSection = shelfPills.querySelector(".journey-recommendations");
    if (recommendationSection) {
      recommendationSection.classList.remove("recommendations-new");
      void recommendationSection.offsetWidth;
      recommendationSection.classList.add("recommendations-new");
    }
    const announcement = document.getElementById("recommendation-announcement");
    if (announcement) {
      announcement.textContent = "";
      announcement.textContent = "New reading recommendations are available.";
    }
  }
  previousRecommendationIds = new Set(recommendationIds);
}
