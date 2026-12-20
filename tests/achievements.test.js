import { describe, expect, it } from "vitest";
import { bindAchievements, notifyNewAchievements, renderAchievements } from "../src/ui/achievements.js";
import { COLLECTIONS, WORKS } from "../src/lib/catalog.js";
import {
  ACHIEVEMENTS,
  ACHIEVEMENT_CATEGORIES,
  getAchievementOverview,
  getNewlyUnlockedAchievements,
  validateAchievementDefinitions,
} from "../src/lib/achievements.js";

describe("derived reader achievements", () => {
  it("defines exactly the three approved categories", () => {
    expect(ACHIEVEMENT_CATEGORIES).toEqual(["Worlds", "Series & Arcs", "Cosmere Milestones", "Extras"]);
    expect(new Set(ACHIEVEMENTS.map(({ category }) => category))).toEqual(new Set(ACHIEVEMENT_CATEGORIES));
  });

  it("validates the curated registry against canonical work IDs", () => {
    expect(validateAchievementDefinitions()).toEqual([]);
    expect(ACHIEVEMENTS.every(({ id }) => typeof id === "string" && id.length > 0)).toBe(true);
  });

  it("calculates work-group progress from canonical completed IDs only", () => {
    const achievement = ACHIEVEMENTS.find(({ id }) => id === "series-mistborn-era-one");
    const overview = getAchievementOverview(["final-empire", "well-of-ascension"]);
    expect(overview.lockedCount).toBe(ACHIEVEMENTS.length - 1);
    expect(overview.unlocked.some(({ id }) => id === achievement.id)).toBe(false);
    expect(getAchievementOverview([...achievement.rule.workIds]).unlocked.some(({ id }) => id === achievement.id)).toBe(true);
  });

  it("calculates numeric milestones against their fixed eligible population", () => {
    const one = getAchievementOverview(["warbreaker"]);
    const five = getAchievementOverview(["warbreaker", "final-empire", "elantris", "way-of-kings", "white-sand"]);
    expect(one.unlocked.some(({ id }) => id === "cosmere-first-step")).toBe(true);
    expect(one.unlockedCount).toBe(1);
    expect(five.unlocked.some(({ id }) => id === "cosmere-five-works")).toBe(true);
    expect(five.unlockedCount).toBe(2);
  });

  it("keeps Extras out of main milestones and awards a separate Extras completion achievement", () => {
    const extrasAchievement = ACHIEVEMENTS.find(({ id }) => id === "extras-complete");
    expect(extrasAchievement.category).toBe("Extras");
    expect(extrasAchievement.rule.workIds).toHaveLength(10);

    const allExtras = getAchievementOverview(extrasAchievement.rule.workIds);
    expect(allExtras.unlocked.some(({ id }) => id === "extras-complete")).toBe(true);
    expect(allExtras.unlocked.some(({ id }) => id === "cosmere-first-step")).toBe(false);

    const mainMilestone = getAchievementOverview(["scadrial-essay", "eleventh-metal"]);
    expect(mainMilestone.unlocked.some(({ id }) => id === "cosmere-first-step")).toBe(false);
  });

  it("is retroactive and relocks when a completion is reversed", () => {
    const achievement = ACHIEVEMENTS.find(({ id }) => id === "world-sel");
    const completed = [...achievement.rule.workIds];
    const earned = getAchievementOverview(completed);
    const reversed = getAchievementOverview(completed.slice(1));

    expect(earned.unlockedCount).toBeGreaterThan(0);
    expect(earned.unlocked.some(({ id }) => id === achievement.id)).toBe(true);
    expect(reversed.unlocked.some(({ id }) => id === achievement.id)).toBe(false);
    expect(reversed.lockedCount).toBe(ACHIEVEMENTS.length - reversed.unlockedCount);
  });

  it("returns unlocked names but never exposes locked achievement identities", () => {
    const earned = ACHIEVEMENTS.find(({ id }) => id === "world-sel");
    const overview = getAchievementOverview(earned.rule.workIds);
    const serialized = JSON.stringify(overview);

    expect(overview.unlocked).toContainEqual({ id: earned.id, title: earned.title, category: earned.category, description: earned.description });
    expect(overview).toHaveProperty("lockedCount");
    expect(overview).not.toHaveProperty("locked");
    expect(serialized).toContain(earned.title);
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
    expect(overview.lockedCount).toBe(0);
  });

  it("shows unlocked names and only an aggregate count for locked achievements", () => {
    const earned = ACHIEVEMENTS.find(({ id }) => id === "world-sel");
    const locked = ACHIEVEMENTS.find(({ id }) => id === "world-scadrial");
    const nodes = {
      "achievements-unlocked": { innerHTML: "" },
      "achievements-locked-count": { textContent: "" },
      "achievements-modal-locked-count": { textContent: "" },
      "achievements-unlocked-count": { textContent: "" },
      "achievements-trigger": { setAttribute: (name, value) => { nodes.triggerLabel = value; } },
    };
    const previousDocument = globalThis.document;
    globalThis.document = { getElementById: (id) => nodes[id] ?? null };
    try {
      renderAchievements(earned.rule.workIds);
      expect(nodes["achievements-locked-count"].textContent).toBe(`${ACHIEVEMENTS.length - 2} locked`);
      expect(nodes["achievements-modal-locked-count"].textContent).toBe(String(ACHIEVEMENTS.length - 2));
      expect(nodes["achievements-unlocked-count"].textContent).toBe("2 unlocked");
      expect(nodes.triggerLabel).toContain("2 unlocked");
      expect(nodes["achievements-unlocked"].innerHTML).toContain(earned.title);
      expect(nodes["achievements-unlocked"].innerHTML).toContain(`Unlocked by: ${earned.description}`);
      expect(nodes["achievements-unlocked"].innerHTML).not.toContain(locked.title);
      expect(nodes["achievements-unlocked"].innerHTML).not.toContain(locked.id);
      expect(nodes["achievements-unlocked"].innerHTML).not.toContain(locked.description);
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


describe("achievement unlock notifications", () => {
  it("returns only achievements newly unlocked by a progress change", () => {
    const before = ["warbreaker"];
    const after = ["warbreaker", "final-empire", "elantris", "way-of-kings", "white-sand"];
    const newlyUnlocked = getNewlyUnlockedAchievements(before, after);

    expect(newlyUnlocked.map(({ id }) => id)).toEqual(["cosmere-five-works"]);
    expect(newlyUnlocked.every(({ title }) => typeof title === "string")).toBe(true);
  });

  it("does not notify when progress is reversed or remains unchanged", () => {
    const completed = ["warbreaker", "final-empire", "elantris", "way-of-kings", "white-sand"];

    expect(getNewlyUnlockedAchievements(completed, ["warbreaker"])).toEqual([]);
    expect(getNewlyUnlockedAchievements(completed, completed)).toEqual([]);
  });

  it("groups multiple achievements earned by a single progress change", () => {
    const selAchievement = ACHIEVEMENTS.find(({ id }) => id === "world-sel");
    const before = [...selAchievement.rule.workIds.slice(0, 3), "warbreaker"];
    const after = [...selAchievement.rule.workIds, "warbreaker"];
    const newlyUnlocked = getNewlyUnlockedAchievements(before, after);

    expect(newlyUnlocked.map(({ id }) => id)).toEqual(["world-sel", "cosmere-five-works"]);
  });
});


describe("achievement notification interactions", () => {
  function createButton() {
    const listeners = {};
    return {
      listeners,
      addEventListener: (type, callback) => { listeners[type] = callback; },
      click: () => listeners.click?.(),
    };
  }

  it("opens the achievements modal from the toast and clears the toast", () => {
    const trigger = createButton();
    trigger.classList = { remove() {} };
    const toastOpen = createButton();
    const toastClose = createButton();
    const close = createButton();
    const modal = { open: false, showModal() { this.open = true; }, close() { this.open = false; } };
    const toast = { hidden: false };
    const previousDocument = globalThis.document;
    const previousWindow = globalThis.window;
    globalThis.document = {
      getElementById: (id) => ({
        "achievements-trigger": trigger,
        "achievements-modal": modal,
        "achievements-close": close,
        "achievement-unlock-open": toastOpen,
        "achievement-unlock-dismiss": toastClose,
        "achievement-unlock-toast": toast,
      })[id] ?? null,
    };
    globalThis.window = { clearTimeout() {} };

    try {
      bindAchievements();
      toastOpen.click();

      expect(modal.open).toBe(true);
      expect(toast.hidden).toBe(true);
    } finally {
      if (previousDocument === undefined) delete globalThis.document;
      else globalThis.document = previousDocument;
      if (previousWindow === undefined) delete globalThis.window;
      else globalThis.window = previousWindow;
    }
  });



  it("removes the previous confetti layer when a new unlock starts another burst", () => {
    const layers = [];
    const timers = new Map();
    let nextTimer = 1;
    const toast = { hidden: true };
    const message = { textContent: "" };
    const trigger = {
      offsetWidth: 0,
      classList: { remove() {}, add() {} },
    };
    const makeElement = () => ({
      style: { setProperty() {} },
      classList: { add() {}, remove() {} },
      setAttribute() {},
      append() {},
      remove() { this.removed = true; },
    });
    const previousDocument = globalThis.document;
    const previousWindow = globalThis.window;
    globalThis.document = {
      getElementById: (id) => ({
        "achievement-unlock-toast": toast,
        "achievement-unlock-message": message,
        "achievements-trigger": trigger,
      })[id] ?? null,
      createElement: () => makeElement(),
      body: { append: (layer) => layers.push(layer) },
    };
    globalThis.window = {
      matchMedia: () => ({ matches: false }),
      clearTimeout: (id) => timers.delete(id),
      setTimeout: (callback) => {
        const id = nextTimer++;
        timers.set(id, callback);
        return id;
      },
    };

    try {
      notifyNewAchievements([], ["warbreaker"]);
      const firstLayer = layers[0];
      expect(firstLayer.removed).not.toBe(true);

      notifyNewAchievements(["warbreaker"], ["warbreaker", "final-empire", "elantris", "way-of-kings", "white-sand"]);
      const secondLayer = layers[1];

      expect(firstLayer.removed).toBe(true);
      expect(secondLayer.removed).not.toBe(true);
      for (const callback of timers.values()) callback();
      expect(secondLayer.removed).toBe(true);
    } finally {
      if (previousDocument === undefined) delete globalThis.document;
      else globalThis.document = previousDocument;
      if (previousWindow === undefined) delete globalThis.window;
      else globalThis.window = previousWindow;
    }
  });

  it("dismisses the toast without opening the achievements modal", () => {
    const trigger = createButton();
    trigger.classList = { remove() {} };
    const toastOpen = createButton();
    const toastClose = createButton();
    const close = createButton();
    const modal = { open: false, showModal() { this.open = true; }, close() { this.open = false; } };
    const toast = { hidden: false };
    const previousDocument = globalThis.document;
    const previousWindow = globalThis.window;
    globalThis.document = {
      getElementById: (id) => ({
        "achievements-trigger": trigger,
        "achievements-modal": modal,
        "achievements-close": close,
        "achievement-unlock-open": toastOpen,
        "achievement-unlock-dismiss": toastClose,
        "achievement-unlock-toast": toast,
      })[id] ?? null,
    };
    globalThis.window = { clearTimeout() {} };

    try {
      bindAchievements();
      toastClose.click();

      expect(toast.hidden).toBe(true);
      expect(modal.open).toBe(false);
    } finally {
      if (previousDocument === undefined) delete globalThis.document;
      else globalThis.document = previousDocument;
      if (previousWindow === undefined) delete globalThis.window;
      else globalThis.window = previousWindow;
    }
  });
});
