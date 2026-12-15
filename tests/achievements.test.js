import { describe, expect, it } from "vitest";
import { renderAchievements } from "../src/ui/achievements.js";
import { COLLECTIONS, WORKS } from "../src/lib/catalog.js";
import {
  ACHIEVEMENTS,
  ACHIEVEMENT_CATEGORIES,
  getAchievementOverview,
  validateAchievementDefinitions,
} from "../src/lib/achievements.js";

describe("derived reader achievements", () => {
  it("defines exactly the three approved categories", () => {
    expect(ACHIEVEMENT_CATEGORIES).toEqual(["Worlds", "Series & Arcs", "Cosmere Milestones"]);
    expect(new Set(ACHIEVEMENTS.map(({ category }) => category))).toEqual(new Set(ACHIEVEMENT_CATEGORIES));
  });

  it("validates the curated registry against canonical work IDs", () => {
    expect(validateAchievementDefinitions()).toEqual([]);
    expect(ACHIEVEMENTS.every(({ id }) => typeof id === "string" && id.length > 0)).toBe(true);
  });

  it("calculates work-group progress from canonical completed IDs only", () => {
    const achievement = ACHIEVEMENTS.find(({ id }) => id === "series-mistborn-era-one");
    const overview = getAchievementOverview(["final-empire", "well-of-ascension"]);
    const visible = overview.locked.find(({ id }) => id === achievement.id);

    expect(visible).toMatchObject({ completedCount: 2, requiredCount: 3, progressPercent: 67 });
    expect(getAchievementOverview([...achievement.rule.workIds]).locked.some(({ id }) => id === achievement.id)).toBe(false);
  });

  it("calculates numeric milestones against their fixed eligible population", () => {
    const one = getAchievementOverview(["warbreaker"]);
    const five = getAchievementOverview(["warbreaker", "final-empire", "elantris", "way-of-kings", "white-sand"]);
    const first = one.locked.find(({ id }) => id === "cosmere-first-step");
    const fifth = five.locked.find(({ id }) => id === "cosmere-five-works");

    expect(first).toBeUndefined();
    expect(one.unlockedCount).toBe(1);
    expect(fifth).toBeUndefined();
    expect(five.unlockedCount).toBe(2);
  });

  it("is retroactive and relocks when a completion is reversed", () => {
    const achievement = ACHIEVEMENTS.find(({ id }) => id === "world-sel");
    const completed = [...achievement.rule.workIds];
    const earned = getAchievementOverview(completed);
    const reversed = getAchievementOverview(completed.slice(1));

    expect(earned.unlockedCount).toBeGreaterThan(0);
    expect(earned.locked.some(({ id }) => id === achievement.id)).toBe(false);
    expect(reversed.locked.find(({ id }) => id === achievement.id)?.completedCount).toBe(achievement.rule.workIds.length - 1);
  });

  it("never returns unlocked achievement identities to presentation callers", () => {
    const earned = ACHIEVEMENTS.find(({ id }) => id === "world-sel");
    const overview = getAchievementOverview(earned.rule.workIds);
    const serialized = JSON.stringify(overview);

    expect(overview).not.toHaveProperty("unlocked");
    expect(overview.locked.every(({ id }) => id !== earned.id)).toBe(true);
    expect(serialized).not.toContain(earned.title);
    expect(serialized).not.toContain(earned.description);
  });

  it("keeps collection packaging out of completion requirements", () => {
    const collectionIds = new Set(COLLECTIONS.map(({ id }) => id));
    for (const achievement of ACHIEVEMENTS) {
      const ids = achievement.rule.type === "works"
        ? achievement.rule.workIds
        : achievement.rule.eligibleWorkIds;
      expect(ids.some((id) => collectionIds.has(id))).toBe(false);
      expect(ids.every((id) => WORKS.some((work) => work.id === id))).toBe(true);
    }
  });

  it("does not expand existing requirements when the catalog grows", () => {
    const extraWork = { id: "future-work" };
    const grownCatalog = [...WORKS, extraWork];
    const original = ACHIEVEMENTS.find(({ id }) => id === "cosmere-complete-catalog");
    const overview = getAchievementOverview([...original.rule.eligibleWorkIds, extraWork.id], ACHIEVEMENTS, grownCatalog);

    expect(original.rule.eligibleWorkIds).not.toContain(extraWork.id);
    expect(overview.unlockedCount).toBe(ACHIEVEMENTS.length);
  });

  it("keeps unlocked identities out of rendered text and accessibility attributes", () => {
    const earned = ACHIEVEMENTS.find(({ id }) => id === "world-sel");
    const nodes = {
      "achievements-content": { innerHTML: "" },
      "achievements-count": { textContent: "" },
    };
    const previousDocument = globalThis.document;
    globalThis.document = { getElementById: (id) => nodes[id] ?? null };
    try {
      renderAchievements(earned.rule.workIds);
      expect(nodes["achievements-count"].textContent).toBe("2 achievements unlocked");
      expect(nodes["achievements-content"].innerHTML).not.toContain(earned.title);
      expect(nodes["achievements-content"].innerHTML).not.toContain(earned.description);
      expect(nodes["achievements-content"].innerHTML).not.toContain(earned.id);
    } finally {
      if (previousDocument === undefined) delete globalThis.document;
      else globalThis.document = previousDocument;
    }
  });

  it("rejects malformed categories, rules, thresholds, duplicate IDs, and work references", () => {
    const invalid = [
      { id: "same", category: "Magic Systems", title: "x", description: "y", rule: { type: "works", workIds: ["warbreaker"] } },
      { id: "same", category: "Worlds", title: "x", description: "y", rule: { type: "works", workIds: ["warbreaker", "warbreaker"] } },
      { id: "bad-ref", category: "Worlds", title: "x", description: "y", rule: { type: "works", workIds: ["missing-work"] } },
      { id: "bad-threshold", category: "Cosmere Milestones", title: "x", description: "y", rule: { type: "count", threshold: 0, eligibleWorkIds: ["warbreaker"] } },
      { id: "bad-population", category: "Cosmere Milestones", title: "x", description: "y", rule: { type: "count", threshold: 2, eligibleWorkIds: ["warbreaker"] } },
      { id: "bad-rule", category: "Worlds", title: "x", description: "y", rule: { type: "dynamic" } },
    ];
    const errors = validateAchievementDefinitions(invalid);

    expect(errors.length).toBeGreaterThanOrEqual(6);
    expect(errors.some((error) => error.includes("unsupported category"))).toBe(true);
    expect(errors.some((error) => error.includes("Duplicate achievement ID"))).toBe(true);
    expect(errors.some((error) => error.includes("duplicate work reference"))).toBe(true);
    expect(errors.some((error) => error.includes("unknown work"))).toBe(true);
    expect(errors.some((error) => error.includes("invalid threshold"))).toBe(true);
    expect(errors.some((error) => error.includes("unsupported rule type"))).toBe(true);
  });
});
