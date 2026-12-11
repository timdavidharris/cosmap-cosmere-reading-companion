import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const fixture = vi.hoisted(() => ({
  sentinel: "SYNTHETIC_RESET_SENTINEL",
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
  clearProgress: vi.fn((state) => {
    state.completed = [];
    state.readingIds = [];
    state.upNextIds = [];
  }),
}));

vi.mock("../src/state.js", () => ({ state: fixture.state }));
vi.mock("../src/lib/catalog.js", () => {
  const work = {
    id: "synthetic-work-a",
    title: "Synthetic Work A",
    world: "Synthetic System",
  };
  return {
    BOOKS: [work],
    getStatus: (_work, completed = []) =>
      completed.includes("synthetic-work-a") ? "completed" : "unlocked",
    getMissingPrereqs: () => [],
    getVisiblePublicationInclusions: () => [],
    getVisiblePublicationContentsForWork: () => [],
    getRecordedPublicationFormats: () => [],
    getRecordedAccessMedia: () => [],
    getVisiblePublicationMeasurements: () => [],

    getWorkMetadataValue: (_work, field, completed = []) => {
      if (field === "title") return "Synthetic Work A";
      if (field === "world") return "Synthetic System";
      if (field === "series" && completed.includes("synthetic-work-a")) return fixture.sentinel;
      return undefined;
    },
  };
});
vi.mock("../src/lib/actions.js", () => ({
  setCompleted: (state, id, isDone) => {
    state.completed = isDone
      ? [...new Set([...state.completed, id])]
      : state.completed.filter((item) => item !== id);
    return true;
  },
  toggleReading: vi.fn(),
  toggleUpNext: vi.fn(),
  clearProgress: fixture.clearProgress,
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
  fixture.clearProgress.mockClear();
  contentArea.innerHTML = "";
  resultsSummary.textContent = "";
  const { getElementById } = installDocument();
  bindControls();
  fixture.elements = { getElementById };
});

afterEach(() => vi.unstubAllGlobals());

describe("issue 65 clear-progress consumer revocation", () => {
  it("revokes completed-work metadata after the actual reset confirmation flow", () => {
    fixture.bodyHandlers.change({
      target: { dataset: { toggle: "synthetic-work-a" }, checked: true },
    });
    expect(fixture.state.completed).toEqual(["synthetic-work-a"]);

    renderContent(fixture.state);
    expect(contentArea.innerHTML).toContain(fixture.sentinel);

    const accountMenu = fixture.elements.getElementById("account-menu");
    accountMenu.open = true;
    fixture.elements.getElementById("reset-btn").handlers.click();
    expect(accountMenu.open).toBe(false);
    expect(fixture.elements.getElementById("clear-progress-modal").showModal).toHaveBeenCalledTimes(1);

    fixture.elements.getElementById("confirm-clear-progress").handlers.click();

    expect(fixture.clearProgress).toHaveBeenCalledTimes(1);
    expect(fixture.state.completed).toEqual([]);
    expect(fixture.state.readingIds).toEqual([]);
    expect(fixture.state.upNextIds).toEqual([]);
    expect(fixture.saveProgress).toHaveBeenCalledTimes(2);
    expect(fixture.refreshAll).toHaveBeenCalledTimes(2);
    expect(fixture.elements.getElementById("clear-progress-modal").close).toHaveBeenCalledTimes(1);

    renderContent(fixture.state);
    expect(contentArea.innerHTML).not.toContain(fixture.sentinel);
    expect(contentArea.innerHTML).toContain("Synthetic Work A");
  });
});
