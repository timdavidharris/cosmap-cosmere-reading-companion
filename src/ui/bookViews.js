import { COLLECTIONS, getCollectionsForWork, getStatus, getMissingPrereqs, getWorkMetadataValue, getWorkMeasurements, getWhyWaitOptions, getApprovedTeaser, hasMainCharacterRoster, getExtrasProgressSummary, isExtraWork, isMainProgressWork, getVisibleWorkRelationships, getVisibleWorkPrerequisites, getWorksRequiringPrerequisite, getWorkById, BOOKS } from "../lib/catalog.js";
import { escapeHtml } from "../lib/html.js";
import { getFilteredAndSortedBooks } from "../lib/filters.js";
import { getBookLengthDisplay, getBookLengthMeasurements, formatAudiobookRuntime } from "../lib/bookMeasurements.js";
import { START_HERE_BOOK_IDS, START_HERE_BOOK_LABELS } from "../lib/starterBooks.js";

export { START_HERE_BOOK_IDS, START_HERE_BOOK_LABELS };

const seenBookDogearIds = new Set();

function renderStartHereBadge(book) {
  const label = START_HERE_BOOK_LABELS[book.id];
  return label
    ? `<span class="badge badge-start-here">${escapeHtml(label)}</span>`
    : "";
}

export function formatPublicationDate(book, completedWorkIds = []) {
  const publicationDate = getWorkMetadataValue(book, "publicationDate", completedWorkIds);
  if (typeof publicationDate !== "string") return "";
  const precision = getWorkMetadataValue(book, "publicationDatePrecision", completedWorkIds);
  const date = new Date(`${publicationDate}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return "";
  const options = precision === "month"
    ? { month: "long", year: "numeric", timeZone: "UTC" }
    : { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" };
  return new Intl.DateTimeFormat("en", options).format(date);
}

export function getBookAccessibleLabel(book, completedWorkIds = []) {
  const title = getWorkMetadataValue(book, "title", completedWorkIds);
  return title ? `Mark ${title} read` : "Mark work read";
}

/** Shared, escaped teaser presentation for cards and the list/table view. */
export function renderBrowseCategories(book, completedWorkIds = []) {
  const categories = getWorkMetadataValue(book, "browseCategories", completedWorkIds);
  if (!Array.isArray(categories) || categories.length === 0) return "";
  return `<div class="browse-category-tags" aria-label="Browse categories">${categories
    .map((category) => `<span class="browse-category-tag">${escapeHtml(category)}</span>`)
    .join("")}</div>`;
}

export function renderSeriesMetadata(book, className = "book-series") {
  if (typeof book?.series !== "string" || book.series.trim() === "") return "";
  return `<div class="${className}" aria-label="Series: ${escapeHtml(book.series)}"><strong>Series:</strong> ${escapeHtml(book.series)}</div>`;
}

export function renderCollectionMetadata(book, collections = COLLECTIONS, className = "book-collections") {
  const memberships = getCollectionsForWork(book?.id, collections);
  if (memberships.length === 0) return "";
  const groups = new Map();
  for (const { title, membershipLabel } of memberships) {
    const label = typeof membershipLabel === "string" && membershipLabel.trim()
      ? membershipLabel
      : "Collections";
    if (!groups.has(label)) groups.set(label, []);
    groups.get(label).push(title);
  }
  return [...groups.entries()].map(([label, titles]) => {
    const titleList = titles.map(escapeHtml).join(", ");
    const accessibleTitleList = escapeHtml(titles.join(", "));
    return `<div class="${className}" aria-label="${escapeHtml(label)}: ${accessibleTitleList}"><strong>${escapeHtml(label)}:</strong> ${titleList}</div>`;
  }).join("");
}

export function renderWorkType(book, completedWorkIds = []) {
  const workType = getWorkMetadataValue(book, "workType", completedWorkIds);
  return typeof workType === "string"
    ? `<div class="work-type-label" aria-label="Work type: ${escapeHtml(workType)}">${escapeHtml(workType)}</div>`
    : "";
}

export function renderTeaser(book) {
  const teaser = getApprovedTeaser(book);
  return teaser ? `<p class="book-teaser">${escapeHtml(teaser)}</p>` : "";
}

function renderJourneyMiniBook(book, variant = "") {
  const title = book.title;
  const variantClass = variant ? ` ${variant}` : "";
  return `<button type="button" class="journey-mini-book${variantClass}" data-jump="${escapeHtml(book.id)}" aria-label="Open ${escapeHtml(title)}">
    <span class="journey-mini-book-spine"><strong>${escapeHtml(title)}</strong></span>
  </button>`;
}

const RELATIONSHIP_GROUPS = [
  { type: "required_prerequisite", label: "Required prerequisites" },
  { type: "recommended_context", label: "Recommended context" },
  { type: "related_work", label: "Related works" },
];

/**
 * Existing relationship names and jump targets use the shared visibility
 * boundary. Reverse required-for links use the catalog's narrowly scoped public
 * read path. Keep optional relationships distinct from required prerequisites.
 */
export function renderWorkRelationships(book, completedWorkIds = [], works = BOOKS) {
  const relationships = getVisibleWorkRelationships(book, completedWorkIds);
  const requiredFor = getWorksRequiringPrerequisite(book, works);
  if (relationships.length === 0 && requiredFor.length === 0) return "";

  const groups = RELATIONSHIP_GROUPS.map(({ type, label }) => {
    const targets = relationships
      .filter((relationship) => relationship.type === type)
      .map((relationship) => getWorkById(relationship.targetId))
      .filter(Boolean);
    if (targets.length === 0) return "";

    const heading = type === "recommended_context" ? `${label}:` : label;
    return `<div class="relationship-group">
      <strong>${heading}</strong>
      <ul>${targets.map((target) => (
        `<li>${renderJourneyMiniBook(target)}</li>`
      )).join("")}</ul>
    </div>`;
  }).join("");

  const requiredForGroup = requiredFor.length === 0 ? "" : `
    <div class="relationship-group required-for-group">
      <strong>Required for:</strong>
      <ul>${requiredFor.map((dependent) => (
        `<li>${renderJourneyMiniBook(dependent)}</li>`
      )).join("")}</ul>
    </div>`;

  return `<section class="work-relationships lore-box" aria-label="Reading connections">
    ${groups}
    ${requiredForGroup}
  </section>`;
}

/** Main-character disclosure is owned by the catalog access boundary. */
export function renderMainCharacters(book, completedWorkIds = []) {
  if (!hasMainCharacterRoster(book)) return "";
  const characters = getWorkMetadataValue(book, "mainCharacters", completedWorkIds);
  if (!Array.isArray(characters) || characters.length === 0) {
    return `<section class="main-characters chars-line">
      <strong>Characters hidden</strong>
      <p>Mark this book as read to reveal its main characters.</p>
    </section>`;
  }

  return `<section class="main-characters chars-line">
    <strong>Main characters</strong>
    <p class="main-character-list">${characters.map(escapeHtml).join(", ")}</p>
  </section>`;
}

// Keep the legacy copy and placement for locked work details.
export function renderWhyWait(book, completedWorkIds = [], { includeHeading = true } = {}) {
  const hints = getWhyWaitOptions(book, completedWorkIds);
  if (!Array.isArray(hints) || hints.length === 0) {
    return '<p class="why-empty">Details unlock when this book is ready.</p>';
  }

  const heading = includeHeading ? "<strong>Why wait?</strong>" : "";
  return `<div class="chars-line">${heading}<ul class="why-list">${hints
    .map((hint) => `<li>${escapeHtml(hint)}</li>`)
    .join("")}</ul></div>`;
}

export function renderPrerequisitePills(missing, visible = true) {
  if (!visible) {
    return '<span class="why-empty">Prerequisite details appear after this work is read.</span>';
  }
  if (missing.length === 0) {
    return '<span class="ready-note">Ready now</span>';
  }

  const pills = missing.map((book) =>
    `${renderJourneyMiniBook(book)}`
  ).join("");

  return `<div class="prereq-pills">${pills}</div>`;
}

export function renderCardPrerequisiteSection(book, status, missing, completedWorkIds = []) {
  if (status !== "locked") return "";

  const hasMissingPrerequisites = Array.isArray(missing) && missing.length > 0;
  const hints = getWhyWaitOptions(book, completedWorkIds);
  const hasWhyWaitGuidance = Array.isArray(hints) && hints.length > 0;
  if (!hasMissingPrerequisites && !hasWhyWaitGuidance) return "";

  return `
    <div class="lore-box">
      <strong>Required prerequisites</strong>
      ${renderPrerequisitePills(missing)}
      ${renderWhyWait(book, completedWorkIds)}
    </div>
  `;
}

function shelfActions(book, status, state) {
  if (status !== "unlocked") return "";
  const reading = state.readingIds.includes(book.id);
  const upNext = state.upNextIds.includes(book.id);
  return `<div class="shelf-actions">
    <button type="button" class="mini-btn ${reading ? "on" : ""}" data-reading="${book.id}" aria-pressed="${reading}">${reading ? "Reading ✓" : "Mark reading"}</button>
    <button type="button" class="mini-btn ${upNext ? "on" : ""}" data-upnext="${book.id}" aria-pressed="${upNext}">${upNext ? "Up next ✓" : "Mark up next"}</button>
  </div>`;
}

function statusLabel(book, status, state) {
  if (status === "completed") return '<span class="badge badge-completed">Read</span>';
  if (state.readingIds.includes(book.id)) return '<span class="badge badge-reading">Currently reading</span>';
  if (state.upNextIds.includes(book.id)) return '<span class="badge badge-upnext">Up next</span>';
  if (status === "locked") return '<span class="badge badge-locked">Locked</span>';
  return '<span class="badge badge-unlocked">Ready to read</span>';
}

function getReadingStatusValue(book, status, state) {
  if (status === "completed") return "read";
  if (state.readingIds.includes(book.id)) return "reading";
  if (state.upNextIds.includes(book.id)) return "upnext";
  return "";
}

/** A single accessible status control, presented as a bookmark at the top of the cover. */
function renderStatusBookmark(book, status, state) {
  const value = getReadingStatusValue(book, status, state);
  const title = getWorkMetadataValue(book, "title", state.completed) ?? "this work";
  const statusLabel = value === "read" ? "Read"
    : value === "reading" ? "Currently Reading"
      : value === "upnext" ? "Up Next" : "Choose Status";
  const statusClass = value ? `is-${value}` : status === "locked" ? "is-locked" : "";

  return `<button type="button" class="book-status-bookmark ${statusClass}"
    data-book-status="${escapeHtml(book.id)}"
    aria-label="Change reading status for ${escapeHtml(title)}"
    aria-haspopup="dialog" aria-controls="reading-status-modal">
    <span class="book-status-label">${statusLabel}</span>
  </button>`;
}

function renderTitlePageSpineGroup(label, targets, variant = "") {
  if (!Array.isArray(targets) || targets.length === 0) return "";
  return `<section class="title-page-relationship">
    <h5>${escapeHtml(label)}</h5>
    <ul>${targets.map((target) => `<li>${renderJourneyMiniBook(target, variant)}</li>`).join("")}</ul>
  </section>`;
}

function renderTitlePage(book, state, works, _collections, status, {
  includeCharacters = true,
} = {}) {
  const title = getWorkMetadataValue(book, "title", state.completed) ?? book.title;
  const category = getWorkMetadataValue(book, "workType", state.completed);
  const publicationDate = formatPublicationDate(book, state.completed);
  const measurements = getBookLengthMeasurements(
    { measurements: getWorkMeasurements(book, state.completed) },
    state.bookLengthDisplay,
  );
  const lengthItems = [
    measurements.pages
      ? `<span class="title-page-length-item">${measurements.pages.value.toLocaleString("en-US")} pages</span>`
      : "",
    measurements.audio
      ? `<span class="title-page-length-item">${escapeHtml(formatAudiobookRuntime(measurements.audio.hours, measurements.audio.approximate))} audiobook</span>`
      : "",
  ].filter(Boolean);
  const lengthMarkup = lengthItems.length
    ? `<p class="title-page-length">${lengthItems.join('<span class="title-page-separator" aria-hidden="true">·</span>')}</p>`
    : "";
  const categoryMarkup = [
    category ? `<p class="title-page-category">${escapeHtml(category)}</p>` : "",
    renderBrowseCategories(book, state.completed),
  ].filter(Boolean).join("");

  const prerequisites = getVisibleWorkPrerequisites(book);
  const whyWaitHints = status === "locked" ? getWhyWaitOptions(book, state.completed) : [];
  const whyWait = whyWaitHints.length
    ? `<div class="title-page-why-wait"><strong>Why wait?</strong><p>${whyWaitHints.map(escapeHtml).join(" · ")}</p></div>`
    : "";
  const readFirst = renderTitlePageSpineGroup("Read first", prerequisites)
    || (whyWait ? `<section class="title-page-relationship"><h5>Read first</h5></section>` : "");
  const enrichedBy = getVisibleWorkRelationships(book, state.completed)
    .filter((relationship) => relationship.type === "recommended_context")
    .map((relationship) => getWorkById(relationship.targetId))
    .filter(Boolean);
  const relatedWorks = getVisibleWorkRelationships(book, state.completed)
    .filter((relationship) => relationship.type === "related_work")
    .map((relationship) => getWorkById(relationship.targetId))
    .filter(Boolean);
  const requiredFor = getWorksRequiringPrerequisite(book, works);
  const relationships = [
    readFirst ? readFirst.replace("</section>", `${whyWait}</section>`) : "",
    renderTitlePageSpineGroup("Enriched by", enrichedBy, "is-recommended"),
    renderTitlePageSpineGroup("Related works", relatedWorks, "is-related"),
    renderTitlePageSpineGroup("Opens the way to", requiredFor),
  ].filter(Boolean).join("");
  const characters = includeCharacters ? renderMainCharacters(book, state.completed) : "";
  const pageId = `book-title-page-${escapeHtml(book.id)}`;

  return `<section class="book-title-page" id="${pageId}" aria-label="Book details for ${escapeHtml(title)}" aria-labelledby="${pageId}-title" inert>
    <div class="book-title-page-inner">
      <header class="book-title-page-heading">
        <h4 class="book-title-page-title" id="${pageId}-title" tabindex="-1">${escapeHtml(title)}</h4>
        <span class="title-page-ornament" aria-hidden="true">✦</span>
        ${categoryMarkup}
        ${publicationDate ? `<p class="title-page-publication">Published ${escapeHtml(publicationDate)}</p>` : ""}
        ${lengthMarkup}
      </header>
      ${relationships ? `<div class="title-page-relationships">${relationships}</div>` : ""}
      ${characters}
    </div>
    <button type="button" class="book-title-page-close" data-close-book-details aria-label="Close details for ${escapeHtml(title)}">
      <span class="book-fold-label">Close book details</span>
      <span class="book-fold-visible" aria-hidden="true">Close</span>
    </button>
  </section>`;
}

function renderBookCover(book, state, {
  status,
  title = book.title,
  coverClass = "",
  details = "",
  teaser = "",
  startHere = "",
  collections = COLLECTIONS,
} = {}) {
  const world = getWorkMetadataValue(book, "world", state.completed) ?? book.world ?? "";
  const coverMetadata = [
    renderSeriesMetadata(book, "book-cover-series"),
    renderWorkType(book, state.completed),
    world ? `<div class="book-cover-world" aria-label="Planet: ${escapeHtml(world)}"><strong>Planet:</strong> ${escapeHtml(world)}</div>` : "",
    renderCollectionMetadata(book, collections, "book-cover-collections"),
  ].filter(Boolean).join("");
  const lockIndicator = status === "locked"
    ? '<button class="book-lock-clasp" type="button" aria-label="Locked" title="Locked"><svg class="book-lock-padlock" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="4.5" y="10" width="15" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.25"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"/><circle cx="12" cy="15" r=".85" fill="currentColor"/><path d="M12 16v2" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/></svg></button>'
    : "";

  const pageId = `book-title-page-${escapeHtml(book.id)}`;
  const showIntroLift = !seenBookDogearIds.has(book.id);
  seenBookDogearIds.add(book.id);
  const dogear = `<button type="button" class="book-cover-dogear${showIntroLift ? " has-intro-lift" : ""}"
    data-open-book-details aria-label="Open details for ${escapeHtml(title)}"
    aria-expanded="false" aria-controls="${pageId}">
    <span class="book-fold-label">Open book details</span>
  </button>`;
  return `<div class="book-opening" data-book-opening="${escapeHtml(book.id)}">
    <div class="book-opening-stage">
      ${details}
      <div class="book-cover-stack">
        <div class="book-cover-back" aria-hidden="true"></div>
        <div class="book-cover-paper" aria-hidden="true"></div>
        <div class="book-cover-paper book-cover-paper-second" aria-hidden="true"></div>
        <div class="book-cover-paper book-cover-paper-third" aria-hidden="true"></div>
        <div class="book-cover-paper book-cover-paper-fourth" aria-hidden="true"></div>
        <div class="book-cover ${coverClass}${status === "locked" ? " has-lock-clasp" : ""}">
          <div class="book-cover-content">
            <h3 class="book-title">${escapeHtml(title)}</h3>
            ${startHere ? `<div class="book-cover-start-here">${startHere}</div>` : ""}
            ${coverMetadata}
            ${teaser}
          </div>
          ${renderStatusBookmark(book, status, state)}
          ${lockIndicator}
          ${dogear}
        </div>
      </div>
    </div>
  </div>`;
}

function renderBookLength(book, state) {
  const measurements = getWorkMeasurements(book, state.completed);
  const display = getBookLengthDisplay({ measurements }, state.bookLengthDisplay);
  if (!display) return "";
  return `<span class="book-length" title="${escapeHtml(display.title)}" aria-label="Book length: ${escapeHtml(display.text)}">${escapeHtml(display.text)}</span>`;
}

function renderExtraPrerequisites(work, status, completedWorkIds = []) {
  if (status !== "locked") return "";
  const missing = getMissingPrereqs(work, completedWorkIds);
  if (missing.length === 0) return "";
  return `
    <div class="lore-box extra-work-prerequisites">
      <strong>Required prerequisites</strong>
      ${renderPrerequisitePills(missing)}
    </div>
  `;
}

function renderExtrasLibrary(state, books = BOOKS, collections = COLLECTIONS) {
  const container = document.getElementById("extras-area");
  if (!container) return;
  const wasOpen = container.querySelector?.(".extras-library")?.open === true;

  const extras = books.filter(isExtraWork).sort((a, b) => {
    const essayOrder = Number(a.workType === "Essay") - Number(b.workType === "Essay");
    return essayOrder || a.browseOrder - b.browseOrder;
  });
  if (extras.length === 0) {
    container.innerHTML = "";
    return;
  }

  const progress = getExtrasProgressSummary(state.completed);
  const cards = extras.map((work) => {
    const status = getStatus(work, state.completed);
    const cardClass = status === "completed" ? "status-completed" : `status-${status}`;

    const details = renderTitlePage(work, state, books, collections, status, {
      includeCharacters: false,
    });
    return `
      <li class="extra-work-row">
        <article class="book-card extra-work-card ${cardClass}" id="book-${escapeHtml(work.id)}">
          ${renderBookCover(work, state, {
            status,
            title: work.title,
            coverClass: "extra-work-cover",
            details,
            collections,
          })}
        </article>
      </li>
    `;
  }).join("");

  container.innerHTML = `
    <details class="extras-library" ${wasOpen ? "open" : ""}>
      <summary>
        <span class="extras-library-title">Extras &amp; System Essays</span>
        <span class="extras-library-progress">${progress.completed} of ${progress.total} complete</span>
      </summary>
      <p class="extras-library-description">Supplementary stories and system essays, tracked separately from your main reading progress.</p>
      <ul class="extras-library-list">${cards}</ul>
    </details>
  `;
}

export function renderContent(state, books = BOOKS, collections = COLLECTIONS) {
  const container = document.getElementById("content-area");
  const mainWorks = books.filter(isMainProgressWork);
  renderExtrasLibrary(state, books, collections);
  const list = getFilteredAndSortedBooks(state, mainWorks, collections);
  const summary = document.getElementById("results-summary");
  if (summary) summary.textContent = `${list.length} of ${mainWorks.length} books`;

  if (state.viewMode === "timeline") {
    const history = state.completed
      .map((id) => mainWorks.find((book) => book.id === id))
      .filter(Boolean);
    if (summary) summary.textContent = `${history.length} completed work${history.length === 1 ? "" : "s"}`;

    if (history.length === 0) {
      container.innerHTML = `<div class="empty-state"><strong>No completed works yet</strong><p>When you mark a work as read, it will appear here. This is your personal reading history, not publication order or in-world chronology.</p></div>`;
      return;
    }

    const entries = history.map((book, index) => {
      const title = escapeHtml(book.title);
      const id = escapeHtml(book.id);
      return `
        <li class="reading-timeline-item">
          <div class="reading-timeline-position" aria-label="Reading position ${index + 1}">${index + 1}</div>
          <div class="reading-timeline-entry">
            <button type="button" class="journey-side-book" data-jump="${id}" aria-label="View ${title}">
              <span class="journey-side-book-spine"><strong>${title}</strong></span>
            </button>
            <div class="reading-timeline-meta">
              <span class="pick-status">Read · position ${index + 1}</span>
              <div class="reading-timeline-actions" aria-label="Reorder ${title}">
                <button type="button" class="timeline-move-btn" data-history-move="${id}" data-direction="earlier" aria-label="Move ${title} up from position ${index + 1}" ${index === 0 ? "disabled" : ""}>Move up</button>
                <button type="button" class="timeline-move-btn" data-history-move="${id}" data-direction="later" aria-label="Move ${title} down from position ${index + 1}" ${index === history.length - 1 ? "disabled" : ""}>Move down</button>
              </div>
            </div>
          </div>
        </li>
      `;
    }).join("");

    container.innerHTML = `
      <section class="reading-timeline" aria-labelledby="reading-timeline-title">
        <div class="reading-timeline-heading">
          <h3 id="reading-timeline-title">Your personal reading history</h3>
          <p>Earliest read to most recently read. This is not publication order or in-world chronology.</p>
        </div>
        <ol class="reading-timeline-list">${entries}</ol>
      </section>
    `;
    return;
  }

  if (list.length === 0) {
    container.innerHTML = `<div class="empty-state"><strong>No main works found</strong><p>Try another search, switch reading-status tabs, or adjust your filters.</p></div>`;
    return;
  }

  if (state.viewMode === "list") {
    const rows = list.map((book) => {
      const status = getStatus(book, state.completed);
      const missing = getMissingPrereqs(book, state.completed);
      const prereqHtml = renderPrerequisitePills(missing);
      const whyWaitHtml = status === "locked"
        ? renderWhyWait(book, state.completed, { includeHeading: false })
        : "";
      const relationshipsHtml = renderWorkRelationships(book, state.completed, books);

      return `
        <tr id="book-${book.id}" class="${status === "completed" ? "row-completed" : ""}">
          <td><input type="checkbox" data-toggle="${book.id}" ${status === "completed" ? "checked" : ""} aria-label="${escapeHtml(getBookAccessibleLabel(book, state.completed))}" /></td>
          <td><strong>${escapeHtml(book.title)}</strong>${renderSeriesMetadata(book, "table-series")}${renderCollectionMetadata(book, collections, "table-collections")}${renderWorkType(book, state.completed)}</td>
          <td class="teaser-cell">${renderTeaser(book)}</td>
          <td>${statusLabel(book, status, state)}${renderStartHereBadge(book)}${shelfActions(book, status, state)}</td>
          <td>${escapeHtml(book.world)}</td>
          <td>${renderBookLength(book, state)}</td>
          <td>${formatPublicationDate(book)}</td>
          <td>${renderBrowseCategories(book, state.completed)}</td>
          <td>${prereqHtml}</td>
          <td>${relationshipsHtml}</td>
          <td class="why-wait-cell">${whyWaitHtml}</td>
          <td>${renderMainCharacters(book, state.completed)}</td>
        </tr>
      `;
    }).join("");

    container.innerHTML = `
      <div class="list-table-wrap">
        <table>
          <thead><tr><th>Read</th><th>Book</th><th>Teaser</th><th>Status</th><th>World</th><th>Length</th><th>Published</th><th>Browse categories</th><th>Prerequisites</th><th>Reading connections</th><th>Why wait?</th><th>Main characters</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
    return;
  }

  const cardsHtml = list.map((book) => {
    const status = getStatus(book, state.completed);
    const isReading = status !== "completed" && state.readingIds.includes(book.id);
    const isUpNext = status !== "completed" && state.upNextIds.includes(book.id);
    const cardClass = isReading ? "status-reading" : isUpNext ? "status-upnext" : `status-${status}`;
    const details = renderTitlePage(book, state, books, collections, status);

    return `
      <article class="book-card ${cardClass}" id="book-${escapeHtml(book.id)}">
        ${renderBookCover(book, state, {
          status,
          title: book.title,
          startHere: renderStartHereBadge(book),
          teaser: renderTeaser(book),
          details,
          collections,
        })}
      </article>
    `;
  }).join("");

  container.innerHTML = `<div class="cards-grid">${cardsHtml}</div>`;
}
