import { describe, expect, it } from "vitest";
import { getApprovedTeaser } from "../src/lib/catalog.js";
import { validateWorksCatalog } from "../src/lib/catalogValidation.js";
import { renderTeaser } from "../src/ui/bookViews.js";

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
  relationships: [],
  ...(teaserValue === undefined ? {} : { teaser: teaserValue }),
});

describe("approved book teasers", () => {
  it("exposes approved teaser copy at locked, unlocked, and completed reading stages", () => {
    const candidate = work(teaser());
    for (const status of ["locked", "unlocked", "completed"]) {
      expect(status).toBeTruthy();
      expect(getApprovedTeaser(candidate)).toBe("Synthetic reading experience.");
      expect(renderTeaser(candidate)).toContain("Synthetic reading experience.");
    }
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
