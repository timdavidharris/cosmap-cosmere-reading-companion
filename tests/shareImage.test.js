import { describe, expect, it } from "vitest";
import { getShareImageDimensions } from "../src/lib/shareImage.js";

const baseData = {
  progress: { completed: 12, total: 80, percentage: 15 },
  journey: [],
  unlockedAchievementCount: 3,
  currentlyReading: [],
};

describe("share progress image layout", () => {
  it("uses a portrait share-image canvas at a consistent width", () => {
    const dimensions = getShareImageDimensions(baseData);

    expect(dimensions.width).toBe(1200);
    expect(dimensions.height).toBeGreaterThanOrEqual(1120);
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
