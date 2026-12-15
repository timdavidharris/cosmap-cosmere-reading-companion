import { afterEach, describe, expect, it, vi } from "vitest";
import { BOOKS, getStatus } from "../src/lib/catalog.js";
import { getFilteredAndSortedBooks } from "../src/lib/filters.js";
import { renderContent, START_HERE_BOOK_IDS, START_HERE_BOOK_LABELS } from "../src/ui/bookViews.js";
import { bindStartGuide } from "../src/ui/startGuide.js";
import { state } from "../src/state.js";
import { renderContent as renderCurrentContent } from "../src/ui/render.js";

vi.mock("../src/ui/render.js", () => ({ renderContent: vi.fn() }));

vi.mock("../src/ui/jump.js", () => ({ jumpToBook: vi.fn() }));
import { jumpToBook } from "../src/ui/jump.js";

const contentArea = { innerHTML: "" };
const resultsSummary = { textContent: "" };

function stubDocument() {
  vi.stubGlobal("document", {
    getElementById(id) {
      if (id === "content-area") return contentArea;
      if (id === "results-summary") return resultsSummary;
      return null;
    },
  });
}

function createState(viewMode, overrides = {}) {
  return {
    completed: [], readingIds: [], upNextIds: [], activeTab: "all",
    browseCategoryFilter: "ALL", worldFilter: "ALL", searchQuery: "",
    sortBy: "readiness", viewMode, ...overrides,
  };
}

