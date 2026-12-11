import {
  getStatus,
  getMissingPrereqs,
  getWorkMetadataValue,
  getVisiblePublicationContentsForWork,
  getRecordedPublicationFormats,
  getRecordedAccessMedia,
  getVisiblePublicationMeasurements,
  BOOKS,
} from "../lib/catalog.js";
import { escapeHtml } from "../lib/html.js";
import { getFilteredAndSortedBooks } from "../lib/filters.js";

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

export function renderPublicationInfo(book, completedWorkIds = [], publications) {
  const inclusions = getVisiblePublicationContentsForWork(book, completedWorkIds, publications);
  const formats = getRecordedPublicationFormats(book, completedWorkIds, publications);
  const accessMedia = getRecordedAccessMedia(book, completedWorkIds, publications);
  const measurements = getVisiblePublicationMeasurements(book, completedWorkIds, publications);
  if (inclusions.length === 0 && formats.length === 0 && accessMedia.length === 0 && measurements.length === 0) return "";
  const inclusionHtml = inclusions.length
    ? '<div><strong>Also included in:</strong> ' + inclusions.map((item) => {
      const contents = Array.isArray(item.contents)
        ? ' <span>(contains: ' + item.contents.map(escapeHtml).join(", ") + ')</span>'
        : "";
      return escapeHtml(item.title) + contents;
    }).join("; ") + '</div>'
    : "";
  const formatHtml = formats.length
    ? `<div><strong>Recorded formats:</strong> ${formats.map(escapeHtml).join(", ")}</div>`
    : "";
  const accessHtml = accessMedia.length
    ? `<div><strong>Access media:</strong> ${accessMedia.map(escapeHtml).join(", ")}</div>`
    : "";
  const labels = {
    print_pages: "Print length",
    standard_audiobook_runtime: "Audiobook",
    dramatized_audio_runtime: "Dramatized audio",
  };
  const measurementHtml = measurements.map((item) => {
    const value = item.type === "print_pages" ? `${item.value} pages` : `${item.value} hours`;
    const basis = item.basis === "section" ? `section: ${item.basisLabel}` : item.basis;
    return `<div><strong>${escapeHtml(labels[item.type] ?? "Measurement")}:</strong> ${escapeHtml(value)} <span>— ${escapeHtml(item.publicationTitle)} (${escapeHtml(basis)})</span></div>`;
  }).join("");
  return `<div class="publication-info">${inclusionHtml}${formatHtml}${accessHtml}${measurementHtml}</div>`;
}

export function getBookAccessibleLabel(book, completedWorkIds = []) {
  const title = getWorkMetadataValue(book, "title", completedWorkIds);
  return title ? `Mark ${title} read` : "Mark work read";
}

// Keep the legacy copy and placement for locked work details.
export function renderWhyWait(book, completedWorkIds = []) {
  const hints = getWorkMetadataValue(book, "unlockHints", completedWorkIds);
  if (!Array.isArray(hints) || hints.length === 0) {
    return '<p class="why-empty">Details unlock when this book is ready.</p>';
  }

  return `<div class="chars-line"><strong>Why wait?</strong><ul class="why-list">${hints
    .map((hint) => `<li>${escapeHtml(hint)}</li>`)
    .join("")}</ul></div>`;
}

export function renderListTieInsCell(book, status, completedWorkIds = []) {
  const crossovers = getWorkMetadataValue(book, "crossovers", completedWorkIds);
  return status === "locked"
    ? renderWhyWait(book, completedWorkIds)
    : (crossovers === undefined ? "" : escapeHtml(crossovers));
}

export function renderPrerequisitePills(missing, visible = true) {
  if (!visible) {
    return '<span class="why-empty">Prerequisite details appear after this work is read.</span>';
  }
  if (missing.length === 0) {
    return '<span class="ready-note">Ready now</span>';
  }

  const pills = missing.map((book) =>
    `<button type="button" class="prereq-pill" data-jump="${escapeHtml(book.id)}">${escapeHtml(book.title)}</button>`
  ).join("");

  return `<div class="prereq-pills">${pills}</div>`;
}

