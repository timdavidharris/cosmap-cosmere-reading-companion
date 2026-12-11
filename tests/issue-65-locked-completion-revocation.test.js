import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const fixture = vi.hoisted(() => ({
  sentinel: "SYNTHETIC_LOCKED_OVERRIDE_SENTINEL",
  state: {
    completed: [],
    readingIds: [],
    upNextIds: [],
    activeTab: "all",
    moodFilter: "ALL",
    worldFilter: "ALL",
    searchQuery: "",
    sortBy: "readiness",
    viewMode: "cards",
  },
  bodyHandlers: {},
  refreshAll: vi.fn(),
  saveProgress: vi.fn(),
  setCompleted: vi.fn((state, id, isDone, options = {}) => {
    if (!isDone) {
      state.completed = state.completed.filter((item) => item !== id);
      return true;
    }
    if (!options.allowLocked) return false;
    state.completed = [...new Set([...state.completed, id])];
    return true;
  }),
}));

vi.mock("../src/state.js", () => ({ state: fixture.state }));
vi.mock("../src/lib/catalog.js", () => {
  const work = {
    id: "synthetic-locked-work",
    title: "Synthetic Locked Work",
    world: "Synthetic System",
  };
  return {
    BOOKS: [work],
    getStatus: (_work, completed = []) =>
      completed.includes(work.id) ? "completed" : "locked",
    getMissingPrereqs: () => [],
    getVisiblePublicationInclusions: () => [],
    getVisiblePublicationContentsForWork: () => [],
    getRecordedPublicationFormats: () => [],
    getRecordedAccessMedia: () => [],
    getVisiblePublicationMeasurements: () => [],

    getWorkMetadataValue: (_work, field, completed = []) => {
      if (field === "title") return work.title;
      if (field === "world") return work.world;
      if (field === "series" && completed.includes(work.id)) return fixture.sentinel;
      return undefined;
    },
  };
});
vi.mock("../src/lib/actions.js", () => ({
  setCompleted: fixture.setCompleted,
  toggleReading: vi.fn(),
  toggleUpNext: vi.fn(),
  clearProgress: vi.fn(),
}));
vi.mock("../src/lib/storage.js", () => ({ saveProgress: fixture.saveProgress }));
vi.mock("../src/ui/render.js", () => ({
  refreshAll: fixture.refreshAll,
  renderContent: vi.fn(),
}));
vi.mock("../src/ui/jump.js", () => ({ jumpToBook: vi.fn() }));
vi.mock("../src/ui/feedback.js", () => ({ bindFeedbackForm: vi.fn() }));

import { bindControls } from "../src/ui/controls.js";
import { renderContent } from "../src/ui/bookViews.js";

const contentArea = { innerHTML: "" };
const resultsSummary = { textContent: "" };

function element() {
  return {
    handlers: {},
    dataset: {},
    classList: { toggle: vi.fn() },
    style: {},
    addEventListener(type, callback) { this.handlers[type] = callback; },
    setAttribute: vi.fn(),
    showModal: vi.fn(),
    close: vi.fn(),
    appendChild: vi.fn(),
    open: false,
    value: "",
    returnValue: "",
  };
}

function installDocument() {
  const elements = new Map();
  const getElementById = (id) => {
    if (id === "content-area") return contentArea;
    if (id === "results-summary") return resultsSummary;
    if (!elements.has(id)) elements.set(id, element());
    return elements.get(id);
  };
  const viewToggle = element();
  const themeIcon = element();
  const body = {
    addEventListener(type, callback) { fixture.bodyHandlers[type] = callback; },
  };
  vi.stubGlobal("document", {
    getElementById,
    body,
    documentElement: { dataset: { theme: "light" } },
    querySelector: (selector) => selector === ".view-toggle" ? viewToggle
      : selector === ".theme-toggle-icon" ? themeIcon : null,
    querySelectorAll: () => [],
  });
  return { getElementById };
}

beforeEach(() => {
  fixture.state.completed = [];
  fixture.state.readingIds = [];
  fixture.state.upNextIds = [];
  fixture.state.activeTab = "all";
  fixture.state.moodFilter = "ALL";
  fixture.state.worldFilter = "ALL";
  fixture.state.searchQuery = "";
  fixture.state.sortBy = "readiness";
  fixture.state.viewMode = "cards";
  fixture.bodyHandlers = {};
  fixture.refreshAll.mockClear();
  fixture.saveProgress.mockClear();
  fixture.setCompleted.mockClear();
  contentArea.innerHTML = "";
  resultsSummary.textContent = "";
  const { getElementById } = installDocument();
  bindControls();
  fixture.elements = { getElementById };
});

afterEach(() => vi.unstubAllGlobals());

describe("issue 65 locked-completion consumer revocation", () => {
  it("requires confirmation before recording a locked completion and refreshing disclosures", () => {
    const checkbox = { dataset: { toggle: "synthetic-locked-work" }, checked: true };

    fixture.bodyHandlers.change({ target: checkbox });

    expect(checkbox.checked).toBe(false);
    expect(fixture.state.completed).toEqual([]);
    expect(fixture.elements.getElementById("locked-completion-modal").showModal)
      .toHaveBeenCalledTimes(1);
    expect(fixture.saveProgress).not.toHaveBeenCalled();
    expect(fixture.refreshAll).not.toHaveBeenCalled();

    fixture.elements.getElementById("confirm-locked-completion").handlers.click();

    expect(fixture.setCompleted).toHaveBeenCalledWith(
      fixture.state,
      "synthetic-locked-work",
      true,
      { allowLocked: true },
    );
    expect(fixture.state.completed).toEqual(["synthetic-locked-work"]);
    expect(checkbox.checked).toBe(true);
    expect(fixture.saveProgress).toHaveBeenCalledTimes(1);
    expect(fixture.refreshAll).toHaveBeenCalledTimes(1);
    expect(fixture.elements.getElementById("locked-completion-modal").close)
      .toHaveBeenCalledWith("confirm");

    renderContent(fixture.state);
    expect(contentArea.innerHTML).toContain(fixture.sentinel);
  });

  it("revokes the pending checkbox state when locked-completion confirmation is cancelled", () => {
    const checkbox = { dataset: { toggle: "synthetic-locked-work" }, checked: true };
    const modal = fixture.elements.getElementById("locked-completion-modal");

    fixture.bodyHandlers.change({ target: checkbox });
    expect(checkbox.checked).toBe(false);

    modal.returnValue = "cancel";
    modal.handlers.close();

    expect(checkbox.checked).toBe(false);
    expect(fixture.state.completed).toEqual([]);
    expect(fixture.saveProgress).not.toHaveBeenCalled();
    expect(fixture.refreshAll).not.toHaveBeenCalled();
    expect(fixture.setCompleted).not.toHaveBeenCalled();

    renderContent(fixture.state);
    expect(contentArea.innerHTML).not.toContain(fixture.sentinel);
  });
});