describe("starting-point guide presentation", () => {
  afterEach(() => {
    vi.clearAllMocks();
    state.starterOnly = false;
    state.prioritizeStartHere = false;
    vi.unstubAllGlobals();
    contentArea.innerHTML = "";
    resultsSummary.textContent = "";
  });

  it("assigns a distinct starter label to each guide recommendation", () => {
    expect(START_HERE_BOOK_IDS).toEqual(["warbreaker", "final-empire", "way-of-kings"]);
    expect(START_HERE_BOOK_LABELS).toEqual({
      warbreaker: "Starter · Standalone",
      "final-empire": "Starter · Trilogy",
      "way-of-kings": "Starter · 5-Book Epic",
    });
    const recommendedBooks = BOOKS
      .filter((book) => START_HERE_BOOK_IDS.includes(book.id))
      .sort((a, b) => START_HERE_BOOK_IDS.indexOf(a.id) - START_HERE_BOOK_IDS.indexOf(b.id));
    expect(recommendedBooks.map((book) => book.title)).toEqual([
      "Warbreaker", "Mistborn: The Final Empire", "The Way of Kings",
    ]);
  });

  it("shows each distinct starter pill on exactly the recommended cards", () => {
    stubDocument();
    renderContent(createState("cards"));
    expect(contentArea.innerHTML.match(/badge-start-here/g)).toHaveLength(3);
    for (const [id, label] of Object.entries(START_HERE_BOOK_LABELS)) {
      const card = contentArea.innerHTML.match(new RegExp(`<article class="book-card[^"]*" id="book-${id}"[\\s\\S]*?<\\/article>`))?.[0];
      expect(card).toContain(label);
    }
  });

  it("shows each distinct starter pill in table rows and nowhere else", () => {
    stubDocument();
    renderContent(createState("list"));
    expect(contentArea.innerHTML.match(/badge-start-here/g)).toHaveLength(3);
    for (const [id, label] of Object.entries(START_HERE_BOOK_LABELS)) {
      const row = contentArea.innerHTML.match(new RegExp(`<tr id="book-${id}"[\\s\\S]*?<\\/tr>`))?.[0];
      expect(row).toContain("badge-start-here");
      expect(row).toContain(label);
    }
  });

  it("prioritizes the guide books on a fresh install regardless of readiness", () => {
    const candidates = [...START_HERE_BOOK_IDS].reverse().map((id) => {
      const book = BOOKS.find((item) => item.id === id);
      return {
        ...book,
        relationships: id === "final-empire"
          ? []
          : [{ type: "required_prerequisite", targetId: "uncompleted-prerequisite" }],
      };
    });
    const sorted = getFilteredAndSortedBooks(
      createState("cards", { prioritizeStartHere: true }),
      candidates,
    );
    expect(sorted.map((book) => book.id)).toEqual(START_HERE_BOOK_IDS);
    expect(sorted.map((book) => getStatus(book, []))).toEqual([
      "locked", "unlocked", "locked",
    ]);
  });

  it("uses the same approved teaser copy as the book cards in the guide", () => {
    const teaserElements = START_HERE_BOOK_IDS.map((id) => ({ dataset: { startTeaser: id }, textContent: "" }));
    const elements = {
      "start-guide-trigger": { addEventListener() {} },
      "start-guide-modal": { addEventListener() {} },
      "start-guide-close": { addEventListener() {} },
      "start-guide-explore": { addEventListener() {} },
    };
    vi.stubGlobal("document", {
      getElementById: (id) => elements[id],
      querySelectorAll: (selector) => selector === "[data-start-teaser]" ? teaserElements : [],
    });

    bindStartGuide();
    for (const element of teaserElements) {
      const book = BOOKS.find((item) => item.id === element.dataset.startTeaser);
      expect(element.textContent).toBe(book.teaser.text);
    }
  });

  it("opens only on request, focuses the close control, and routes recommendations through jumpToBook", () => {
    const makeElement = (extra = {}) => ({
      listeners: {},
      addEventListener(type, callback) { this.listeners[type] = callback; },
      focus: vi.fn(),
      ...extra,
    });
    const trigger = makeElement();
    const closeButton = makeElement();
    const exploreButton = makeElement();
    const recommendation = { dataset: { startBook: "warbreaker" } };
    const dialog = makeElement({ showModal: vi.fn(), close: vi.fn() });
    const elements = {
      "start-guide-trigger": trigger,
      "start-guide-modal": dialog,
      "start-guide-close": closeButton,
      "start-guide-explore": exploreButton,
    };
    vi.stubGlobal("document", { getElementById: (id) => elements[id] });

    bindStartGuide();
    expect(dialog.showModal).not.toHaveBeenCalled();

    trigger.listeners.click();
    expect(dialog.showModal).toHaveBeenCalledOnce();
    expect(closeButton.focus).toHaveBeenCalledOnce();

    dialog.listeners.click({
      target: { closest: (selector) => selector === "[data-start-book]" ? recommendation : null },
    });
    expect(dialog.close).toHaveBeenCalledOnce();
    expect(jumpToBook).toHaveBeenCalledWith("warbreaker");

    dialog.listeners.close();
    expect(trigger.focus).not.toHaveBeenCalled();
  });

  it("closes the guide without navigating when Explore the Map is selected", () => {
    const makeElement = (extra = {}) => ({
      listeners: {},
      addEventListener(type, callback) { this.listeners[type] = callback; },
      focus: vi.fn(),
      ...extra,
    });
    const trigger = makeElement();
    const dialog = makeElement({ showModal: vi.fn(), close: vi.fn() });
    const exploreButton = makeElement();
    const elements = {
      "start-guide-trigger": trigger,
      "start-guide-modal": dialog,
      "start-guide-close": makeElement(),
      "start-guide-explore": exploreButton,
    };
    vi.stubGlobal("document", { getElementById: (id) => elements[id] });

    state.starterOnly = true;
    state.prioritizeStartHere = true;
    bindStartGuide();
    exploreButton.listeners.click();
    expect(state.starterOnly).toBe(false);
    expect(state.prioritizeStartHere).toBe(false);
    expect(renderCurrentContent).toHaveBeenCalledOnce();
    expect(dialog.close).toHaveBeenCalledOnce();
    expect(jumpToBook).not.toHaveBeenCalled();
  });

  it("preserves normal readiness ordering when saved progress exists", () => {
    const sorted = getFilteredAndSortedBooks(createState("cards", { prioritizeStartHere: false }));
    expect(sorted.slice(0, 3).map((book) => book.id)).not.toEqual(START_HERE_BOOK_IDS);
    expect(sorted[0].id).toBe("warbreaker");
  });
});
