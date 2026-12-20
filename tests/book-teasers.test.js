import { afterEach, describe, expect, it, vi } from "vitest";
import { getApprovedTeaser } from "../src/lib/catalog.js";
import { validateWorksCatalog } from "../src/lib/catalogValidation.js";
import { renderContent, renderTeaser } from "../src/ui/bookViews.js";
import { WHY_WAIT_OPTIONS } from "../src/lib/whyWaitGuidance.js";

const approvedReview = {
  factualVerification: "approved",
  spoilerReview: "approved",
  approval: "approved",
};
const teaser = (overrides = {}) => ({
  text: "Synthetic reading experience.",
  review: { ...approvedReview },
  ...overrides,
});
const work = (teaserValue) => ({
  id: "synthetic-work",
  title: "Synthetic Work",
  workType: "Novel",
  progressCategory: "main",
  relationships: [],
  world: "Synthetic World",
  length: "Synthetic length",
  series: "Synthetic Series",
  publicationDate: "2000-01-01",
  browseCategories: [],
  browseOrder: 1,
  unlockHints: ["setting-magic"],
  ...(teaserValue === undefined ? {} : { teaser: teaserValue }),
});

const contentArea = { innerHTML: "" };
const resultsSummary = { textContent: "" };
afterEach(() => {
  vi.unstubAllGlobals();
  contentArea.innerHTML = "";
  resultsSummary.textContent = "";
});
function syntheticState(viewMode, completed = []) {
  return {
    completed, readingIds: [], upNextIds: [], activeTab: "all",
    browseCategoryFilter: "ALL", worldFilter: "ALL", searchQuery: "",
    sortBy: "readiness", viewMode,
  };
}
function renderSynthetic(candidate, viewMode, completed = []) {
  vi.stubGlobal("document", {
    getElementById(id) {
      if (id === "content-area") return contentArea;
      if (id === "results-summary") return resultsSummary;
      return null;
    },
  });
  renderContent(syntheticState(viewMode, completed), [candidate]);
  return contentArea.innerHTML;
}

describe("approved book teasers", () => {
  it("renders Why wait guidance in a dedicated table column for locked works only", () => {
    const candidate = work();
    candidate.relationships = [{ targetId: "warbreaker", type: "required_prerequisite" }];

    const lockedTable = renderSynthetic(candidate, "list");
    expect(lockedTable).toContain("<th>Why wait?</th>");
    expect(lockedTable).toContain(WHY_WAIT_OPTIONS["setting-magic"]);
    expect(lockedTable).not.toContain("setting-magic");

    const readyTable = renderSynthetic(candidate, "list", ["warbreaker"]);
    expect(readyTable).toContain('<td class="why-wait-cell"></td>');
    expect(readyTable).not.toContain(WHY_WAIT_OPTIONS["setting-magic"]);

    const completedTable = renderSynthetic(candidate, "list", ["synthetic-work"]);
    expect(completedTable).toContain('<td class="why-wait-cell"></td>');
    expect(completedTable).not.toContain(WHY_WAIT_OPTIONS["setting-magic"]);
  });

  it("renders approved teaser copy in cards and table rows at every reading stage", () => {
    const candidate = work(teaser());
    candidate.relationships = [{ targetId: "warbreaker", type: "required_prerequisite" }];
    for (const completed of [[], ["warbreaker"], ["synthetic-work"]]) {
      const card = renderSynthetic(candidate, "cards", completed);
      expect(card).toContain('<p class="book-teaser">Synthetic reading experience.</p>');
      const table = renderSynthetic(candidate, "list", completed);
      expect(table).toContain('<td class="teaser-cell"><p class="book-teaser">Synthetic reading experience.</p></td>');
    }
    expect(getApprovedTeaser(candidate)).toBe("Synthetic reading experience.");
  });

  it("does not render pending catalog drafts", () => {
    const pending = work(teaser({ review: { ...approvedReview, factualVerification: "pending" } }));
    expect(renderSynthetic(pending, "cards")).not.toContain("book-teaser");
    expect(renderSynthetic(pending, "list")).not.toContain("book-teaser");
  });

  it("fails closed when any independent review state is not approved", () => {
    for (const field of ["factualVerification", "spoilerReview", "approval"]) {
      for (const state of ["pending", "rejected", "disputed"]) {
        const candidate = work(teaser({ review: { ...approvedReview, [field]: state } }));
        expect(getApprovedTeaser(candidate)).toBeUndefined();
        expect(renderTeaser(candidate)).toBe("");
      }
    }
  });

  it("fails closed for missing, malformed, or incomplete teaser data", () => {
    for (const value of [
      undefined,
      null,
      "not-an-object",
      {},
      { text: "   ", review: { ...approvedReview } },
      { text: "Synthetic", review: null },
      { text: "Synthetic", review: { ...approvedReview, approval: "unknown" } },
      { text: "Synthetic", review: { factualVerification: "approved", spoilerReview: "approved" } },
    ]) {
      expect(getApprovedTeaser(work(value))).toBeUndefined();
      expect(renderTeaser(work(value))).toBe("");
    }
  });

  it("escapes teaser text before placing it in HTML", () => {
    const candidate = work(teaser({ text: '<img src=x onerror="synthetic">' }));
    const html = renderTeaser(candidate);
    expect(html).toContain("&lt;img");
    expect(html).toContain("&quot;synthetic&quot;");
    expect(html).not.toContain("<img");
  });

  it("validates a well-formed teaser and permits an absent teaser", () => {
    expect(validateWorksCatalog([work(teaser())])).toEqual([]);
    expect(validateWorksCatalog([work()])).toEqual([]);
  });

  it("reports malformed teaser structure and each invalid review state without echoing copy", () => {
    const malformed = work({
      text: "",
      review: {
        factualVerification: "unknown",
        spoilerReview: null,
      },
    });
    const findings = validateWorksCatalog([malformed]);
    expect(findings.map((finding) => finding.code)).toEqual(expect.arrayContaining([
      "invalid-teaser-text",
      "invalid-teaser-review-state",
      "missing-teaser-review-state",
    ]));
    expect(JSON.stringify(findings)).not.toContain("Synthetic");
  });
});
