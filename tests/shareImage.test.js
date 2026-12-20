import { describe, expect, it } from "vitest";
import { drawShareProgressImage, getShareImageDimensions } from "../src/lib/shareImage.js";

const baseData = {
  progress: { completed: 12, total: 80, percentage: 15 },
  journey: [],
  extrasProgress: { completed: 3, total: 10, percentage: 30 },
  unlockedAchievementCount: 3,
  currentlyReading: [],
};

describe("share progress image layout", () => {

  it("draws an app-style semicircular progress gauge and adjacent achievement count", () => {
    const calls = { arcs: [], labels: [], alignedLabels: [], cards: [], scales: [] };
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
      fillText(text, x, y) {
        calls.labels.push(String(text));
        calls.alignedLabels.push({ text: String(text), x, y, align: context.textAlign });
      },
    };
    const canvas = { getContext: () => context };

    drawShareProgressImage(canvas, {
      ...baseData,
      progress: { completed: 12, total: 80, percentage: 15 },
      unlockedAchievementCount: 4,
    }, { includeExtras: true });

    expect(calls.arcs.some(([, , , start, end]) => start === Math.PI && end === Math.PI * 2)).toBe(true);
    expect(calls.labels).toContain("15%");
    expect(calls.alignedLabels.find(({ text }) => text === "15%").y).toBe(416);
    expect(calls.labels).toContain("12 / 80");
    expect(calls.labels).toContain("works completed");
    expect(calls.labels).toContain("BEYOND THE MAIN JOURNEY");
    expect(calls.labels).toContain("Extras collection");
    expect(calls.labels).toContain("3 of 10 complete");
    expect(calls.labels).toContain("Stories, essays, and other supplementary works");
    expect(calls.labels).toContain("4");
    expect(calls.labels).not.toContain("Individual milestone");
    const gauge = calls.arcs.find(([, , radius]) => radius === 76);
    expect(gauge[0]).toBe(88 + 142);
    const completedCounter = calls.alignedLabels.find(({ text }) => text === "12 / 80");
    expect(completedCounter.x).toBe(88 + 366);
    expect(completedCounter.x).toBeGreaterThan(gauge[0]);
    expect(calls.labels).toContain("ACHIEVEMENTS");
    const achievementLabels = calls.alignedLabels.filter(({ text }) => (
      ["ACHIEVEMENTS", "4", "unlocked"].includes(text)
    ));
    expect(achievementLabels).toHaveLength(3);
    expect(achievementLabels.every(({ x, align }) => (
      x === achievementLabels[0].x && align === "center"
    ))).toBe(true);
    expect(achievementLabels.find(({ text }) => text === "4").y).toBe(404);
    expect(calls.arcs.some(([, , radius]) => radius === 25)).toBe(true);
    expect(calls.scales).toEqual([[0.855, 0.855]]);
    expect(calls.cards.slice(0, 2).map(([, , width, height, radius]) => [width, height, radius])).toEqual([
      [490, 166, 18],
      [490, 166, 18],
    ]);
  });

  it("uses the celebration border when the Extras collection is fully complete", () => {
    const renderStrokeStyles = (data, theme = "light") => {
      const strokeStyles = [];
      const context = {
        beginPath() {}, scale() {}, arc() {}, fill() {}, fillRect() {},
        roundRect() {}, moveTo() {}, lineTo() {},
        measureText(text) { return { width: String(text).length * 10 }; },
        fillText() {},
        stroke() { strokeStyles.push(context.strokeStyle); },
      };
      drawShareProgressImage({ getContext: () => context }, data, { includeExtras: true, theme });
      return strokeStyles;
    };

    const completeData = {
      ...baseData,
      extrasProgress: { completed: 10, total: 10, percentage: 100 },
    };
    const incompleteData = {
      ...baseData,
      extrasProgress: { completed: 9, total: 10, percentage: 90 },
    };

    expect(renderStrokeStyles(completeData, "light")).toContain("#c49a55");
    expect(renderStrokeStyles(completeData, "dark")).toContain("#e0b96e");
    expect(renderStrokeStyles(incompleteData, "light")).not.toContain("#c49a55");
  });

  it("omits the Extras section by default", () => {
    const labels = [];
    const context = {
      beginPath() {}, scale() {}, arc() {}, fill() {}, stroke() {}, fillRect() {},
      roundRect() {}, moveTo() {}, lineTo() {},
      measureText(text) { return { width: String(text).length * 10 }; },
      fillText(text) { labels.push(String(text)); },
    };
    drawShareProgressImage({ getContext: () => context }, baseData);
    expect(labels).not.toContain("BEYOND THE MAIN JOURNEY");
    expect(labels).not.toContain("Extras collection");
  });

  it("renders an optional display name and defaults to an anonymous image", () => {
    const labels = [];
    const context = {
      beginPath() {}, scale() {}, arc() {}, fill() {}, stroke() {}, fillRect() {},
      roundRect() {}, moveTo() {}, lineTo() {},
      measureText(text) { return { width: String(text).length * 10 }; },
      fillText(text) { labels.push(String(text)); },
    };
    drawShareProgressImage({ getContext: () => context }, baseData, { displayName: "  Reader One  " });
    expect(labels).toContain("Shared by Reader One");
    expect(labels).not.toContain("A personal reading snapshot");
    const anonymousLabels = [];
    const anonymousContext = { ...context, fillText(text) { anonymousLabels.push(String(text)); } };
    drawShareProgressImage({ getContext: () => anonymousContext }, baseData);
    expect(anonymousLabels).toContain("A personal reading snapshot");
  });

  it("celebrates completed journeys while preserving display-name attribution", () => {
    const labels = [];
    const arcs = [];
    const strokes = [];
    const context = {
      beginPath() {}, scale() {},
      arc(...args) { arcs.push(args); },
      fill() {},
      stroke() { strokes.push({ style: this.strokeStyle, width: this.lineWidth }); },
      fillRect() {}, roundRect() {}, moveTo() {}, lineTo() {},
      measureText(text) { return { width: String(text).length * 10 }; },
      fillText(text) { labels.push(String(text)); },
    };
    const completedData = {
      ...baseData,
      progress: { completed: 35, total: 35, percentage: 100 },
    };

    drawShareProgressImage({ getContext: () => context }, completedData);

    expect(labels).toContain("The journey so far: complete.");
    expect(arcs.some(([, , radius]) => radius === 89)).toBe(false);
    expect(strokes.slice(0, 2)).toEqual([
      { style: "#c49a55", width: 2 },
      { style: "#c49a55", width: 2 },
    ]);

    const namedLabels = [];
    const namedContext = {
      ...context,
      fillText(text) { namedLabels.push(String(text)); },
    };
    drawShareProgressImage({ getContext: () => namedContext }, completedData, { displayName: "Reader One" });
    expect(namedLabels).toContain("Shared by Reader One");
    expect(namedLabels).not.toContain("The journey so far: complete.");
  });

  it("omits the disclaimer and includes the site URL in the compact footer", () => {
    const positions = [];
    const dividerPositions = [];
    const context = {
      beginPath() {}, scale() {}, arc() {}, fill() {}, stroke() {}, fillRect() {},
      roundRect() {},
      moveTo(x, y) { dividerPositions.push({ x, y }); },
      lineTo() {},
      measureText(text) { return { width: String(text).length * 10 }; },
      fillText(text, x, y) { positions.push({ text: String(text), y }); },
    };
    const canvas = { getContext: () => context };
    drawShareProgressImage(canvas, {
      ...baseData,
      journey: Array.from({ length: 4 }, (_, index) => ({
        type: "work", title: `Synthetic completed work ${index + 1}`, status: "Complete",
      })),
    });
    const footer = positions.find((item) => item.text.startsWith("THECOSMAP.NETLIFY.APP"));
    expect(positions.some((item) => item.text.includes("PERSONAL READING JOURNEY"))).toBe(false);
    expect(footer.text).toContain("A SPOILER-SAFE COSMERE COMPANION");
    expect(footer.text).toMatch(/GENERATED [A-Z]+ \d{1,2}, \d{4}$/);
    expect(positions.filter((item) => item.text.includes("SPOILER-SAFE"))).toHaveLength(1);
    expect(footer.y).toBeGreaterThan(dividerPositions.at(-1).y);
    expect(footer.y - dividerPositions.at(-1).y).toBe(42);
    expect(canvas.height).toBeLessThan(1400);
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

    expect(labels.some((label) => /^THECOSMAP.NETLIFY.APP  ·  A SPOILER-SAFE COSMERE COMPANION  ·  GENERATED [A-Z]+ \d{1,2}, \d{4}$/.test(label))).toBe(true);
  });

  it("uses a portrait share-image canvas at a consistent width", () => {
    const dimensions = getShareImageDimensions(baseData);

    expect(dimensions.width).toBe(1026);
    expect(dimensions.height).toBeGreaterThanOrEqual(787);
  });

  it("reserves space for the Extras collection only when selected", () => {
    const withoutExtras = getShareImageDimensions(baseData);
    const withExtras = getShareImageDimensions(baseData, { includeExtras: true });
    expect(withExtras.height).toBeGreaterThan(withoutExtras.height);
    expect(withExtras.height - withoutExtras.height).toBeGreaterThan(0);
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
    const labels = [];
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
      fillText(text) { labels.push(String(text)); },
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
    const currentReadCards = cards.filter(([, , width, height, radius]) => (
      width === 1024 && height === 112 && radius === 18
    ));
    expect(currentReadCards).toHaveLength(2);
    expect(currentReadCards[1][1]).toBeGreaterThan(currentReadCards[0][1]);
    expect(labels).toContain("Reading");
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
        label: "A particularly long series label that should wrap across multiple lines and continue across several additional lines to verify that the generated image allocates enough vertical space for unusually long milestone titles",
        completedCount: 3,
        totalCount: 5,
      }],
    });

    expect(long.height).toBeGreaterThan(short.height);
  });
});
