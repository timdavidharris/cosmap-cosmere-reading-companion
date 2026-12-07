import { describe, expect, it } from "vitest";
import { MOOD_GROUPS, getMoodGroups } from "../src/lib/moods.js";
import { BOOKS } from "../src/lib/progress.js";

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

  it("maps each book's original mood tags to its matching broad categories", () => {
    for (const book of BOOKS) {
      const groups = getMoodGroups(book, [book.id]);
      for (const mood of book.moods) {
        const isFilterMood = Object.values(MOOD_GROUPS).some((moods) => moods.includes(mood));
        if (isFilterMood) {
          expect(groups.length).toBeGreaterThan(0);
        }
      }
    }
  });

  it("allows a book to match more than one category", () => {
    expect(getMoodGroups({ id: "synthetic-work", moods: ["Dark / Thriller", "Apocalyptic Stakes", "Cosmere Lore Deep-Dive"] }, ["synthetic-work"]))
      .toEqual(["Dark & Intense", "Magic & Worldbuilding"]);
  });
});
