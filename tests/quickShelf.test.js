import { describe, expect, it, vi } from "vitest";
import { focusJourneyBook, renderJourneyContent, renderJourneySeries, renderQuickShelf, shouldShowPickUpHeader } from "../src/ui/quickShelf.js";

const makeState = (overrides = {}) => ({ completed: [], readingIds: [], upNextIds: [], ...overrides });
const approvedTeaser = {
  text: "A spoiler-safe introduction.",
  review: { factualVerification: "approved", spoilerReview: "approved", approval: "approved" },
};
const works = [
  { id: "reading-work", title: "Current title", series: "Sample Series", prereqs: [] },
  { id: "up-next-work", title: "Queued title", prereqs: [] },
  { id: "generic-unlocked", title: "Arbitrary unlocked title", prereqs: [] },
  { id: "recommended-work", title: "Suggested title", series: "Sample Series", prereqs: [] },
  { id: "warbreaker", title: "Starter standalone", series: "Standalone", prereqs: [], teaser: approvedTeaser },
  { id: "final-empire", title: "Starter trilogy", series: "Mistborn", prereqs: [], teaser: approvedTeaser },
  { id: "way-of-kings", title: "Starter epic", series: "Stormlight", prereqs: [], teaser: approvedTeaser },
];

describe("reading journey series metadata", () => {
  it("omits the series line when a work has no series", () => {
    expect(renderJourneySeries({ title: "An essay" })).toBe("");
    expect(renderJourneySeries({ series: "" })).toBe("");
    expect(renderJourneySeries({ series: undefined })).toBe("");
  });
  it("renders and escapes a present series label", () => {
    expect(renderJourneySeries({ series: "Sample Series" })).toBe('<span class="pick-series">Sample Series</span>');
    expect(renderJourneySeries({ series: "<unsafe>" })).toBe('<span class="pick-series">&lt;unsafe&gt;</span>');
  });
});

describe("reading journey section headings", () => {
  it("hides Pick up where you left off while starter entry points are shown", () => {
    expect(shouldShowPickUpHeader(makeState())).toBe(false);
    expect(shouldShowPickUpHeader(makeState({ upNextIds: ["warbreaker"] }))).toBe(false);
  });
  it("does not show the main journey header when only Extras are completed", () => {
    expect(shouldShowPickUpHeader(makeState({ completed: ["scadrial-essay"] }))).toBe(false);
  });
  it("shows Pick up where you left off after reading starts or a work is completed", () => {
    expect(shouldShowPickUpHeader(makeState({ readingIds: ["reading-work"] }))).toBe(true);
    expect(shouldShowPickUpHeader(makeState({ completed: ["reading-work"] }))).toBe(true);
  });
});

