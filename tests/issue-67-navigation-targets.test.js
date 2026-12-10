import { afterEach, describe, expect, it, vi } from "vitest";
import { BOOKS, getMissingPrereqs, getStatus, getVisibleWorkPrerequisites } from "../src/lib/catalog.js";
import { renderContent } from "../src/ui/bookViews.js";

const contentArea = { innerHTML: "" };
const resultsSummary = { textContent: "" };

function installDocument() {
  vi.stubGlobal("document", {
    getElementById: (id) => id === "content-area" ? contentArea
      : id === "results-summary" ? resultsSummary : null,
  });
}

function viewState(viewMode) {
  return { completed: [], readingIds: [], upNextIds: [], activeTab: "all", moodFilter: "ALL",
    worldFilter: "ALL", searchQuery: "", sortBy: "readiness", viewMode };
}

afterEach(() => {
  vi.unstubAllGlobals();
  contentArea.innerHTML = "";
  resultsSummary.textContent = "";
});

describe("issue 67 prerequisite navigation target boundary", () => {
  it.each(["cards", "list"])("renders only the authorized prerequisite title and jump target in %s", (viewMode) => {
    const owner = BOOKS.find((work) => getStatus(work, []) === "locked" && getVisibleWorkPrerequisites(work, []).length > 0);
    expect(owner).toBeDefined();
    const authorized = getMissingPrereqs(owner, []);
    expect(authorized.length).toBeGreaterThan(0);
    installDocument();
    renderContent(viewState(viewMode));
    for (const prerequisite of authorized) {
      expect(contentArea.innerHTML).toContain('data-jump="' + prerequisite.id + '"');
      expect(contentArea.innerHTML).toContain(prerequisite.title);
    }
  });

  it("does not create a navigation target from an unreviewed or unsupported relationship", () => {
    const owner = { id: "synthetic-owner", relationships: [
      { targetId: BOOKS[0].id, type: "related_work" },
      { targetId: BOOKS[1].id, type: "required_prerequisite" },
    ] };
    expect(getVisibleWorkPrerequisites(owner, [])).toEqual([]);
    expect(getMissingPrereqs(owner, [])).toEqual([]);
  });
});