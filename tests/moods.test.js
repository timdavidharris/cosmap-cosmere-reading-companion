import { describe, expect, it } from "vitest";
import { MOOD_GROUPS, getMoodGroups } from "../src/lib/moods.js";
import { BOOKS } from "../src/lib/progress.js";

function approvedClaim(value) {
  return {
    value,
    context: null,
    review: {
      factualVerification: {
        status: "verified",
        evidence: [{ id: "synthetic-mood-source", sourceType: "official" }],
        reviewedValue: structuredClone(value),
        reviewedAt: "2026-12-09",
        uncertainty: null,
        reviewedUncertainty: null,
        reviewedEvidence: [{ id: "synthetic-mood-source", sourceType: "official" }],
      },
      spoilerReview: {
        status: "approved",
        visibilityRequirement: { type: "always" },
        reviewedAt: "2026-12-09",
        reviewedValue: structuredClone(value),
        reviewedContext: null,
        reviewedVisibilityRequirement: { type: "always" },
      },
    },
  };
}

describe("mood groups", () => {
  it("exposes the seven simplified reader-facing categories", () => {
    expect(Object.keys(MOOD_GROUPS)).toEqual([
      "Adventure & Action",
      "Mystery & Intrigue",
      "Dark & Intense",
      "Magic & Worldbuilding",
      "Light & Heartwarming",
      "Character-Driven",
      "Short Reads",
    ]);
  });

  it("does not expose mood groups from unreviewed catalog values", () => {
    for (const book of BOOKS) {
      expect(getMoodGroups(book, [book.id])).toEqual([]);
    }
  });

  it("maps approved synthetic mood claims to their broad categories", () => {
    expect(getMoodGroups({
      id: "synthetic-work",
      moods: approvedClaim(["Dark / Thriller", "Apocalyptic Stakes", "Cosmere Lore Deep-Dive"]),
    }, [])).toEqual(["Dark & Intense", "Magic & Worldbuilding"]);
  });
});