describe("reading journey shelves and recommendations", () => {
  it("shows three starter entry points when no work is completed or currently reading", () => {
    const html=renderJourneyContent(makeState(),{books:works,recommendations:{continueJourney:null,changeOfPace:null}});
    expect(html).toContain("Start your Cosmere journey");
    expect(html).toContain("Starter standalone");
    expect(html).toContain('<button type="button" class="journey-side-book" data-jump="warbreaker" aria-label="View Starter standalone">');
    expect(html).toContain('<span class="journey-side-book-spine"><strong>Starter standalone</strong></span>');
    expect(html.match(/class="journey-side-book-spine"/g)).toHaveLength(3);
    expect(html).toContain("Starter trilogy");
    expect(html).toContain("Starter epic");
    expect(html.match(/data-reading=/g)).toHaveLength(3);
    expect(html.match(/data-upnext=/g)).toHaveLength(3);
    expect(html).toContain("Add to Reading");
    expect(html).toContain("Add to Up Next");
    expect(html.match(/journey-starter-stamp/g)).toHaveLength(3);
    for (const label of ["Starter - Standalone", "Starter - Trilogy", "Starter - 5-Book Epic"]) {
      expect(html).toContain(`<span class="badge-start-here journey-starter-stamp">${label}</span>`);
    }
    expect(html.indexOf("journey-add-upnext")).toBeLessThan(html.indexOf("journey-starter-stamp"));
    expect(html.indexOf("journey-starter-stamp")).toBeLessThan(html.indexOf("journey-side-book"));
    expect(html).not.toContain("pick-status");
    expect(html).not.toContain("pick-series");
  });
  it("keeps starter entry points visible when the reader has only added a work to Up Next", () => {
    const html=renderJourneyContent(makeState({upNextIds:["warbreaker"]}),{books:works,recommendations:{continueJourney:null,changeOfPace:null}});
    expect(html).toContain("Start your Cosmere journey");
    expect(html).toContain("Up Next");
    expect(html).toContain("In Up Next ✓");
    expect(html).toContain("Add to Reading");
  });
  it("switches immediately to the normal journey when a work is Currently Reading", () => {
    const html=renderJourneyContent(makeState({readingIds:["warbreaker"]}),{books:works,recommendations:{continueJourney:null,changeOfPace:null}});
    expect(html).toContain("Currently Reading");
    expect(html).not.toContain("Start your Cosmere journey");
  });
  it("renders curated shelf books as clickable title-only spines", () => {
    const html = renderJourneyContent(
      makeState({ readingIds: ["reading-work"] }),
      { books: works, recommendations: { continueJourney: null, changeOfPace: null } },
    );
    expect(html).toContain('<button type="button" class="journey-side-book" data-jump="reading-work" aria-label="View Current title">');
    expect(html).toContain('<span class="journey-side-book-spine"><strong>Current title</strong></span>');
    expect(html).not.toContain("View book");
    expect(html).not.toContain("journey-side-book-content");
    expect(html).not.toContain("pick-status");
    expect(html).not.toContain("pick-series");
  });
  it("shows only reader-curated shelves, not arbitrary unlocked works", () => {
    const html=renderJourneyContent(makeState({readingIds:["reading-work"],upNextIds:["up-next-work"]}),{books:works,recommendations:{continueJourney:null,changeOfPace:null}});
    expect(html).toContain("Currently Reading");
    expect(html).toContain("Up Next");
    expect(html).not.toContain("Arbitrary unlocked title");
    expect(html).not.toContain("Recommendations");
  });
  it("renders both Add actions on regular recommendation cards", () => {
    const html=renderJourneyContent(makeState({completed:["reading-work"]}),{books:works,recommendations:{continueJourney:{workId:"recommended-work",basis:"same-series"},changeOfPace:null}});
    expect(html).toContain("Recommendations");
    expect(html).toContain('data-reading="recommended-work"');
    expect(html).toContain('data-upnext="recommended-work"');
    expect(html).toContain("Add to Reading");
    expect(html).toContain("Add to Up Next");
  });
  it("renders both recommendation paths when both candidates are available", () => {
    const html=renderJourneyContent(makeState({completed:["reading-work"]}),{books:works,recommendations:{continueJourney:{workId:"recommended-work",basis:"same-series"},changeOfPace:{workId:"up-next-work",basis:"different-world",meaningfullyDifferentLength:true}}});
    expect(html).toContain("Continue your journey");
    expect(html).toContain("Need a change of pace?");
    expect(html.match(/data-reading=/g)).toHaveLength(2);
    expect(html.match(/data-upnext=/g)).toHaveLength(2);
  });
  it("does not render recommendations when the work is missing", () => {
    const html=renderJourneyContent(makeState({completed:["reading-work"]}),{books:works,recommendations:{continueJourney:{workId:"missing-work",basis:"same-series"},changeOfPace:null}});
    expect(html).toBe("");
  });
});


describe("reading journey recommendation announcements", () => {
  it("clears the live region before announcing a later set of recommendations", () => {
    const announcementWrites = [];
    const announcement = {};
    Object.defineProperty(announcement, "textContent", {
      set(value) { announcementWrites.push(value); },
    });
    const recommendationSection = {
      classList: { remove: vi.fn(), add: vi.fn() },
      get offsetWidth() { return 1; },
    };
    const shelfPills = {
      innerHTML: "",
      querySelector: vi.fn(() => recommendationSection),
    };
    const stats = { innerHTML: "" };
    const header = { hidden: false };
    vi.stubGlobal("document", {
      getElementById(id) {
        return ({
          "shelf-pills": shelfPills,
          "quick-shelf-header": header,
          "journey-stats": stats,
          "recommendation-announcement": announcement,
        })[id] ?? null;
      },
    });

    try {
      renderQuickShelf(makeState({ completed: ["final-empire"] }), { highlightRecommendations: true });
      renderQuickShelf(makeState({ completed: ["final-empire", "well-of-ascension"] }), { highlightRecommendations: true });

      const message = "New reading recommendations are available.";
      const messageIndexes = announcementWrites
        .map((value, index) => value === message ? index : -1)
        .filter((index) => index !== -1);
      expect(messageIndexes).toHaveLength(2);
      for (const index of messageIndexes) expect(announcementWrites[index - 1]).toBe("");
    } finally {
      vi.unstubAllGlobals();
    }
  });
});


describe("reading journey focus restoration", () => {
  it("focuses the matching book spine after a shelf action re-renders the journey", () => {
    const matchingBook = { dataset: { jump: "reading-work" }, focus: vi.fn() };
    const otherBook = { dataset: { jump: "up-next-work" }, focus: vi.fn() };
    const shelfPills = {
      querySelectorAll: vi.fn(() => [otherBook, matchingBook]),
    };
    vi.stubGlobal("document", {
      getElementById: vi.fn(() => shelfPills),
    });

    try {
      focusJourneyBook("reading-work");
      expect(matchingBook.focus).toHaveBeenCalledOnce();
      expect(otherBook.focus).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("does nothing when the book no longer has a shelf entry", () => {
    vi.stubGlobal("document", {
      getElementById: vi.fn(() => ({ querySelectorAll: () => [] })),
    });

    try {
      expect(() => focusJourneyBook("missing-work")).not.toThrow();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
