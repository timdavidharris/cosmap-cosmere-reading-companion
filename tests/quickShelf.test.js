import { describe, expect, it } from "vitest";
import { renderJourneyContent, renderJourneySeries } from "../src/ui/quickShelf.js";

const makeState = (overrides = {}) => ({
  completed: [],
  readingIds: [],
  upNextIds: [],
  ...overrides,
});

const works = [
  { id: "reading-work", title: "Current title", series: "Sample Series", prereqs: [] },
  { id: "up-next-work", title: "Queued title", prereqs: [] },
  { id: "generic-unlocked", title: "Arbitrary unlocked title", prereqs: [] },
  { id: "recommended-work", title: "Suggested title", series: "Sample Series", prereqs: [] },
];

describe("reading journey series metadata", () => {
  it("omits the series line when a work has no series", () => {
    expect(renderJourneySeries({ title: "An essay" })).toBe("");
    expect(renderJourneySeries({ series: "" })).toBe("");
    expect(renderJourneySeries({ series: undefined })).toBe("");
  });

  it("renders and escapes a present series label", () => {
    expect(renderJourneySeries({ series: "Sample Series" }))
      .toBe('<span class="pick-series">Sample Series</span>');
    expect(renderJourneySeries({ series: "<unsafe>" }))
      .toBe('<span class="pick-series">&lt;unsafe&gt;</span>');
  });
});

describe("reading journey shelves and recommendations", () => {
  it("shows only reader-curated shelf items, not arbitrary unlocked works", () => {
    const html = renderJourneyContent(makeState({
      readingIds: ["reading-work"],
      upNextIds: ["up-next-work"],
    }), { books: works, recommendations: { continueJourney: null, changeOfPace: null } });

    expect(html).toContain("Currently Reading");
    expect(html).toContain("Up Next");
    expect(html).not.toContain("Arbitrary unlocked title");
    expect(html).not.toContain("Recommendations");
  });

  it("hides empty shelf categories and omits recommendations when none are eligible", () => {
    const html = renderJourneyContent(makeState(), {
      books: works,
      recommendations: { continueJourney: null, changeOfPace: null },
    });

    expect(html).toBe("");
  });

  it("renders recommendation paths separately with an explicit add-to-Up-Next action", () => {
    const html = renderJourneyContent(makeState({ completed: ["reading-work"] }), {
      books: works,
      recommendations: {
        continueJourney: { workId: "recommended-work", basis: "same-series" },
        changeOfPace: null,
      },
    });

    expect(html).toContain("Recommendations");
    expect(html).toContain("Continue your journey");
    expect(html).toContain("Suggested title");
    expect(html).toContain('data-upnext="recommended-work"');
    expect(html).toContain("Add to Up Next");
    expect(html).not.toContain("Arbitrary unlocked title");
  });

  it("renders both recommendation paths when both candidates are available", () => {
    const html = renderJourneyContent(makeState({ completed: ["reading-work"] }), {
      books: works,
      recommendations: {
        continueJourney: { workId: "recommended-work", basis: "same-series" },
        changeOfPace: { workId: "up-next-work", basis: "different-world", meaningfullyDifferentLength: true },
      },
    });

    expect(html).toContain("Continue your journey");
    expect(html).toContain("Need a change of pace?");
    expect(html.match(/data-upnext=/g)).toHaveLength(2);
  });

  it("does not render a recommendation when its work is missing or its title is unavailable", () => {
    const html = renderJourneyContent(makeState(), {
      books: works,
      recommendations: {
        continueJourney: { workId: "missing-work", basis: "same-series" },
        changeOfPace: null,
      },
    });

    expect(html).toBe("");
  });
});
