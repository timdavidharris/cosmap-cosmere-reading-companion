import { describe, expect, it } from "vitest";
import { drawShareProgressImage, getShareImageDimensions } from "../src/lib/shareImage.js";

const baseData = {
  progress: { completed: 12, total: 80, percentage: 15 },
  journey: [],
  unlockedAchievementCount: 3,
  currentlyReading: [],
};

describe("share progress image layout", () => {

  it("draws an app-style semicircular progress gauge and adjacent achievement count", () => {
    const calls = { arcs: [], labels: [], cards: [], scales: [] };
    const context = {
      beginPath() {},
      scale(...args) { calls.scales.push(args); },
      arc(...args) { calls.arcs.push(args); },
      fill() {},
      stroke() {},
      fillRect() {},
      roundRect(...args) { calls.cards.push(args); },
      moveTo() {},
      lineTo() {},
      measureText(text) { return { width: String(text).length * 10 }; },
      fillText(text) { calls.labels.push(String(text)); },
    };
    const canvas = { getContext: () => context };

    drawShareProgressImage(canvas, {
      ...baseData,
      progress: { completed: 12, total: 80, percentage: 15 },
      unlockedAchievementCount: 4,
    });

    expect(calls.arcs.some(([, , , start, end]) => start === Math.PI && end === Math.PI * 2)).toBe(true);
    expect(calls.labels).toContain("15%");
    expect(calls.labels).toContain("4");
    expect(calls.labels).toContain("ACHIEVEMENTS");
    expect(calls.arcs.some(([, , radius]) => radius === 25)).toBe(true);
    expect(calls.scales).toEqual([[0.855, 0.855]]);
    expect(calls.cards.slice(0, 2).map(([, , width, height, radius]) => [width, height, radius])).toEqual([
      [490, 166, 18],
      [490, 166, 18],
    ]);
  });

  it("includes the image generation date in the footer", () => {
    const labels = [];
    const context = {
      beginPath() {},
      scale() {},
      arc() {},
      fill() {},
      stroke() {},
      fillRect() {},
      roundRect() {},
      moveTo() {},
      lineTo() {},
      measureText(text) { return { width: String(text).length * 10 }; },
      fillText(text) { labels.push(String(text)); },
    };

    drawShareProgressImage({ getContext: () => context }, baseData);

    expect(labels.some((label) => /^Generated .+/.test(label))).toBe(true);
  });

  it("uses a portrait share-image canvas at a consistent width", () => {
    const dimensions = getShareImageDimensions(baseData);

    expect(dimensions.width).toBe(1026);
    expect(dimensions.height).toBeGreaterThanOrEqual(958);
  });

  it("allocates additional height for journey milestones", () => {
    const one = getShareImageDimensions({
      ...baseData,
      journey: [{ type: "work", title: "The Final Empire", status: "Complete" }],
    });
    const many = getShareImageDimensions({
      ...baseData,
      journey: Array.from({ length: 8 }, (_, index) => ({
        type: "work",
        title: `Completed work number ${index + 1}`,
        status: "Complete",
      })),
    });

    expect(many.height).toBeGreaterThan(one.height);
  });

  it("allocates space for optional currently-reading titles", () => {
    const withoutCurrentReads = getShareImageDimensions(baseData);
    const withCurrentReads = getShareImageDimensions({
      ...baseData,
      currentlyReading: [
        { title: "The Way of Kings" },
        { title: "Words of Radiance" },
      ],
    });

    expect(withCurrentReads.height).toBeGreaterThan(withoutCurrentReads.height);
  });

  it("omits current-reading layout space when the section is disabled", () => {
    const withCurrentReads = getShareImageDimensions({
      ...baseData,
      currentlyReading: [{ title: "The Way of Kings" }],
    });
    const hiddenCurrentReads = getShareImageDimensions({
      ...baseData,
      currentlyReading: [{ title: "The Way of Kings" }],
    }, { includeCurrentlyReading: false });

    expect(hiddenCurrentReads.height).toBeLessThan(withCurrentReads.height);
  });


  it("renders each currently-reading work in its own card", () => {
    const cards = [];
    const context = {
      beginPath() {},
      scale() {},
      arc() {},
      fill() {},
      stroke() {},
      fillRect() {},
      roundRect(...args) { cards.push(args); },
      moveTo() {},
      lineTo() {},
      measureText(text) { return { width: String(text).length * 10 }; },
      fillText() {},
    };

    drawShareProgressImage({ getContext: () => context }, {
      ...baseData,
      currentlyReading: [
        { title: "A first current read" },
        { title: "A second current read" },
      ],
    });

    // The first two cards are the progress and achievement summaries.
    // Each current read should then add one independent card.
    expect(cards.slice(2)).toHaveLength(2);
    expect(cards.slice(2).map(([, y, width, height, radius]) => ({
      y, width, height, radius,
    }))).toEqual([
      { y: expect.any(Number), width: 1024, height: 80, radius: 18 },
      { y: expect.any(Number), width: 1024, height: 80, radius: 18 },
    ]);
    expect(cards[3][1]).toBeGreaterThan(cards[2][1]);
  });

  it("reserves more space for longer milestone labels", () => {
    const short = getShareImageDimensions({
      ...baseData,
      journey: [{ type: "series", label: "Mistborn", completedCount: 3, totalCount: 5 }],
    });
    const long = getShareImageDimensions({
      ...baseData,
      journey: [{
        type: "series",
        label: "A particularly long series label that should wrap across multiple lines",
        completedCount: 3,
        totalCount: 5,
      }],
    });

    expect(long.height).toBeGreaterThan(short.height);
  });
});
