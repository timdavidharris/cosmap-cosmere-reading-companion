import { describe, expect, it } from "vitest";
import {
  validateWorksCatalog,
} from "../src/lib/catalogValidation.js";

const validWork = (id, overrides = {}) => ({
  id,
  title: "Synthetic Work",
  relationships: [],
  browseCategories: [],
  workType: "Novel",
  progressCategory: "main",
  unlockHints: ["setting-magic"],
  ...overrides,
});

describe("target catalog validation", () => {
  it("accepts valid works, typed measurements, visibility, and collections", () => {
    const works = [
      validWork("work-a", {
        worlds: ["Synthetic World"],
        publicationDate: "2000-01-01",
        publicationDatePrecision: "year",
        chronoOrder: 1,
        browseOrder: 1,
        measurements: {
          pages: [{ value: 384, edition: "Synthetic edition", source: "Synthetic source", verificationStatus: "cross_validated", evidenceId: "synthetic-P01", confidence: "high", sourceType: "official", basis: "edition", auditDate: "2026-12-10" }],
          audio: [
            { type: "standard_audiobook", hours: 12.5, verificationStatus: "verified" },
            { type: "dramatized_adaptation", hours: 13.25, source: "Synthetic source" },
          ],
        },
      }),
      validWork("work-b", {
        relationships: [{ targetId: "work-a", type: "required_prerequisite" }],
        publicationDate: "2000-05-01",
        publicationDatePrecision: "month",
        optionalMetadata: { value: "Synthetic", visibility: { type: "after_required_prerequisites" } },
      }),
    ];
    const collections = [{
      id: "collection-a",
      title: "Synthetic Collection",
      workIds: ["work-a", "work-b"],
    }];

    expect(validateWorksCatalog(works, collections)).toEqual([]);
  });

  it("requires a work type from the canonical vocabulary", () => {
    const missing = validWork("missing-work-type");
    delete missing.workType;
    expect(validateWorksCatalog([missing])).toContainEqual({
      code: "missing-work-type",
      recordId: "missing-work-type",
      path: "workType",
    });
    expect(validateWorksCatalog([validWork("invalid-work-type", { workType: "Graphic Novel / Book" })]))
      .toContainEqual({
        code: "invalid-work-type",
        recordId: "invalid-work-type",
        path: "workType",
      });
    expect(validateWorksCatalog([
      validWork("graphic-work", { workType: "Graphic Novel" }),
      validWork("essay-work", { workType: "Essay", progressCategory: "extra" }),
    ])).toEqual([]);
  });

  it("requires an explicit main or extra progress category", () => {
    const missing = validWork("missing-progress-category");
    delete missing.progressCategory;
    expect(validateWorksCatalog([missing])).toContainEqual({
      code: "missing-progress-category",
      recordId: "missing-progress-category",
      path: "progressCategory",
    });
    expect(validateWorksCatalog([validWork("invalid-progress-category", { progressCategory: "supplemental" })]))
      .toContainEqual({
        code: "invalid-progress-category",
        recordId: "invalid-progress-category",
        path: "progressCategory",
      });
    expect(validateWorksCatalog([
      validWork("main-work", { progressCategory: "main" }),
      validWork("extra-work", { workType: "Essay", progressCategory: "extra" }),
    ])).toEqual([]);
    expect(validateWorksCatalog([
      validWork("essay-in-main", { workType: "Essay", progressCategory: "main" }),
      validWork("novel-in-extras", { workType: "Novel", progressCategory: "extra" }),
    ]).map(({ code }) => code)).toEqual([
      "progress-category-work-type-mismatch",
      "progress-category-work-type-mismatch",
    ]);
  });

  it("keeps series optional and rejects retired catalog fields", () => {
    expect(validateWorksCatalog([validWork("work-a", { series: "Synthetic Series" })])).toEqual([]);

    const findings = validateWorksCatalog([
      validWork("work-a", {
        vibe: "Synthetic tone",
        era: "Synthetic era",
        format: "Synthetic format",
        recommendationGroup: "synthetic-group",
        startingPathOrder: 1,
      }),
    ]);
    expect(findings).toEqual(expect.arrayContaining([
      { code: "removed-field", recordId: "work-a", path: "vibe" },
      { code: "removed-field", recordId: "work-a", path: "era" },
      { code: "removed-field", recordId: "work-a", path: "format" },
      { code: "removed-field", recordId: "work-a", path: "recommendationGroup" },
      { code: "removed-field", recordId: "work-a", path: "startingPathOrder" },
    ]));
    expect(JSON.stringify(findings)).not.toContain("Synthetic tone");
  });

  it("continues validating retained optional series and browse-category fields", () => {
    const findings = validateWorksCatalog([
      validWork("work-a", { series: 42, browseCategories: "not-an-array" }),
    ]);
    expect(findings).toEqual(expect.arrayContaining([
      { code: "invalid-field-type", recordId: "work-a", path: "series" },
      { code: "invalid-field-type", recordId: "work-a", path: "browseCategories" },
    ]));
    expect(JSON.stringify(findings)).not.toContain("not-an-array");
  });

  it("rejects legacy mood fields and browse categories outside the canonical vocabulary", () => {
    const findings = validateWorksCatalog([
      validWork("work-a", {
        moods: ["Legacy tag"],
        browseCategories: ["Adventure & Action", "Unrecognized category"],
      }),
    ]);
    expect(findings).toContainEqual({ code: "legacy-field", recordId: "work-a", path: "moods" });
    expect(findings).toContainEqual({ code: "invalid-browse-category", recordId: "work-a", path: "browseCategories[1]" });
    expect(validateWorksCatalog([validWork("work-b", { browseCategories: ["Short Reads", "Short Reads"] })]))
      .toContainEqual({ code: "duplicate-browse-category", recordId: "work-b", path: "browseCategories[1]" });
    expect(validateWorksCatalog([{ id: "work-c", title: "Synthetic Work", relationships: [] }]))
      .toContainEqual({ code: "missing-browse-categories", recordId: "work-c", path: "browseCategories" });
  });

  it("requires non-empty, unique option IDs from the canonical Why wait vocabulary", () => {
    const findings = validateWorksCatalog([
      validWork("unknown-option", { unlockHints: ["unapproved-option"] }),
      validWork("duplicate-option", { unlockHints: ["setting-magic", "setting-magic"] }),
      validWork("empty-options", { unlockHints: [] }),
      validWork("malformed-option", { unlockHints: [null] }),
      validWork("malformed-array", { unlockHints: "setting-magic" }),
      (() => { const work = validWork("missing-options"); delete work.unlockHints; return work; })(),
    ]);

    expect(findings.map((finding) => finding.code)).toEqual(expect.arrayContaining([
      "unknown-why-wait-option",
      "duplicate-why-wait-option",
      "empty-why-wait-options",
      "invalid-why-wait-option",
      "invalid-why-wait-options",
      "missing-why-wait-options",
    ]));
    expect(JSON.stringify(findings)).not.toContain("unapproved-option");
  });

  it("rejects free-text measurement notes after audit relocation", () => {
    const findings = validateWorksCatalog([
      validWork("work-a", {
        measurements: {
          pages: [{ value: 100, notes: "Synthetic audit note" }],
          audio: [{ type: "standard_audiobook", hours: 2, notes: "Synthetic audio note" }],
        },
      }),
    ]);
    expect(findings).toContainEqual({
      code: "relocated-measurement-note",
      recordId: "work-a",
      path: "measurements.pages[0].notes",
    });
    expect(findings).toContainEqual({
      code: "relocated-measurement-note",
      recordId: "work-a",
      path: "measurements.audio[0].notes",
    });
    expect(JSON.stringify(findings)).not.toContain("Synthetic audit note");
    expect(JSON.stringify(findings)).not.toContain("Synthetic audio note");
  });

  it("rejects duplicate work identifiers", () => {
    const findings = validateWorksCatalog([validWork("work-a"), validWork("work-a")]);
    expect(findings).toContainEqual({ code: "duplicate-id", recordId: "work-a", path: "id" });
  });

  it("allows chronology ties", () => {
    const works = [
      validWork("work-a", { chronoOrder: 2 }),
      validWork("work-b", { chronoOrder: 2 }),
    ];
    expect(validateWorksCatalog(works)).toEqual([]);
  });

  it("reports missing fields and invalid primitive types without echoing values", () => {
    const findings = validateWorksCatalog([
      { id: "work-a", relationships: "not-an-array", chronoOrder: "unknown" },
    ]);
    expect(findings).toEqual(expect.arrayContaining([
      expect.objectContaining({ code: "missing-title", recordId: "work-a", path: "title" }),
      expect.objectContaining({ code: "invalid-array", recordId: "work-a", path: "relationships" }),
      expect.objectContaining({ code: "invalid-number", recordId: "work-a", path: "chronoOrder" }),
    ]));
    expect(JSON.stringify(findings)).not.toContain("Sensitive fixture text");
  });

  it("rejects missing, self, duplicate, invalid-type, and cyclic relationships", () => {
    const findings = validateWorksCatalog([
      validWork("work-a", {
        relationships: [
          { targetId: "missing-work", type: "required_prerequisite" },
          { targetId: "work-a", type: "required_prerequisite" },
          { targetId: "work-b", type: "required_prerequisite" },
          { targetId: "work-b", type: "required_prerequisite" },
          { targetId: "work-b", type: "unsupported" },
        ],
      }),
      validWork("work-b", {
        relationships: [{ targetId: "work-a", type: "required_prerequisite" }],
      }),
    ]);
    expect(findings.map((finding) => finding.code)).toEqual(expect.arrayContaining([
      "missing-reference",
      "self-reference",
      "duplicate-relationship",
      "invalid-relationship-type",
      "prerequisite-cycle",
    ]));
  });

  it("rejects short stories and essays as required prerequisites", () => {
    for (const workType of ["Short Story", "Essay"]) {
      const works = [
        validWork("dependent", {
          relationships: [{ targetId: "short-read", type: "required_prerequisite" }],
        }),
        validWork("short-read", { workType }),
      ];
      expect(validateWorksCatalog(works)).toContainEqual({
        code: "ineligible-prerequisite-work-type",
        recordId: "dependent",
        path: "relationships[0].targetId",
      });
    }
  });

  it("accepts distinct optional relationship types without treating them as prerequisite edges", () => {
    const works = [
      validWork("work-a", {
        relationships: [
          { targetId: "work-b", type: "recommended_context" },
          { targetId: "work-c", type: "related_work" },
        ],
      }),
      validWork("work-b", { relationships: [{ targetId: "work-a", type: "related_work" }] }),
      validWork("work-c", { relationships: [{ targetId: "work-a", type: "recommended_context" }] }),
    ];
    expect(validateWorksCatalog(works)).toEqual([]);
  });

  it("validates calendar dates and precision semantics", () => {
    const findings = validateWorksCatalog([
      validWork("work-a", { publicationDate: "2001-02-29", publicationDatePrecision: "day" }),
      validWork("work-b", { publicationDate: "2001-03-02", publicationDatePrecision: "month" }),
      validWork("work-c", { publicationDate: "2001-02-01", publicationDatePrecision: "century" }),
      validWork("work-d", { publicationDate: "2001-03-01", publicationDatePrecision: "year" }),
    ]);
    expect(findings.map((finding) => finding.code)).toEqual(expect.arrayContaining([
      "invalid-date",
      "month-precision-requires-first-day",
      "invalid-date-precision",
      "year-precision-requires-january-first",
    ]));
  });

  it("validates page counts, audio types, durations, and optional provenance", () => {
    const findings = validateWorksCatalog([
      validWork("work-a", {
        measurements: {
          pages: [{ value: 0, source: "" }],
          audio: [
            { type: "unknown", hours: 2 },
            { type: "standard_audiobook", hours: 0, verificationStatus: "unconfirmed" },
          ],
        },
      }),
    ]);
    expect(findings.map((finding) => finding.code)).toEqual(expect.arrayContaining([
      "invalid-page-count",
      "invalid-source-note",
      "invalid-audio-type",
      "invalid-audio-hours",
      "invalid-verification-status",
    ]));
  });

  it("rejects malformed measurement provenance metadata", () => {
    const findings = validateWorksCatalog([
      validWork("work-a", {
        measurements: {
          pages: [{ value: 120, source: "Synthetic source", verificationStatus: "verified", evidenceId: "", confidence: "certain", sourceType: "unknown", basis: "unknown", auditDate: "not-a-date" }],
        },
      }),
    ]);
    expect(findings.map((finding) => finding.code)).toEqual(expect.arrayContaining([
      "invalid-evidence-id",
      "invalid-measurement-confidence",
      "invalid-measurement-source-type",
      "invalid-measurement-basis",
      "invalid-measurement-date",
    ]));
  });

  it("validates collection identifiers and work containment references", () => {
    const findings = validateWorksCatalog(
      [validWork("work-a")],
      [
        { id: "work-a", title: "Synthetic", workIds: ["work-a"] },
        { id: "collection-b", title: "Synthetic", workIds: ["missing-work", "work-a", "work-a"] },
        { id: "collection-b", title: "Synthetic", workIds: [] },
      ],
    );
    expect(findings.map((finding) => finding.code)).toEqual(expect.arrayContaining([
      "duplicate-or-colliding-id",
      "missing-work-reference",
      "duplicate-work-reference",
    ]));
  });

  it("accepts collection membership-label overrides and rejects empty labels", () => {
    expect(validateWorksCatalog(
      [validWork("work-a")],
      [{ id: "incorporated-work", title: "Synthetic Included Work", workIds: ["work-a"], membershipLabel: "Incorporates" }],
    )).toEqual([]);

    expect(validateWorksCatalog(
      [validWork("work-a")],
      [{ id: "incorporated-work", title: "Synthetic Included Work", workIds: ["work-a"], membershipLabel: " " }],
    )).toContainEqual({
      code: "invalid-collection-membership-label",
      recordId: "incorporated-work",
      path: "membershipLabel",
    });
  });

  it("fails closed on invalid or unresolved visibility policies", () => {
    const findings = validateWorksCatalog([
      validWork("work-a", {
        protectedMetadata: { value: [], visibility: { type: "unknown" } },
      }),
      validWork("work-b", {
        protectedMetadata: { value: [], visibility: { type: "after_completion", workId: "missing-work" } },
      }),
    ]);
    expect(findings.map((finding) => finding.code)).toEqual(expect.arrayContaining([
      "invalid-visibility-policy",
      "missing-visibility-work-reference",
    ]));
  });
});


