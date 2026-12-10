import { afterEach, describe, expect, it, vi } from "vitest";

const fixture = vi.hoisted(() => {
  const work = {
    id: "synthetic-owner",
    title: "Synthetic safe title",
    world: "Synthetic safe system",
    relationships: [],
  };
  return { work, works: [work], gates: [] };
});

vi.mock("../src/lib/catalog.js", async () => {
  const actual = await vi.importActual("../src/lib/catalog.js");
  fixture.gates = actual.WORKS.slice(0, 2).map(({ id }) => id);
  return {
    ...actual,
    BOOKS: fixture.works,
    WORKS: fixture.works,
    getStatus: () => "unlocked",
    getMissingPrereqs: () => [],
    getWorkMetadataValue: (work, field, completedWorkIds = []) => {
      if (field === "title") return work.title;
      if (field === "world") return work.world;
      return actual.getWorkMetadataValue(work, field, completedWorkIds);
    },
  };
});

vi.mock("../src/lib/filters.js", () => ({
  getFilteredAndSortedBooks: () => fixture.works,
}));

import { createClaim } from "../src/lib/review.js";
import { renderContent } from "../src/ui/bookViews.js";

const VISIBLE_SENTINEL = "SYNTHETIC_VISIBLE_CHARACTER_ENTRY";
const DENIED_SENTINEL = "SYNTHETIC_UNREVIEWED_CHARACTER_ENTRY";
const contentArea = { innerHTML: "" };
const resultsSummary = { textContent: "" };

function snapshotValue(value) {
  return Array.isArray(value) && value.every((entry) => (
    entry !== null && typeof entry === "object"
    && Object.hasOwn(entry, "value") && Object.hasOwn(entry, "review")
  )) ? value.map((entry) => entry.value) : value;
}

function approvedClaim(value, visibilityRequirement) {
  const claim = createClaim(value, { surface: "synthetic-character-entry-surface-test" });
  const factual = claim.review.factualVerification;
  factual.status = "verified";
  factual.evidence = [{ id: "synthetic-evidence", sourceType: "official" }];
  factual.reviewedValue = structuredClone(snapshotValue(value));
  factual.reviewedEvidence = structuredClone(factual.evidence);
  factual.reviewedAt = "2026-12-10";
  factual.uncertainty = null;
  factual.reviewedUncertainty = null;

  const spoiler = claim.review.spoilerReview;
  spoiler.status = "approved";
  spoiler.visibilityRequirement = structuredClone(visibilityRequirement);
  spoiler.reviewedAt = "2026-12-10";
  spoiler.reviewedValue = structuredClone(snapshotValue(value));
  spoiler.reviewedContext = structuredClone(claim.context);
  spoiler.reviewedVisibilityRequirement = structuredClone(visibilityRequirement);
  return claim;
}

function render(completed) {
  contentArea.innerHTML = "";
  renderContent({
    completed,
    readingIds: [],
    upNextIds: [],
    activeTab: "all",
    moodFilter: "ALL",
    worldFilter: "ALL",
    searchQuery: "",
    sortBy: "readiness",
    viewMode: "cards",
  });
  return contentArea.innerHTML;
}

describe("issue 67 nested character-entry rendering", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    contentArea.innerHTML = "";
    resultsSummary.textContent = "";
  });

  it("renders only independently authorized entries and revokes them after unmarking completion", () => {
    const [listGate, entryGate] = fixture.gates;
    const approvedEntry = approvedClaim(
      VISIBLE_SENTINEL,
      { type: "after_completion", workId: entryGate },
    );
    const unreviewedEntry = createClaim(
      DENIED_SENTINEL,
      { surface: "synthetic-unreviewed-entry" },
    );
    fixture.work.keyCharacters = approvedClaim(
      [approvedEntry, unreviewedEntry],
      { type: "after_completion", workId: listGate },
    );

    vi.stubGlobal("document", {
      getElementById(id) {
        if (id === "content-area") return contentArea;
        if (id === "results-summary") return resultsSummary;
        return null;
      },
    });

    const listOnly = render([listGate]);
    expect(listOnly).not.toContain(VISIBLE_SENTINEL);
    expect(listOnly).not.toContain(DENIED_SENTINEL);

    const bothRequirements = render([listGate, entryGate]);
    expect(bothRequirements).toContain(VISIBLE_SENTINEL);
    expect(bothRequirements).not.toContain(DENIED_SENTINEL);

    const afterUnmark = render([listGate]);
    expect(afterUnmark).not.toContain(VISIBLE_SENTINEL);
    expect(afterUnmark).not.toContain(DENIED_SENTINEL);
  });
});
