import { describe, expect, it } from "vitest";
import { BOOKS, getWorkMetadataValue } from "../src/lib/catalog.js";
import { WHY_WAIT_OPTIONS } from "../src/lib/whyWaitGuidance.js";
import { getBookSearchText } from "../src/lib/filters.js";
import { renderCardPrerequisiteSection, renderWhyWait } from "../src/ui/bookViews.js";

const SENTINEL = "SYNTHETIC_RETIRED_METADATA_SENTINEL";
const work = {
  id: "synthetic-work",
  title: "Synthetic title",
  series: "Synthetic series",
  world: "Synthetic world",
  measurements: { pages: [{ value: 180, verificationStatus: "verified" }] },
  publicationDate: "2000-01-01",
  browseCategories: ["Adventure & Action"],
  unlockHints: ["setting-magic"],
  keyCharacters: [SENTINEL],
  crossovers: SENTINEL,
  relationships: [],
};

describe("always-visible browse categories", () => {
  it("keeps categories available on incomplete and completed works and in search", () => {
    for (const completedWorkIds of [[], ["synthetic-work"]]) {
      expect(getWorkMetadataValue(work, "browseCategories", completedWorkIds)).toEqual(["Adventure & Action"]);
      expect(getBookSearchText(work, completedWorkIds)).toContain("adventure & action");
    }
  });
});

describe("retired connection metadata", () => {
  it("is absent from every active catalog record", () => {
    for (const book of BOOKS) {
      expect(Object.hasOwn(book, "keyCharacters")).toBe(false);
      expect(Object.hasOwn(book, "crossovers")).toBe(false);
    }
  });

  it("fails closed for retired fields in metadata and search at every progress state", () => {
    for (const completedWorkIds of [[], ["synthetic-work"]]) {
      expect(getWorkMetadataValue(work, "keyCharacters", completedWorkIds)).toBeUndefined();
      expect(getWorkMetadataValue(work, "crossovers", completedWorkIds)).toBeUndefined();
      expect(getBookSearchText(work, completedWorkIds)).not.toContain(SENTINEL.toLowerCase());
    }
  });

  it("keeps approved locked-work guidance without rendering retired content", () => {
    expect(renderWhyWait(work)).toContain(WHY_WAIT_OPTIONS["setting-magic"]);
    expect(renderWhyWait(work)).not.toContain(SENTINEL);
    const html = renderCardPrerequisiteSection(work, "locked", [{ id: "prereq", title: "Prerequisite" }]);
    expect(html).toContain("Requires Groundwork From:");
    expect(html).toContain(WHY_WAIT_OPTIONS["setting-magic"]);
    expect(html).not.toContain(SENTINEL);
  });
});