describe("collection containment validation", () => {
  it("allows a work to belong to multiple distinct collections", () => {
    const collections = [
      { id: "collection-a", title: "Synthetic Collection A", workIds: ["work-a"] },
      { id: "collection-b", title: "Synthetic Collection B", workIds: ["work-a"] },
    ];
    expect(validateWorksCatalog([validWork("work-a")], collections)).toEqual([]);
  });
});


describe("numbered series prerequisite validation", () => {
  it("requires whole-number and fractional installments from the correct whole-number predecessor", () => {
    const works = [
      validWork("series-1", { series: "Synthetic Series #1" }),
      validWork("series-2", {
        series: "Synthetic Series #2",
        relationships: [{ targetId: "series-1", type: "required_prerequisite" }],
      }),
      validWork("series-2-1", {
        series: "Synthetic Series #2.1",
        relationships: [{ targetId: "series-2", type: "required_prerequisite" }],
      }),
      validWork("series-2-5", {
        series: "Synthetic Series #2.5",
        relationships: [{ targetId: "series-2", type: "required_prerequisite" }],
      }),
      validWork("series-3", {
        series: "Synthetic Series #3",
        relationships: [{ targetId: "series-2", type: "required_prerequisite" }],
      }),
      validWork("series-3-5", {
        series: "Synthetic Series #3.5",
        relationships: [{ targetId: "series-3", type: "required_prerequisite" }],
      }),
      validWork("series-4", {
        series: "Synthetic Series #4",
        relationships: [{ targetId: "series-3", type: "required_prerequisite" }],
      }),
      validWork("secret-project-1", { series: "Secret Project #1" }),
      validWork("secret-project-2", { series: "Secret Project #2" }),
    ];

    expect(validateWorksCatalog(works)).toEqual([]);
  });

  it("rejects missing sequence prerequisites and fractional installment gates or chains", () => {
    const works = [
      validWork("series-1", { series: "Synthetic Series #1" }),
      validWork("series-2", { series: "Synthetic Series #2" }),
      validWork("series-2-1", {
        series: "Synthetic Series #2.1",
        relationships: [{ targetId: "series-2-5", type: "required_prerequisite" }],
      }),
      validWork("series-2-5", {
        series: "Synthetic Series #2.5",
        relationships: [{ targetId: "series-2", type: "required_prerequisite" }],
      }),
      validWork("series-3", {
        series: "Synthetic Series #3",
        relationships: [{ targetId: "series-2-5", type: "required_prerequisite" }],
      }),
    ];

    const codes = validateWorksCatalog(works).map(({ code }) => code);
    expect(codes).toContain("missing-series-prerequisite");
    expect(codes).toContain("fractional-prerequisite-chain");
    expect(codes).toContain("fractional-prerequisite-gates-whole-installment");
  });

  it("rejects direct Secret Project sequence edges while preserving other explicit relationships", () => {
    const numberedSequence = [
      validWork("secret-project-1", {
        series: "Secret Project #1",
        relationships: [{ targetId: "secret-project-2", type: "required_prerequisite" }],
      }),
      validWork("secret-project-2", {
        series: "Secret Project #2",
        relationships: [{ targetId: "secret-project-1", type: "required_prerequisite" }],
      }),
    ];
    expect(validateWorksCatalog(numberedSequence).filter(
      ({ code }) => code === "secret-project-sequence-prerequisite",
    )).toHaveLength(2);

    const individuallyRelated = [
      validWork("secret-project-1", { series: "Secret Project #1" }),
      validWork("secret-project-2", { series: "Secret Project #2" }),
      validWork("secret-project-3", {
        series: "Secret Project #3",
        relationships: [{ targetId: "secret-project-1", type: "required_prerequisite" }],
      }),
    ];
    expect(validateWorksCatalog(individuallyRelated).map(({ code }) => code))
      .not.toContain("secret-project-sequence-prerequisite");
  });

  it("requires the approved Era 1 entry prerequisite for Mistborn Era 2 #1", () => {
    const worksWithoutEntryGate = [
      validWork("hero-of-ages"),
      validWork("alloy-of-law", { series: "Mistborn Era 2 #1" }),
    ];
    expect(validateWorksCatalog(worksWithoutEntryGate)).toContainEqual({
      code: "missing-era-entry-prerequisite",
      recordId: "alloy-of-law",
      path: "relationships",
    });

    const worksWithEntryGate = [
      validWork("hero-of-ages"),
      validWork("alloy-of-law", {
        series: "Mistborn Era 2 #1",
        relationships: [{ targetId: "hero-of-ages", type: "required_prerequisite" }],
      }),
    ];
    expect(validateWorksCatalog(worksWithEntryGate).map(({ code }) => code))
      .not.toContain("missing-era-entry-prerequisite");
  });
});
