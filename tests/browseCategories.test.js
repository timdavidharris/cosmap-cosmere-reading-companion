import { describe, expect, it } from "vitest";
import { BROWSE_CATEGORIES, getBrowseCategories } from "../src/lib/browseCategories.js";
import { BOOKS } from "../src/lib/catalog.js";

describe("browse categories", () => {
  it("exposes the seven canonical reader-facing categories", () => {
    expect(BROWSE_CATEGORIES).toEqual([
      "Adventure & Action",
      "Mystery & Intrigue",
      "Dark & Intense",
      "Magic & Worldbuilding",
      "Light & Heartwarming",
      "Character-Driven",
      "Short Reads",
    ]);
  });

  it("stores only canonical, deduplicated categories on every catalog work", () => {
    for (const work of BOOKS) {
      expect(work.browseCategories.length).toBeGreaterThan(0);
      expect(new Set(work.browseCategories).size).toBe(work.browseCategories.length);
      expect(work.browseCategories.every((category) => BROWSE_CATEGORIES.includes(category))).toBe(true);
      expect(Object.hasOwn(work, "moods")).toBe(false);
    }
  });

  it("returns browse categories regardless of completion status", () => {
    for (const work of BOOKS) {
      expect(getBrowseCategories(work, [])).toEqual(work.browseCategories);
      expect(getBrowseCategories(work, [work.id])).toEqual(work.browseCategories);
    }
  });

  it("returns directly assigned canonical categories without translation", () => {
    expect(getBrowseCategories({
      id: "synthetic-work",
      browseCategories: ["Dark & Intense", "Magic & Worldbuilding"],
    })).toEqual(["Dark & Intense", "Magic & Worldbuilding"]);
  });
});
