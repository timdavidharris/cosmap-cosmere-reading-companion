import { afterEach, describe, expect, it } from "vitest";
import { COLLECTIONS, WORKS, getProgressByWorkType } from "../src/lib/catalog.js";
import { bindProgressBreakdown, renderProgressBreakdown } from "../src/ui/header.js";

const originalDocument = globalThis.document;
afterEach(() => {
  if (originalDocument === undefined) delete globalThis.document;
  else globalThis.document = originalDocument;
});

describe("completed work breakdown by type", () => {
  it("includes every canonical work type, including types with no completions", () => {
    const breakdown = getProgressByWorkType([]);
    const expectedTypes = new Set(WORKS.filter(({ progressCategory }) => progressCategory === "main").map(({ workType }) => workType));

    expect(new Set(breakdown.map(({ workType }) => workType))).toEqual(expectedTypes);
    expect(breakdown.every(({ completed }) => completed === 0)).toBe(true);
    expect(breakdown.reduce((sum, { total }) => sum + total, 0)).toBe(25);
  });

  it("counts distinct completed canonical works and excludes collection records", () => {
    const firstNovel = WORKS.find(({ workType }) => workType === "Novel");
    const anotherNovel = WORKS.find(({ workType, id }) => workType === "Novel" && id !== firstNovel.id);
    const breakdown = getProgressByWorkType([
      firstNovel.id,
      firstNovel.id,
      anotherNovel.id,
      COLLECTIONS[0].id,
      "not-a-canonical-work",
    ]);
    const novelGroup = breakdown.find(({ workType }) => workType === "Novel");

    expect(novelGroup.completed).toBe(2);
    expect(breakdown.reduce((sum, { completed }) => sum + completed, 0)).toBe(2);
    expect(breakdown.reduce((sum, { total }) => sum + total, 0)).toBe(WORKS.length);
  });

  it("keeps per-type totals and completions aligned with the canonical catalog", () => {
    const completedIds = WORKS.filter(({ progressCategory }, index) => progressCategory === "main" && index % 3 === 0).map(({ id }) => id);
    const breakdown = getProgressByWorkType(completedIds);

    expect(breakdown.reduce((sum, { completed }) => sum + completed, 0)).toBe(completedIds.length);
    expect(breakdown.reduce((sum, { total }) => sum + total, 0)).toBe(WORKS.length);
  });
});

function createNode() {
  const listeners = {};
  return {
    dataset: {},
    attributes: {},
    listeners,
    open: false,
    addEventListener(type, callback) { listeners[type] = callback; },
    setAttribute(name, value) { this.attributes[name] = value; },
    focus() { this.focused = true; },
    click(event = {}) { listeners.click?.({ target: this, ...event }); },
    showModal() { this.open = true; },
    close() { this.open = false; listeners.close?.(); },
  };
}

describe("progress breakdown dialog", () => {
  it("opens from the gauge and restores focus when closed", () => {
    const trigger = createNode();
    const dialog = createNode();
    const closeButton = createNode();
    globalThis.document = {
      getElementById: (id) => ({
        "journey-progress": trigger,
        "progress-breakdown-dialog": dialog,
        "progress-breakdown-close": closeButton,
      })[id] ?? null,
    };

    bindProgressBreakdown();
    trigger.click();
    expect(dialog.open).toBe(true);
    expect(trigger.attributes["aria-expanded"]).toBe("true");

    closeButton.click();
    expect(dialog.open).toBe(false);
    expect(trigger.attributes["aria-expanded"]).toBe("false");
    expect(trigger.focused).toBe(true);
  });

  it("renders only work-type labels and refreshed aggregate counts", () => {
    const list = { innerHTML: "" };
    globalThis.document = { getElementById: (id) => id === "progress-breakdown-list" ? list : null };

    renderProgressBreakdown({ completed: ["warbreaker"] });
    const firstRender = list.innerHTML;
    renderProgressBreakdown({ completed: ["warbreaker", "final-empire"] });

    expect(list.innerHTML).not.toBe(firstRender);
    expect(list.innerHTML).toContain("Novel");
    expect(list.innerHTML).not.toContain("Essay");
    expect(list.innerHTML).not.toContain("Warbreaker");
    expect(list.innerHTML).not.toContain("Final Empire");
  });
});
