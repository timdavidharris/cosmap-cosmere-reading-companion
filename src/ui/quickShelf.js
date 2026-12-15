import { BOOKS, getStatus, getProgressSummary, getWorkMetadataValue } from "../lib/catalog.js";
import { getReadingRecommendations } from "../lib/recommendations.js";
import { escapeHtml } from "../lib/html.js";

export function renderJourneySeries(book, completedWorkIds = []) {
  const series = getWorkMetadataValue(book, "series", completedWorkIds);
  if (typeof series !== "string" || series.trim() === "") return "";
  return `<span class="pick-series">${escapeHtml(series)}</span>`;
}

function renderJourneyCard(book, state, statusLabel) {
  const title = getWorkMetadataValue(book, "title", state.completed);
  if (typeof title !== "string" || title.trim() === "") return "";
  return `
    <article class="journey-pick journey-pick-shelf">
      <span class="pick-status">${statusLabel}</span>
      <strong>${escapeHtml(title)}</strong>
      ${renderJourneySeries(book, state.completed)}
      <button type="button" class="journey-pick-link" data-jump="${escapeHtml(book.id)}">View book</button>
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

function recommendationExplanation(recommendation) {
  if (recommendation.basis === "same-series") return "A ready-to-read next step in the same series.";
  if (recommendation.basis === "same-world") return "Another ready-to-read work from the same world.";
  if (recommendation.meaningfullyDifferentLength) {
    return "Explore a different world with a contrasting reading length.";
  }
  return "Explore a different world for a change of setting.";
}

function renderRecommendationCard(recommendation, label, work, state) {
  const title = getWorkMetadataValue(work, "title", state.completed);
  if (typeof title !== "string" || title.trim() === "") return "";
  return `
    <article class="journey-pick journey-pick-recommendation">
      <span class="pick-status">${label}</span>
      <strong>${escapeHtml(title)}</strong>
      ${renderJourneySeries(work, state.completed)}
      <p>${recommendationExplanation(recommendation)}</p>
      <div class="journey-recommendation-actions">
        <button type="button" class="journey-pick-link" data-jump="${escapeHtml(work.id)}">View book</button>
        <button type="button" class="journey-add-upnext" data-upnext="${escapeHtml(work.id)}" aria-label="Add ${escapeHtml(title)} to Up Next">Add to Up Next</button>
      </div>
    </article>
  `;
}

/** Render only the reader-curated shelves and eligible recommendations. */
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
    .filter((book) => book && getStatus(book, state.completed) === "unlocked");
  const upNext = state.upNextIds
    .map((id) => available.get(id))
    .filter((book) => book && getStatus(book, state.completed) === "unlocked");

  const recommendationCards = [
    recommendations.continueJourney
      ? renderRecommendationCard(
        recommendations.continueJourney,
        "Continue your journey",
        available.get(recommendations.continueJourney.workId),
        state,
      )
      : "",
    recommendations.changeOfPace
      ? renderRecommendationCard(
        recommendations.changeOfPace,
        "Need a change of pace?",
        available.get(recommendations.changeOfPace.workId),
        state,
      )
      : "",
  ].filter(Boolean);

  return [
    renderShelfCategory("Currently reading", currentlyReading, state, "Currently reading"),
    renderShelfCategory("Up next", upNext, state, "Up next"),
    recommendationCards.length
      ? `<section class="journey-shelf-category journey-recommendations" aria-label="Recommendations">
          <h4>Recommendations</h4>
          <div class="journey-shelf-cards">${recommendationCards.join("")}</div>
        </section>`
      : "",
  ].filter(Boolean).join("");
}

let previousRecommendationIds = new Set();

export function renderQuickShelf(state, { highlightRecommendations = false } = {}) {
  const shelfPills = document.getElementById("shelf-pills");
  const stats = document.getElementById("journey-stats");
  const progress = getProgressSummary(state.completed);
  const recommendations = getReadingRecommendations(state.completed, {
    readingIds: state.readingIds,
    upNextIds: state.upNextIds,
  });

  stats.innerHTML = [
    { label: "Read", value: progress.completed, className: "stat-read" },
    { label: "Ready", value: progress.unlocked, className: "stat-ready" },
    { label: "To unlock", value: progress.locked, className: "stat-locked" },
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
    if (announcement) announcement.textContent = "New reading recommendations are available.";
  }
  previousRecommendationIds = new Set(recommendationIds);
}
