import { getStatus, getMissingPrereqs } from "../lib/progress.js";
import { getFilteredAndSortedBooks } from "../lib/filters.js";

export function formatPublicationDate(book) {
  const date = new Date(`${book.publicationDate}T00:00:00Z`);
  const options = book.publicationDatePrecision === "month"
    ? { month: "long", year: "numeric", timeZone: "UTC" }
    : { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" };
  return new Intl.DateTimeFormat("en", options).format(date);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);
}

// Shared locked-book rendering keeps card and list views spoiler-safe.
export function renderWhyWait(book) {
  const hints = Array.isArray(book.unlockHints) ? book.unlockHints : [];
  if (hints.length === 0) {
    return '<p class="why-empty">Details unlock when this book is ready.</p>';
  }

  return `<div class="chars-line"><strong>Why wait?</strong><ul class="why-list">${hints
    .map((hint) => `<li>${escapeHtml(hint)}</li>`)
    .join("")}</ul></div>`;
}

export function renderListTieInsCell(book, status) {
  return status === "locked"
    ? renderWhyWait(book)
    : book.crossovers;
}

export function renderCardLoreSection(book, status, missing) {
  if (status === "locked") {
    return `
      <div class="lore-box">
        <strong>Requires Groundwork From:</strong>
        <div class="prereq-pills">
          ${missing.map((m) => `<button type="button" class="prereq-pill" data-jump="${m.id}">→ ${m.title}</button>`).join("")}
        </div>
        ${renderWhyWait(book)}
      </div>
    `;
  }

  return `
    <div class="lore-box">
      <strong>Cosmere Tie-Ins &amp; Groundwork</strong>
      <div>${book.crossovers}</div>
      <div class="chars-line"><strong>Key Entities:</strong> ${book.keyCharacters.join(", ")}</div>
    </div>
  `;
}

// "Mark reading" / "Mark up next" buttons, shown only for books that are unlocked.
function shelfActions(b, st, state) {
  if (st !== "unlocked") return "";
  const reading = state.readingIds.includes(b.id);
  const upNext = state.upNextIds.includes(b.id);
  return `<div class="shelf-actions">
    <button type="button" class="mini-btn ${reading ? "on" : ""}" data-reading="${b.id}" aria-pressed="${reading}">${reading ? "📖 Reading ✓" : "📖 Mark reading"}</button>
    <button type="button" class="mini-btn ${upNext ? "on" : ""}" data-upnext="${b.id}" aria-pressed="${upNext}">${upNext ? "⏭ Up next ✓" : "⏭ Mark up next"}</button>
  </div>`;
}

export function renderContent(state) {
  const container = document.getElementById("content-area");
  const list = getFilteredAndSortedBooks(state);

  if (list.length === 0) {
    container.innerHTML = `<div class="empty-state">No books match your current tab and filter combination. Try switching tabs or clearing filters.</div>`;
    return;
  }

  if (state.viewMode === "list") {
    const rows = list.map(b => {
      const st = getStatus(b, state.completed);
      const missing = getMissingPrereqs(b, state.completed);
      let statusBadge = `<span class="badge badge-unlocked">Unlocked</span>`;
      if (st === "completed") statusBadge = `<span class="badge badge-completed">Completed</span>`;
      else if (state.readingIds.includes(b.id)) statusBadge = `<span class="badge badge-reading">Reading</span>`;
      else if (state.upNextIds.includes(b.id)) statusBadge = `<span class="badge badge-upnext">Up Next</span>`;
      else if (st === "locked") statusBadge = `<span class="badge badge-locked">Locked</span>`;

      const prereqHtml = missing.length > 0
        ? `<div class="prereq-pills">${missing.map(m => `<button type="button" class="prereq-pill" data-jump="${m.id}">→ ${m.title}</button>`).join("")}</div>`
        : `<span style="color: var(--text-muted); font-size: 0.8rem;">Ready now</span>`;

      return `
        <tr id="book-${b.id}" class="${st === "completed" ? "row-completed" : ""}">
          <td>
            <input type="checkbox" data-toggle="${b.id}" ${st === "completed" ? "checked" : ""} aria-label="Mark ${b.title} read" />
          </td>
          <td>${b.startingPathOrder ?? "Explore freely"}</td>
          <td>${b.chronoOrder}</td>
          <td>
            <strong>${b.title}</strong>
            <div style="font-size: 0.78rem; color: var(--text-muted);">${b.series}</div>
          </td>
          <td>${statusBadge}${shelfActions(b, st, state)}</td>
          <td>${b.world}</td>
          <td>${b.length}</td>
          <td>${formatPublicationDate(b)}</td>
          <td>${prereqHtml}</td>
          <td style="max-width: 300px; font-size: 0.82rem; color: #cbd5e1;">${renderListTieInsCell(b, st)}</td>
        </tr>
      `;
    }).join("");

    container.innerHTML = `
      <div class="list-table-wrap">
        <table>
          <thead>
            <tr>
              <th>Read</th>
              <th>Suggested Start</th>
              <th>Chrono</th>
              <th>Title</th>
              <th>Status</th>
              <th>World</th>
              <th>Length</th>
              <th>Publication Date</th>
              <th>Missing Prereqs</th>
              <th>Tie-Ins / Why Wait?</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
    return;
  }

  const cardsHtml = list.map(b => {
    const st = getStatus(b, state.completed);
    const missing = getMissingPrereqs(b, state.completed);
    const isReading = st !== "completed" && state.readingIds.includes(b.id);
    const isUpNext = st !== "completed" && state.upNextIds.includes(b.id);

    let cardClass = `status-${st}`;
    if (isReading) cardClass = "status-reading";
    else if (isUpNext) cardClass = "status-upnext";

    let statusBadge = `<span class="badge badge-unlocked">✓ Unlocked &amp; Ready</span>`;
    if (st === "completed") statusBadge = `<span class="badge badge-completed">✓ Read</span>`;
    else if (isReading) statusBadge = `<span class="badge badge-reading">📖 Currently Reading</span>`;
    else if (isUpNext) statusBadge = `<span class="badge badge-upnext">⏭ Up Next</span>`;
    else if (st === "locked") statusBadge = `<span class="badge badge-locked">🔒 Locked</span>`;

    const loreSection = renderCardLoreSection(b, st, missing);

    return `
      <article class="book-card ${cardClass}" id="book-${b.id}">
        <div>
          <div class="card-top">
            <div>
              <div class="badges">
                ${statusBadge}
                <span class="badge badge-world">${b.world}</span>
              </div>
              <h3 class="book-title">${b.title}</h3>
              <div class="book-series">${b.series} • ${b.startingPathOrder ? `Suggested start #${b.startingPathOrder}` : "Explore freely"} • Chrono #${b.chronoOrder}</div>
            </div>
            <label class="check-label">
              <input type="checkbox" data-toggle="${b.id}" ${st === "completed" ? "checked" : ""} />
              <span>Read</span>
            </label>
          </div>

          <div class="meta-line" style="margin: 10px 0;">
            <span>⏱ ${b.length}</span>
            <span>Published ${formatPublicationDate(b)}</span>
          </div>

          <p class="vibe-text">${b.vibe}</p>
          ${shelfActions(b, st, state)}
        </div>

        <div style="display: flex; flex-direction: column; gap: 10px;">
          <div class="mood-tags">
            ${b.moods.map(m => `<span class="mood-tag">${m}</span>`).join("")}
          </div>
          ${loreSection}
        </div>
      </article>
    `;
  }).join("");

  container.innerHTML = `<div class="cards-grid">${cardsHtml}</div>`;
}
