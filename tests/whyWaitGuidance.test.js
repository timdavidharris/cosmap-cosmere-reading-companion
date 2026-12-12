import { describe, expect, it } from "vitest";
import WORKS from "../src/data/works.json" with { type: "json" };
import { BOOKS, getWhyWaitOptions } from "../src/lib/catalog.js";
import { WHY_WAIT_OPTIONS, WHY_WAIT_OPTION_IDS, resolveWhyWaitOptions } from "../src/lib/whyWaitGuidance.js";
import { renderWhyWait } from "../src/ui/bookViews.js";
import { validateWorksCatalog } from "../src/lib/catalogValidation.js";

describe("canonical Why wait guidance", () => {
  it("uses the approved concise, perspective-aligned copy", () => {
    expect(WHY_WAIT_OPTIONS).toEqual({
      "series-continuity": "Continues an established story or character journey.",
      "setting-magic": "Builds on a world or magic system introduced earlier.",
      "cosmere-mechanics": "Relies on shared rules of Cosmere magic.",
      "cosmere-lore": "Draws on wider Cosmere history and connections.",
      "timeline-placement": "Builds on earlier events in the Cosmere timeline.",
    });
    expect(WHY_WAIT_OPTION_IDS).toHaveLength(5);
  });

  it("assigns every catalog work one or more known, non-duplicated options", () => {
    expect(BOOKS).toHaveLength(35);
    for (const work of WORKS) {
      expect(work.unlockHints.length).toBeGreaterThan(0);
      expect(work.unlockHints.every((id) => WHY_WAIT_OPTION_IDS.includes(id))).toBe(true);
      expect(new Set(work.unlockHints).size).toBe(work.unlockHints.length);
    }
    expect(validateWorksCatalog(WORKS)).toEqual([]);
  });

  it("resolves only approved labels and omits unknown option IDs", () => {
    expect(resolveWhyWaitOptions(["setting-magic", "not-approved"])).toEqual([
      WHY_WAIT_OPTIONS["setting-magic"],
    ]);
  });

  it("renders approved copy rather than internal option IDs", () => {
    const work = BOOKS.find((item) => item.id === "warbreaker");
    const html = renderWhyWait(work, []);
    expect(html).toContain(WHY_WAIT_OPTIONS["setting-magic"]);
    expect(html).toContain(WHY_WAIT_OPTIONS["cosmere-lore"]);
    expect(html).not.toContain("setting-magic");
    expect(html).not.toContain("cosmere-lore");
  });

  it("keeps approved high-level guidance available regardless of completion state", () => {
    const work = BOOKS.find((item) => item.id === "way-of-kings");
    expect(getWhyWaitOptions(work, [])).toEqual(getWhyWaitOptions(work, [work.id]));
  });
});