export function renderCardLoreSection(book, status, missing, completedWorkIds = []) {
  if (status === "locked") {
    return `
      <div class="lore-box">
        <strong>Requires Groundwork From:</strong>
        ${renderPrerequisitePills(missing)}
        ${renderWhyWait(book, completedWorkIds)}
      </div>
    `;
  }

  const crossovers = getWorkMetadataValue(book, "crossovers", completedWorkIds);
  const keyCharacters = getWorkMetadataValue(book, "keyCharacters", completedWorkIds);
  if (crossovers === undefined && keyCharacters === undefined) return "";

  return `
    <div class="lore-box">
      <strong>Cosmere connections</strong>
      <div>${escapeHtml(crossovers ?? "")}</div>
      <div class="chars-line"><strong>Key entities:</strong> ${(Array.isArray(keyCharacters) ? keyCharacters : []).map(escapeHtml).join(", ")}</div>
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

export function renderContent(state) {
  const container = document.getElementById("content-area");
  const list = getFilteredAndSortedBooks(state);
  const summary = document.getElementById("results-summary");
  if (summary) summary.textContent = `${list.length} of ${BOOKS.length} books`;

  if (list.length === 0) {
    container.innerHTML = `<div class="empty-state"><strong>No books found</strong><p>Try another search, switch reading-status tabs, or adjust your filters.</p></div>`;
    return;
  }

  if (state.viewMode === "list") {
    const rows = list.map((book) => {
      const status = getStatus(book, state.completed);
      const missing = getMissingPrereqs(book, state.completed);
      const prereqHtml = renderPrerequisitePills(missing);

      return `
        <tr id="book-${book.id}" class="${status === "completed" ? "row-completed" : ""}">
          <td><input type="checkbox" data-toggle="${book.id}" ${status === "completed" ? "checked" : ""} aria-label="${escapeHtml(getBookAccessibleLabel(book, state.completed))}" /></td>
          <td><strong>${escapeHtml(getWorkMetadataValue(book, "title", state.completed) ?? "")}</strong><div class="table-series">${escapeHtml(getWorkMetadataValue(book, "series", state.completed) ?? "")}</div></td>
          <td>${statusLabel(book, status, state)}${shelfActions(book, status, state)}</td>
          <td>${escapeHtml(getWorkMetadataValue(book, "world", state.completed) ?? "")}</td>
          <td>${escapeHtml(getWorkMetadataValue(book, "length", state.completed) ?? "")}</td>
          <td>${renderPublicationInfo(book, state.completed)}</td>
          <td>${formatPublicationDate(book, state.completed)}</td>
          <td>${prereqHtml}</td>
          <td class="tie-in-cell">${renderListTieInsCell(book, status, state.completed)}</td>
        </tr>
      `;
    }).join("");

    container.innerHTML = `
      <div class="list-table-wrap">
        <table>
          <thead><tr><th>Read</th><th>Book</th><th>Status</th><th>World</th><th>Length</th><th>Publications</th><th>Published</th><th>Prerequisites</th><th>Connections / Why wait?</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
    return;
  }

  const cardsHtml = list.map((book) => {
    const status = getStatus(book, state.completed);
    const missing = getMissingPrereqs(book, state.completed);
    const isReading = status !== "completed" && state.readingIds.includes(book.id);
    const isUpNext = status !== "completed" && state.upNextIds.includes(book.id);
    const cardClass = isReading ? "status-reading" : isUpNext ? "status-upnext" : `status-${status}`;
    const loreSection = renderCardLoreSection(book, status, missing, state.completed);

    return `
      <article class="book-card ${cardClass}" id="book-${book.id}">
        <div class="book-card-main">
          <div class="card-top">
            <div class="book-heading">
              <div class="badges">${statusLabel(book, status, state)}<span class="badge badge-world">${escapeHtml(getWorkMetadataValue(book, "world", state.completed) ?? "")}</span></div>
              <h3 class="book-title">${escapeHtml(getWorkMetadataValue(book, "title", state.completed) ?? "")}</h3>
              <div class="book-series">${escapeHtml(getWorkMetadataValue(book, "series", state.completed) ?? "")}</div>
            </div>
            <label class="check-label">
              <input type="checkbox" data-toggle="${book.id}" ${status === "completed" ? "checked" : ""} aria-label="${escapeHtml(getBookAccessibleLabel(book, state.completed))}" />
              <span>Read</span>
            </label>
          </div>
          <div class="meta-line"><span>${escapeHtml(getWorkMetadataValue(book, "length", state.completed) ?? "")}</span><span>${formatPublicationDate(book, state.completed)}</span></div>
          ${shelfActions(book, status, state)}
        </div>
        <details class="book-details">
          <summary>Book details <span aria-hidden="true">＋</span></summary>
          <div class="book-details-content">
            <div class="mood-tags">${(getWorkMetadataValue(book, "moods", state.completed) ?? []).map((mood) => `<span class="mood-tag">${escapeHtml(mood)}</span>`).join("")}</div>
            ${renderPublicationInfo(book, state.completed)}
            ${loreSection}
          </div>
        </details>
      </article>
    `;
  }).join("");

  container.innerHTML = `<div class="cards-grid">${cardsHtml}</div>`;
}
