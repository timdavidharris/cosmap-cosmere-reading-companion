import { describe, expect, it, vi } from "vitest";

const fixture = vi.hoisted(() => {
  function snapshot(value) {
    return Array.isArray(value) && value.every((entry) => (
      entry !== null && typeof entry === "object"
      && Object.hasOwn(entry, "value") && Object.hasOwn(entry, "review")
    )) ? value.map((entry) => entry.value) : value;
  }

  function claim(value, visibilityRequirement) {
    const context = { surface: "synthetic-character-list-owner-runtime" };
    const evidence = [{ id: "synthetic-evidence", sourceType: "official" }];
    return {
      value,
      context,
      review: {
        factualVerification: {
          status: "verified",
          evidence,
          reviewedValue: snapshot(value),
          reviewedEvidence: evidence,
          reviewedAt: "2026-12-10",
          uncertainty: null,
          reviewedUncertainty: null,
        },
        spoilerReview: {
          status: "approved",
          visibilityRequirement,
          reviewedAt: "2026-12-10",
          reviewedValue: snapshot(value),
          reviewedContext: context,
          reviewedVisibilityRequirement: visibilityRequirement,
        },
      },
    };
  }

  const visibleEntry = (value) => claim(value, { type: "always" });
  const works = [
    {
      id: "synthetic-owner-wrong",
      title: "Synthetic owner wrong",
      relationships: [],
      keyCharacters: claim(
        [visibleEntry("SYNTHETIC_WRONG_OWNER_GATE_VALUE")],
        { type: "after_completion", workId: "synthetic-other" },
      ),
    },
    {
      id: "synthetic-owner-valid",
      title: "Synthetic owner valid",
      relationships: [],
      keyCharacters: claim(
        [visibleEntry("SYNTHETIC_VALID_OWNER_GATE_VALUE")],
        { type: "after_completion", workId: "synthetic-owner-valid" },
      ),
    },
    {
      id: "synthetic-owner-allof",
      title: "Synthetic owner all of",
      relationships: [],
      keyCharacters: claim(
        [visibleEntry("SYNTHETIC_VALID_ALL_OF_OWNER_GATE_VALUE")],
        {
          type: "after_all_works_completed",
          requiredWorkIds: ["synthetic-owner-allof", "synthetic-other"],
        },
      ),
    },
    {
      id: "synthetic-other",
      title: "Synthetic other",
      relationships: [],
    },
  ];
  return { works };
});

vi.mock("../src/data/works.json", () => ({ default: fixture.works }));

import { getWorkMetadataValue } from "../src/lib/catalog.js";
import { validateReviewContracts } from "../src/lib/catalogValidation.js";

describe("issue 65 canonical character-list owner gate", () => {
  it("rejects an approved outer list whose completion reference is not its owner", () => {
    expect(validateReviewContracts(fixture.works)).toContainEqual({
      code: "character-list-requires-owning-work-completion",
      recordId: "synthetic-owner-wrong",
      path: "keyCharacters.review.spoilerReview.visibilityRequirement",
    });

    const otherwiseValid = fixture.works.filter(
      (work) => work.id !== "synthetic-owner-wrong",
    );
    expect(validateReviewContracts(otherwiseValid)).toEqual([]);
  });

  it("does not expose the list when only the unrelated work is complete", () => {
    expect(getWorkMetadataValue(
      "synthetic-owner-wrong",
      "keyCharacters",
      ["synthetic-other"],
    )).toBeUndefined();
  });

  it("exposes a list only after its own work is explicitly complete", () => {
    expect(getWorkMetadataValue(
      "synthetic-owner-valid",
      "keyCharacters",
      [],
    )).toBeUndefined();
    expect(getWorkMetadataValue(
      "synthetic-owner-valid",
      "keyCharacters",
      ["synthetic-owner-valid"],
    )).toEqual(["SYNTHETIC_VALID_OWNER_GATE_VALUE"]);
  });

  it("allows an additional all-of gate only when it also includes the owner", () => {
    expect(getWorkMetadataValue(
      "synthetic-owner-allof",
      "keyCharacters",
      ["synthetic-owner-allof"],
    )).toBeUndefined();
    expect(getWorkMetadataValue(
      "synthetic-owner-allof",
      "keyCharacters",
      ["synthetic-owner-allof", "synthetic-other"],
    )).toEqual(["SYNTHETIC_VALID_ALL_OF_OWNER_GATE_VALUE"]);
  });
});
