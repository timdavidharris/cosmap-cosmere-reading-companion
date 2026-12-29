import { afterEach, describe, expect, it, vi } from "vitest";
import { BOOKS, getStatus, getWorkMetadataValue, hasMainCharacterRoster } from "../src/lib/catalog.js";
import { getBookSearchText, getFilteredAndSortedBooks } from "../src/lib/filters.js";
import { getBookAccessibleLabel, renderContent, renderMainCharacters, renderWorkRelationships } from "../src/ui/bookViews.js";

const contentArea = { innerHTML: "" };
const resultsSummary = { textContent: "" };
const extrasArea = { innerHTML: "", querySelector: () => null };

function createState(viewMode, completed = []) {
  return {
    completed,
    readingIds: [],
    upNextIds: [],
    activeTab: "all",
    browseCategoryFilter: "ALL",
    worldFilter: "ALL",
    searchQuery: "",
    sortBy: "readiness",
    viewMode,
  };
}

describe("book view rendering", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    contentArea.innerHTML = "";
    resultsSummary.textContent = "";
    extrasArea.innerHTML = "";
    extrasArea.querySelector = () => null;
  });

  function stubDocument() {
    vi.stubGlobal("document", {
      getElementById(id) {
        if (id === "content-area") return contentArea;
        if (id === "results-summary") return resultsSummary;
        if (id === "extras-area") return extrasArea;
        return null;
      },
    });
  }

  it("renders Timeline in completion-history order with controls and completed works only", () => {
    stubDocument();
    const first = { id: "synthetic-first", title: "Synthetic First", relationships: [], measurements: {}, browseCategories: [] };
    const second = { id: "synthetic-second", title: "Synthetic Second", relationships: [], measurements: {}, browseCategories: [] };
    const unread = { id: "synthetic-unread", title: "Synthetic Unread", relationships: [], measurements: {}, browseCategories: [] };

    renderContent({
      ...createState("timeline", [second.id, first.id]),
      activeTab: "locked",
      searchQuery: "no matching catalog result",
    }, [first, second, unread]);
    const html = contentArea.innerHTML;
    expect(html).toContain('class="reading-timeline"');
    expect(html.indexOf("Synthetic Second")).toBeLessThan(html.indexOf("Synthetic First"));
    expect(html).not.toContain("Synthetic Unread");
    expect(html).toContain('aria-label="Reading position 1"');
    expect(html).toMatch(/data-history-move="synthetic-second" data-direction="earlier" aria-label="Move Synthetic Second up from position 1" disabled/);
    expect(html).toMatch(/data-history-move="synthetic-first" data-direction="later" aria-label="Move Synthetic First down from position 2" disabled/);
    expect(html).toContain("not publication order or in-world chronology");
    expect(html).toContain('class="journey-side-book" data-jump="synthetic-second" aria-label="View Synthetic Second"');
    expect(html).toContain('class="journey-side-book-spine"><strong>Synthetic Second</strong>');
    expect(html).toContain('<span class="pick-status">Read · position 1</span>');
    expect(html).toContain('class="reading-timeline-meta"');
    expect(resultsSummary.textContent).toBe("2 completed works");
  });

  it("shows a helpful Timeline empty state when there are no completed works", () => {
    stubDocument();
    renderContent(createState("timeline"), BOOKS);
    expect(contentArea.innerHTML).toContain("No completed works yet");
    expect(contentArea.innerHTML).toContain("personal reading history");
    expect(resultsSummary.textContent).toBe("0 completed works");
  });

  it("renders main works as cards and Extras in their own library section", () => {
    stubDocument();
    expect(() => renderContent(createState("cards"))).not.toThrow();
    expect(contentArea.innerHTML).toContain('class="cards-grid"');
    expect(contentArea.innerHTML.match(/class="book-card /g)).toHaveLength(25);
    expect(resultsSummary.textContent).toBe("25 of 25 books");
    expect(extrasArea.innerHTML).toContain("Extras &amp; System Essays");
    expect(extrasArea.innerHTML).toContain('class="book-card extra-work-card status-');
    expect(extrasArea.innerHTML).toContain('class="book-title"');
    expect(extrasArea.innerHTML).toContain('data-book-status="');
    expect(extrasArea.innerHTML).toContain('class="book-cover-paper book-title-page"');
    expect(extrasArea.innerHTML.match(/class="extra-work-row[^"]*"/g)).toHaveLength(10);
    expect(contentArea.innerHTML).not.toContain("<strong>Cosmere connections</strong>");
    expect(contentArea.innerHTML).not.toContain("<strong>Key entities:</strong>");
    expect(contentArea.innerHTML).not.toContain("Key characters");
  });

  it("renders status bookmarks and folded-corner title-page controls on every cover", () => {
    stubDocument();
    renderContent(createState("cards"));
    expect(contentArea.innerHTML.match(/class="book-status-bookmark/g)).toHaveLength(25);
    expect(contentArea.innerHTML.match(/class="book-cover-stack"/g)).toHaveLength(25);
    expect(contentArea.innerHTML).toContain('<button class="book-lock-clasp" type="button" aria-label="Locked" title="Locked">');
    expect(contentArea.innerHTML).toContain('<svg class="book-lock-padlock" viewBox="0 0 24 24" aria-hidden="true" focusable="false">');
    expect(contentArea.innerHTML).not.toContain('class="book-lock-clasp-strap"');
    expect(extrasArea.innerHTML).toContain('class="book-cover extra-work-cover has-lock-clasp"');
    const unlockedCard = contentArea.innerHTML.split('<article class="book-card status-unlocked"')[1]?.split("</article>")[0] ?? "";
    expect(unlockedCard).not.toContain('class="book-lock-clasp"');
    expect(contentArea.innerHTML).not.toContain('class="book-lock-indicator" aria-label="Locked">Locked</span>');
    const stackStart = contentArea.innerHTML.indexOf('class="book-cover-stack">');
    const backCover = contentArea.innerHTML.indexOf('class="book-cover-back" aria-hidden="true"></div>', stackStart);
    const paper = contentArea.innerHTML.indexOf('class="book-cover-paper book-title-page"', backCover);
    const secondPaper = contentArea.innerHTML.indexOf('class="book-cover-paper book-cover-paper-second" aria-hidden="true"></div>', paper);
    const thirdPaper = contentArea.innerHTML.indexOf('class="book-cover-paper book-cover-paper-third" aria-hidden="true"></div>', secondPaper);
    const fourthPaper = contentArea.innerHTML.indexOf('class="book-cover-paper book-cover-paper-fourth" aria-hidden="true"></div>', thirdPaper);
    const frontCover = contentArea.innerHTML.indexOf('class="book-cover ', fourthPaper);
    expect(backCover).toBeGreaterThan(stackStart);
    expect(paper).toBeGreaterThan(backCover);
    expect(secondPaper).toBeGreaterThan(paper);
    expect(thirdPaper).toBeGreaterThan(secondPaper);
    expect(fourthPaper).toBeGreaterThan(thirdPaper);
    expect(frontCover).toBeGreaterThan(fourthPaper);
    expect(contentArea.innerHTML.match(/class="book-cover-paper(?: book-title-page| book-cover-paper-(?:second|third|fourth))?"/g)).toHaveLength(100);
    expect(contentArea.innerHTML.match(/class="book-cover-paper book-title-page"/g)).toHaveLength(25);
    expect(contentArea.innerHTML.match(/class="book-cover-dogear/g)).toHaveLength(25);
    expect(contentArea.innerHTML.match(/class="book-title-page-close"/g)).toHaveLength(25);
    expect(contentArea.innerHTML).toContain('aria-expanded="false" aria-controls="book-title-page-');
    expect(contentArea.innerHTML).toContain('class="book-cover-paper book-title-page" id="book-title-page-');
    expect(contentArea.innerHTML).toContain(" inert>");
    expect(contentArea.innerHTML.indexOf('class="book-cover-stack"')).toBeLessThan(backCover);
    expect(paper).toBeGreaterThan(backCover);
    expect(paper).toBeLessThan(secondPaper);
    expect(contentArea.innerHTML).toContain('data-book-status="');
    expect(contentArea.innerHTML).not.toContain('class="book-status-select"');
    expect(contentArea.innerHTML).toContain('aria-haspopup="dialog" aria-controls="reading-status-modal"');
    expect(contentArea.innerHTML).toContain('class="book-status-label">Choose Status</span>');
    expect(contentArea.innerHTML).not.toContain('<details class="book-details">');

    const readState = { ...createState("cards", ["final-empire"]) };
    renderContent(readState);
    expect(contentArea.innerHTML).toContain('class="book-status-label">Read</span>');

    const readingState = { ...createState("cards"), readingIds: ["final-empire"] };
    renderContent(readingState);
    expect(contentArea.innerHTML).toContain('class="book-status-label">Currently Reading</span>');

    const upNextState = { ...createState("cards"), upNextIds: ["final-empire"] };
    renderContent(upNextState);
    expect(contentArea.innerHTML).toContain('class="book-status-label">Up Next</span>');

    expect(extrasArea.innerHTML.match(/class="book-status-bookmark/g)).toHaveLength(10);
    expect(extrasArea.innerHTML.match(/class="book-cover-paper book-title-page"/g)).toHaveLength(10);
  });

  it("always renders required-for relationships in cards and table view", () => {
    const source = {
      id: "synthetic-required-for-source",
      title: "Synthetic Source",
      progressCategory: "main",
      relationships: [],
      measurements: {},
      browseCategories: [],
      publicationDate: "2000-01-01",
      publicationDatePrecision: "day",
      browseOrder: 1,
    };
    const secondPrerequisite = {
      ...source,
      id: "synthetic-other-prerequisite",
      title: "Synthetic Other Prerequisite",
      browseOrder: 2,
    };
    const firstDependent = {
      ...source,
      id: "synthetic-first-dependent",
      title: "Synthetic First Dependent",
      relationships: [{ targetId: source.id, type: "required_prerequisite" }],
      browseOrder: 3,
    };
    const multiPrerequisiteDependent = {
      ...source,
      id: "synthetic-multi-prerequisite-dependent",
      title: "Synthetic Multi-Prerequisite Dependent",
      relationships: [
        { targetId: source.id, type: "required_prerequisite" },
        { targetId: secondPrerequisite.id, type: "required_prerequisite" },
      ],
      browseOrder: 4,
    };
    const works = [source, secondPrerequisite, firstDependent, multiPrerequisiteDependent];

    const connections = renderWorkRelationships(source, [], works);
    expect(connections).toContain("<strong>Required for:</strong>");
    expect(connections).toContain("Synthetic First Dependent");
    expect(connections).toContain('class="journey-mini-book"');
    expect(connections).toContain("Synthetic Multi-Prerequisite Dependent");
    expect(connections).not.toContain("Ready now");
    expect(connections).not.toContain("Still needs groundwork");
    expect(connections).not.toContain("Already read");
    expect(connections).not.toContain("Recommended context");
    expect(connections).not.toContain("Related works");

    for (const completed of [[], [source.id], [source.id, firstDependent.id]]) {
      const visible = renderWorkRelationships(source, completed, works);
      expect(visible).toContain("<strong>Required for:</strong>");
      expect(visible).toContain("Synthetic First Dependent");
      expect(visible).toContain("Synthetic Multi-Prerequisite Dependent");
    }

    stubDocument();
    renderContent(createState("cards"), works);
    expect(contentArea.innerHTML).toContain("<h5>Opens the way to</h5>");
    expect(contentArea.innerHTML).toContain("Synthetic First Dependent");
    expect(contentArea.innerHTML).not.toContain("Still needs groundwork");
    renderContent(createState("list"), works);
    expect(contentArea.innerHTML).toContain("<th>Reading connections</th>");
    const sourceRow = contentArea.innerHTML
      .split('<tr id="book-synthetic-required-for-source"')[1]?.split("</tr>")[0] ?? "";
    expect(sourceRow).toContain("Synthetic First Dependent");
    expect(sourceRow).toContain("Synthetic Multi-Prerequisite Dependent");
    const requiredForSection = sourceRow.split('<div class="relationship-group required-for-group">')[1]
      ?.split("</div>")[0] ?? "";
    expect(requiredForSection).not.toContain("Ready now");
    expect(requiredForSection).not.toContain("Already read");
    expect(requiredForSection).not.toContain("Still needs groundwork");
  });

  it("always shows recommended context and gates other relationship types until completion", () => {
    const work = {
      id: "synthetic-relationships",
      title: "Synthetic Relationships",
      progressCategory: "main",
      relationships: [
        { targetId: "way-of-kings", type: "required_prerequisite" },
        { targetId: "warbreaker", type: "recommended_context" },
        { targetId: "elantris", type: "related_work" },
      ],
    };

    const beforeCompletion = renderWorkRelationships(work, []);
    expect(beforeCompletion).toContain("<strong>Recommended context:</strong>");
    expect(beforeCompletion).toContain('class="work-relationships lore-box"');
    expect(beforeCompletion).toContain('class="journey-mini-book"');
    expect(beforeCompletion).not.toContain('class="relationship-link"');
    expect(beforeCompletion).toContain('data-jump="warbreaker"');
    expect(beforeCompletion).not.toContain("Required prerequisites");
    expect(beforeCompletion).not.toContain("Related works");
    const visible = renderWorkRelationships(work, [work.id]);
    expect(visible).toContain("Required prerequisites");
    expect(visible).toContain("<strong>Recommended context:</strong>");
    expect(visible).toContain("Related works");
    expect(visible).toContain('data-jump="way-of-kings"');
    expect(visible).toContain('data-jump="warbreaker"');
    expect(visible).toContain('data-jump="elantris"');

    stubDocument();
    const visibleWork = {
      ...work,
      publicationDate: "2000-01-01",
      publicationDatePrecision: "day",
      measurements: {},
      browseCategories: [],
      browseOrder: 1,
    };
    renderContent(createState("cards"), [visibleWork]);
    expect(contentArea.innerHTML).not.toContain("<strong>Reading connections</strong>");
    expect(contentArea.innerHTML).toContain("<h5>Enriched by</h5>");
    expect(contentArea.innerHTML).toContain('data-jump="warbreaker"');
    expect(contentArea.innerHTML).toContain("<h5>Read first</h5>");
    expect(contentArea.innerHTML).toContain('data-jump="way-of-kings"');
    expect(contentArea.innerHTML).not.toContain("<h5>Related works</h5>");
    renderContent(createState("cards", [work.id]), [visibleWork]);
    expect(contentArea.innerHTML).not.toContain("<strong>Reading connections</strong>");
    expect(contentArea.innerHTML).toContain("Enriched by");

    renderContent(createState("list", [work.id]), [visibleWork]);
    expect(contentArea.innerHTML).toContain("<th>Reading connections</th>");
    const tableRow = contentArea.innerHTML.split('<tr id="book-synthetic-relationships"')[1]?.split("</tr>")[0] ?? "";
    expect(tableRow).not.toContain("<strong>Reading connections</strong>");
    expect(tableRow).toContain('data-jump="elantris"');
  });

  it("preserves the Extras library expanded state when content rerenders", () => {
    stubDocument();
    extrasArea.querySelector = () => ({ open: false });
    renderContent(createState("cards"));
    expect(extrasArea.innerHTML).toContain('<details class="extras-library" >');
    expect(extrasArea.innerHTML).not.toContain('<details class="extras-library" open>');

    extrasArea.querySelector = () => ({ open: true });
    renderContent(createState("cards", ["the-final-empire"]));
    expect(extrasArea.innerHTML).toContain('<details class="extras-library" open>');
  });

  it("sorts all Essays after short stories in the Extras library", () => {
    stubDocument();
    renderContent(createState("cards"));
    const titles = extrasArea.innerHTML.split('<h3 class="book-title">').slice(1)
      .map((part) => part.split("</h3>")[0]);
    const firstEssayIndex = titles.findIndex((title) => title.includes("System Essay"));
    expect(firstEssayIndex).toBeGreaterThan(0);
    expect(titles.slice(firstEssayIndex).every((title) => title.includes("System Essay"))).toBe(true);
  });

  it("restores Extra context without displaying teasers", () => {
    stubDocument();
    renderContent(createState("cards"));
    const extras = extrasArea.innerHTML;
    expect(extras).toContain("Scadrial");
    expect(extras).toContain("Short Story");
    expect(extras).toContain("Mistborn Era 1");
    expect(extras).toContain('class="title-page-publication">Published ');
    expect(extras).toContain("2011");
    expect(extras).toContain("22 pages");
    expect(extras).toContain("<h5>Read first</h5>");
    expect(extras).toContain('data-jump="elantris"');
    expect(extras).toContain('<span class="journey-mini-book-spine"><strong>Elantris</strong></span>');
    expect(extras).toContain('data-jump="final-empire"');
    expect(extras).not.toContain("book-teaser");
    expect(extras).not.toContain("A wry, fable-like fantasy");
  });

  it("never displays approved teasers in the Extras library", () => {
    stubDocument();
    const extra = {
      id: "synthetic-extra",
      title: "Synthetic Extra",
      world: "Synthetic",
      workType: "Short Story",
      progressCategory: "extra",
      publicationDate: "2020-01-01",
      publicationDatePrecision: "day",
      browseOrder: 1,
      relationships: [],
      measurements: {},
      browseCategories: [],
      teaser: {
        text: "Approved teaser that must stay hidden here.",
        review: {
          factualVerification: "approved",
          spoilerReview: "approved",
          approval: "approved",
        },
      },
    };
    renderContent(createState("cards"), [extra]);
    expect(extrasArea.innerHTML).toContain("Synthetic Extra");
    expect(extrasArea.innerHTML).not.toContain("Approved teaser that must stay hidden here.");
  });

  it("shows prerequisite details only for locked Extras", () => {
    stubDocument();
    renderContent(createState("cards", ["final-empire"]));
    const getExtraRow = (title) => {
      const start = extrasArea.innerHTML.indexOf(title);
      const end = extrasArea.innerHTML.indexOf("</li>", start);
      return extrasArea.innerHTML.slice(start, end);
    };
    const unlockedExtra = getExtraRow("The Eleventh Metal");
    expect(unlockedExtra).not.toContain("Required prerequisites");
    const lockedExtra = getExtraRow("The Scadrian System Essay");
    expect(lockedExtra).toContain("<h5>Read first</h5>");
    expect(lockedExtra).toContain("The Hero of Ages");
  });

  it("renders explicit work types for graphic novels and essays in cards and table view", () => {
    stubDocument();
    const graphicNovel = BOOKS.find((work) => work.id === "white-sand");
    const essay = BOOKS.find((work) => work.id === "scadrial-essay");

    renderContent(createState("cards"), [graphicNovel, essay]);
    expect(contentArea.innerHTML).toContain('aria-label="Work type: Graphic Novel">Graphic Novel</div>');
    expect(extrasArea.innerHTML).toContain("Essay");

    renderContent(createState("list"), [graphicNovel, essay]);
    expect(contentArea.innerHTML).toContain('aria-label="Work type: Graphic Novel">Graphic Novel</div>');
    expect(extrasArea.innerHTML).toContain("Essay");
  });

  it("prefers print page counts in Pages mode and falls back to complete audio when pages are missing", () => {
    stubDocument();
    renderContent({ ...createState("cards"), bookLengthDisplay: "pages" });
    expect(contentArea.innerHTML).toContain("pages");
    expect(contentArea.innerHTML).not.toContain("anthology section");

    const audioOnlyWork = {
      id: "synthetic-audio-only",
      title: "Synthetic Audio Only",
      world: "Synthetic",
      publicationDate: "2000-01-01",
      publicationDatePrecision: "day",
      measurements: {
        audio: [{
          type: "standard_audiobook",
          hours: 2,
          verificationStatus: "verified",
          basis: "complete_recording",
        }],
      },
      relationships: [],
      browseCategories: [],
      browseOrder: 1,
    };
    renderContent({ ...createState("cards"), bookLengthDisplay: "pages" }, [audioOnlyWork]);
    expect(contentArea.innerHTML).toContain("2h 00m audiobook");
  });

  it("shows the verified four-page length for each Arcanum system essay without an anthology suffix", () => {
    stubDocument();
    const essayIds = ["scadrial-essay", "taldain-essay", "selish-essay", "threnodite-essay", "rosharan-essay", "drominad-essay"];
    const essays = essayIds.map((id) => BOOKS.find((work) => work.id === id));
    renderContent({ ...createState("cards"), bookLengthDisplay: "pages" }, essays);
    expect(extrasArea.innerHTML.match(/4 pages/g)?.length).toBeGreaterThanOrEqual(6);
    expect(extrasArea.innerHTML).not.toContain("anthology");
    renderContent({ ...createState("list"), bookLengthDisplay: "pages" }, essays);
    expect(extrasArea.innerHTML.match(/4 pages/g)?.length).toBeGreaterThanOrEqual(6);
    expect(extrasArea.innerHTML).not.toContain("anthology");
  });

  it("prefers standard audiobook runtimes and falls back to pages when audio is missing", () => {
    stubDocument();
    renderContent({ ...createState("cards"), bookLengthDisplay: "audiobook" });
    expect(contentArea.innerHTML).toContain("audiobook");
    expect(extrasArea.innerHTML).toContain("Elsecaller");
    expect(extrasArea.innerHTML).toContain("144 pages");
  });


  it("renders the six verified Arcanum system-introduction audio runtimes in cards and table view", () => {
    stubDocument();
    const essayIds = ["selish-essay", "scadrial-essay", "taldain-essay", "threnodite-essay", "drominad-essay", "rosharan-essay"];
    const essays = essayIds.map((id) => BOOKS.find((work) => work.id === id));
    const expected = ["~4m audiobook", "~4m audiobook", "~3m audiobook", "~4m audiobook", "~2m audiobook", "~5m audiobook"];

    renderContent({ ...createState("cards"), bookLengthDisplay: "audiobook" }, essays);
    for (const runtime of expected) expect(extrasArea.innerHTML).toContain(runtime);
    renderContent({ ...createState("list"), bookLengthDisplay: "audiobook" }, essays);
    for (const runtime of expected) expect(extrasArea.innerHTML).toContain(runtime);
    expect(extrasArea.innerHTML).not.toContain("anthology");
  });

  it("shows both available measurements in Both mode and in table and title-page views", () => {
    stubDocument();
    renderContent({ ...createState("cards"), bookLengthDisplay: "both" });
    expect(contentArea.innerHTML).toContain("pages");
    expect(contentArea.innerHTML).toContain("audiobook");
    const measurementPage = contentArea.innerHTML
      .split('<section class="book-cover-paper book-title-page"')
      .slice(1)
      .map((page) => page.split("</section>")[0])
      .find((page) => page.includes("pages") && page.includes("audiobook"));
    expect(measurementPage).toBeTruthy();
    const titleIndex = measurementPage.indexOf('class="book-title-page-title"');
    const ornamentIndex = measurementPage.indexOf('class="title-page-ornament"');
    const categoryIndex = measurementPage.indexOf('class="title-page-category"');
    const publicationIndex = measurementPage.indexOf('class="title-page-publication"');
    const lengthIndex = measurementPage.indexOf('class="title-page-length"');
    expect([titleIndex, ornamentIndex, categoryIndex, publicationIndex, lengthIndex])
      .toEqual([titleIndex, ornamentIndex, categoryIndex, publicationIndex, lengthIndex].sort((a, b) => a - b));

    renderContent({ ...createState("list"), bookLengthDisplay: "both" });
    expect(contentArea.innerHTML).toContain("pages");
    expect(contentArea.innerHTML).toContain("audiobook");
  });

  it("retains prerequisite guidance inside the opening title page", () => {
    stubDocument();
    renderContent(createState("cards"));
    const mainWorks = BOOKS.filter((book) => book.progressCategory === "main");
    expect(contentArea.innerHTML.match(/class="book-cover-paper book-title-page"/g) ?? []).toHaveLength(mainWorks.length);
    expect(contentArea.innerHTML).toContain("<h5>Read first</h5>");
    expect(contentArea.innerHTML).toContain("Why wait?");
    expect(contentArea.innerHTML).toContain('class="journey-mini-book"');
    const unlockedBook = BOOKS.find((book) => getStatus(book, []) === "unlocked");
    expect(getWorkMetadataValue(unlockedBook, "browseCategories", [])).toEqual(unlockedBook.browseCategories);
  });

  it("keeps the folded-corner affordance when a book has no optional detail sections", () => {
    stubDocument();
    const bookWithoutDetails = {
      id: "synthetic-no-details",
      title: "Synthetic title",
      series: "Synthetic series",
      world: "Synthetic world",
      publicationDate: "2000-01-01",
      publicationDatePrecision: "day",
      measurements: {},
      browseCategories: [],
      relationships: [],
    };

    renderContent(createState("cards"), [bookWithoutDetails]);
    expect(contentArea.innerHTML).toContain('id="book-synthetic-no-details"');
    expect(contentArea.innerHTML).toContain('class="book-cover-paper book-title-page"');
    expect(contentArea.innerHTML).toContain('aria-label="Open details for Synthetic title"');
    expect(contentArea.innerHTML).not.toContain('class="title-page-relationship"');
  });

  it("renders browse categories visibly on locked cards and in table rows", () => {
    const lockedBook = BOOKS.find((book) => getStatus(book, []) === "locked");
    const categories = lockedBook.browseCategories;
    expect(getWorkMetadataValue(lockedBook, "browseCategories", [])).toEqual(categories);

    stubDocument();
    renderContent(createState("cards"), [lockedBook]);
    const card = contentArea.innerHTML;
    expect(card).toContain('aria-label="Browse categories"');
    for (const category of categories) expect(card).toContain(category.replaceAll("&", "&amp;"));
    expect(card.indexOf("Book details")).toBeLessThan(card.indexOf("Browse categories"));

    renderContent(createState("list"), [lockedBook]);
    expect(contentArea.innerHTML).toContain("<th>Browse categories</th>");
    for (const category of categories) expect(contentArea.innerHTML).toContain(category.replaceAll("&", "&amp;"));
  });

  it("removes connection columns and values from list view", () => {
    stubDocument();
    renderContent(createState("list"));
    expect(contentArea.innerHTML).toContain('class="list-table-wrap"');
    expect(contentArea.innerHTML.match(/<tr id="book-/g)).toHaveLength(25);
    expect(contentArea.innerHTML).toContain("<th>Prerequisites</th>");
    expect(contentArea.innerHTML).not.toContain("Connections / Why wait?");
    expect(contentArea.innerHTML).not.toContain("tie-in-cell");
    expect(contentArea.innerHTML).toContain("<th>Why wait?</th>");
    expect(contentArea.innerHTML).not.toContain("Cosmere connections");
    expect(contentArea.innerHTML).not.toContain("Key entities");
  });

  it("does not restore retired sections for completed works", () => {
    stubDocument();
    const completedBook = BOOKS[0];
    renderContent(createState("cards", [completedBook.id]));
    const article = contentArea.innerHTML.match(
      new RegExp(`<article class="book-card [^"]+" id="book-${completedBook.id}">([\\s\\S]*?)</article>`),
    );
    expect(article).not.toBeNull();
    expect(article[1]).not.toContain("Cosmere connections");
    expect(article[1]).not.toContain("Key entities");
    expect(article[1]).not.toContain("lore-box");
  });

  it("gates card, table, accessibility, and search output behind owning-work completion", () => {
    const book = BOOKS.find(hasMainCharacterRoster);
    const characters = getWorkMetadataValue(book, "mainCharacters", [book.id]);

    expect(renderMainCharacters(book, [])).toContain("<strong>Characters hidden</strong>");
    expect(renderMainCharacters(book, [])).toContain("Mark this book as read to reveal its main characters.");
    expect(characters.every((name) => !renderMainCharacters(book, []).includes(name))).toBe(true);
    expect(characters.every((name) => !getBookSearchText(book, []).includes(name.toLowerCase()))).toBe(true);
    expect(characters.every((name) => getBookSearchText(book, [book.id]).includes(name.toLowerCase()))).toBe(true);
    expect(characters.every((name) => !getBookAccessibleLabel(book, []).includes(name))).toBe(true);

    stubDocument();
    renderContent(createState("cards"), [book]);
    expect(contentArea.innerHTML).toContain('class="book-cover-paper book-title-page"');
    expect(contentArea.innerHTML).toContain("<strong>Characters hidden</strong>");
    expect(characters.every((name) => !contentArea.innerHTML.includes(name))).toBe(true);

    renderContent(createState("list"), [book]);
    expect(contentArea.innerHTML).toContain("<th>Main characters</th>");
    expect(contentArea.innerHTML).toContain("<strong>Characters hidden</strong>");
    expect(characters.every((name) => !contentArea.innerHTML.includes(name))).toBe(true);

    renderContent(createState("cards", [book.id]), [book]);
    expect(contentArea.innerHTML).toContain("<strong>Main characters</strong>");
    expect(contentArea.innerHTML).toContain(characters.join(", "));
    expect(contentArea.innerHTML).not.toContain("<li>");

    renderContent(createState("list", [book.id]), [book]);
    expect(contentArea.innerHTML).toContain(characters.join(", "));
    expect(contentArea.innerHTML).not.toContain("<li>");
  });

  it("omits the main-character section when the approved roster is empty", () => {
    const book = BOOKS.find((item) => item.title === "The Scadrian System Essay");
    expect(hasMainCharacterRoster(book)).toBe(false);
    expect(renderMainCharacters(book, [book.id])).toBe("");
  });

  it("removes both retired fields from every active catalog record", () => {
    for (const book of BOOKS) {
      expect(Object.hasOwn(book, "crossovers")).toBe(false);
      expect(Object.hasOwn(book, "keyCharacters")).toBe(false);
    }
  });
});


describe("series and collection metadata presentation", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    contentArea.innerHTML = "";
    resultsSummary.textContent = "";
  });

  function stubDocument() {
    vi.stubGlobal("document", {
      getElementById(id) {
        if (id === "content-area") return contentArea;
        if (id === "results-summary") return resultsSummary;
        return null;
      },
    });
  }

  const syntheticWorks = [
    { id: "series-only", title: "Series Only", series: "Synthetic Series", world: "Synthetic", publicationDate: "2000-01-01", relationships: [], measurements: {}, browseCategories: [], browseOrder: 1 },
    { id: "collection-only", title: "Collection Only", world: "Synthetic", publicationDate: "2000-01-01", relationships: [], measurements: {}, browseCategories: [], browseOrder: 2 },
    { id: "both", title: "Both Metadata Types", series: "Synthetic Series", world: "Synthetic", workType: "Novella", publicationDate: "2000-01-01", teaser: { text: "A concise approved teaser.", review: { factualVerification: "approved", spoilerReview: "approved", approval: "approved" } }, relationships: [], measurements: {}, browseCategories: [], browseOrder: 3 },
    { id: "neither", title: "Neither Metadata Type", world: "Synthetic", publicationDate: "2000-01-01", relationships: [], measurements: {}, browseCategories: [], browseOrder: 4 },
  ];
  const syntheticCollections = [
    { id: "collection-a", title: "Synthetic Collection A", workIds: ["collection-only", "both"] },
    { id: "collection-b", title: "Synthetic Collection B", workIds: ["both"] },
  ];

  it("labels series and every collection independently in cards and table rows", () => {
    stubDocument();
    renderContent(createState("cards"), syntheticWorks, syntheticCollections);
    expect(contentArea.innerHTML).toContain('aria-label="Series: Synthetic Series"');
    expect(contentArea.innerHTML).toContain('aria-label="Collections: Synthetic Collection A, Synthetic Collection B"');
    expect(contentArea.innerHTML).toContain('aria-label="Collections: Synthetic Collection A"');

    const cover = contentArea.innerHTML.split('id="book-both"')[1].split("</article>")[0];
    const titleIndex = cover.indexOf('<h3 class="book-title">Both Metadata Types</h3>');
    const worldIndex = cover.indexOf('aria-label="Planet: Synthetic"');
    const seriesIndex = cover.indexOf('aria-label="Series: Synthetic Series"');
    const collectionIndex = cover.indexOf('aria-label="Collections: Synthetic Collection A, Synthetic Collection B"');
    const workTypeIndex = cover.indexOf('aria-label="Work type: Novella"');
    const teaserIndex = cover.indexOf("A concise approved teaser.");
    expect([titleIndex, worldIndex, seriesIndex, collectionIndex, workTypeIndex, teaserIndex]
      .every((index) => index >= 0)).toBe(true);
    expect([titleIndex, seriesIndex, workTypeIndex, worldIndex, collectionIndex, teaserIndex])
      .toEqual([...([titleIndex, seriesIndex, workTypeIndex, worldIndex, collectionIndex, teaserIndex])].sort((a, b) => a - b));
    expect(cover).not.toContain("book-detail-world");
    expect(cover).not.toContain("book-detail-series");

    renderContent(createState("list"), syntheticWorks, syntheticCollections);
    expect(contentArea.innerHTML).toContain("<strong>Series:</strong> Synthetic Series");
    expect(contentArea.innerHTML).toContain("<strong>Collections:</strong> Synthetic Collection A, Synthetic Collection B");
    expect(contentArea.innerHTML).not.toContain("Collections:</strong> </div>");
    expect(contentArea.innerHTML).not.toContain("Series:</strong> </div>");
  });

  it("includes collection titles in search without deriving them from series labels", () => {
    const member = BOOKS.find((work) => work.id === "secret-history");
    const nonMember = { ...member, id: "synthetic-non-member", series: "Unrelated Series" };
    expect(getBookSearchText(member)).toContain("arcanum unbounded");
    expect(getBookSearchText(nonMember)).not.toContain("arcanum unbounded");
    expect(getBookSearchText(nonMember, [], [
      { id: "synthetic-collection", title: "Synthetic Collection", workIds: ["synthetic-non-member"] },
    ])).toContain("synthetic collection");
    const results = getFilteredAndSortedBooks({
      ...createState("cards"),
      searchQuery: "synthetic collection",
    }, [nonMember], [
      { id: "synthetic-collection", title: "Synthetic Collection", workIds: ["synthetic-non-member"] },
    ]);
    expect(results).toEqual([nonMember]);
  });
});
