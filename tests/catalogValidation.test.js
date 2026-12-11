import { describe, expect, it } from "vitest";
import {
  validateWorksCatalog,
} from "../src/lib/catalogValidation.js";
import { createClaim, normalizeCollectionReviewContracts } from "../src/lib/review.js";

const validWork = (id, overrides = {}) => ({
  id,
  title: "Synthetic Work",
  relationships: [],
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
        startingPathOrder: 1,
        measurements: {
          pages: [{ value: 384, edition: "Synthetic edition", source: "Synthetic source", verificationStatus: "verified" }],
          audio: [
            { type: "standard_audiobook", hours: 12.5, verificationStatus: "verified" },
            { type: "dramatized_adaptation", hours: 13.25, source: "Synthetic source" },
          ],
        },
        keyCharacters: {
          value: [],
          visibility: { type: "after_completion", workId: "work-a" },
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

  it("validates the basic shape of optional fields mapped from the legacy catalog", () => {
    const valid = validWork("work-a", {
      series: "Synthetic Series",
      era: "Synthetic Era",
      format: "Synthetic Format",
      moods: ["Synthetic Mood"],
      keyCharacters: {
        value: ["Synthetic Character"],
        visibility: { type: "after_completion", workId: "work-a" },
      },
      unlockHints: ["Synthetic Hint"],
      vibe: {
        value: "Synthetic tone",
        visibility: { type: "always" },
      },
      crossovers: "Synthetic connection note",
      recommendationGroup: "synthetic-group",
    });
    expect(validateWorksCatalog([valid])).toEqual([]);
  });

  it("reports malformed optional mapped fields without echoing their values", () => {
    const findings = validateWorksCatalog([
      validWork("work-a", {
        series: 42,
        era: null,
        format: {},
        moods: "not-an-array",
        keyCharacters: { value: "not-an-array" },
        unlockHints: [false],
        vibe: { value: ["not-a-string"] },
        crossovers: [],
        recommendationGroup: "",
      }),
    ]);

    const invalidPaths = findings
      .filter((finding) => finding.code === "invalid-field-type")
      .map((finding) => finding.path);
    expect(invalidPaths).toEqual(expect.arrayContaining([
      "series",
      "era",
      "format",
      "moods",
      "keyCharacters.value",
      "unlockHints",
      "vibe.value",
      "crossovers",
      "recommendationGroup",
    ]));
    expect(JSON.stringify(findings)).not.toContain("not-an-array");
    expect(JSON.stringify(findings)).not.toContain("not-a-string");
  });

  it("keeps mapped fields optional and does not impose unresolved vocabularies", () => {
    expect(validateWorksCatalog([
      validWork("work-a", {
        series: "Unclassified series label",
        era: "Unclassified era label",
        format: "Unclassified format label",
        moods: [],
      }),
    ])).toEqual([]);
  });

  it("rejects duplicate work identifiers", () => {
    const findings = validateWorksCatalog([validWork("work-a"), validWork("work-a")]);
    expect(findings).toContainEqual({ code: "duplicate-id", recordId: "work-a", path: "id" });
  });

  it("allows chronology ties and null recommendation positions", () => {
    const works = [
      validWork("work-a", { chronoOrder: 2, startingPathOrder: null }),
      validWork("work-b", { chronoOrder: 2, startingPathOrder: null }),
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

  it("does not treat optional relationships as prerequisite edges", () => {
    const works = [
      validWork("work-a", { relationships: [{ targetId: "work-b", type: "related_work" }] }),
      validWork("work-b", { relationships: [{ targetId: "work-a", type: "recommended_context" }] }),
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
  it("requires prerequisite-based visibility to have an owning non-empty prerequisite set", () => {
    const claim = createClaim("SYNTHETIC");
    claim.review.spoilerReview.visibilityRequirement = {
      type: "after_required_prerequisites",
    };
    const valid = [
      validWork("work-a", {
        relationships: [{
          targetId: "work-b",
          type: "required_prerequisite",
          context: null,
          review: createClaim({ targetId: "work-b", type: "required_prerequisite" }).review,
        }],
        series: claim,
      }),
      validWork("work-b"),
    ];
    expect(validateWorksCatalog(valid, [], { requireReviewContracts: true })).toEqual([]);

    const missingPrerequisites = [
      validWork("work-a", { series: claim }),
      validWork("work-b"),
    ];
    expect(validateWorksCatalog(missingPrerequisites, [], { requireReviewContracts: true }))
      .toContainEqual({
        code: "missing-required-prerequisites",
        recordId: "work-a",
        path: "series.review",
      });

    const collection = normalizeCollectionReviewContracts({
      id: "synthetic-collection",
      title: "Synthetic collection",
      workIds: ["work-a"],
    });
    collection.workIds[0].review.spoilerReview.visibilityRequirement = {
      type: "after_required_prerequisites",
    };
    expect(validateWorksCatalog([validWork("work-a")], [collection], { requireReviewContracts: true }))
      .toContainEqual({
        code: "missing-required-prerequisites",
        recordId: "synthetic-collection",
        path: "workIds[0].review",
      });
  });

  it("supports strict claim and edge review-contract validation", () => {
    const edgeValue = { targetId: "work-b", type: "required_prerequisite" };
    const edgeClaim = createClaim(edgeValue);
    const valid = [
      validWork("work-a", {
        legacyWorld: "Synthetic World",
        series: createClaim("Synthetic claim"),
        relationships: [{
          ...edgeValue,
          context: edgeClaim.context,
          review: edgeClaim.review,
        }],
      }),
      validWork("work-b"),
    ];
    const collection = normalizeCollectionReviewContracts({
      id: "synthetic-collection",
      title: "Synthetic collection",
      workIds: ["work-a"],
    });
    expect(validateWorksCatalog(valid, [collection], { requireReviewContracts: true })).toEqual([]);

    const unclassifiedWork = [
      validWork("work-a", { customMetadata: createClaim("Synthetic approved but unclassified") }),
    ];
    const unclassifiedCollection = normalizeCollectionReviewContracts({
      id: "synthetic-collection",
      title: "Synthetic collection",
      workIds: [{ value: "work-a", context: null, review: createClaim("work-a").review }],
      customMetadata: createClaim("Synthetic collection metadata"),
    });
    const classificationFindings = validateWorksCatalog(
      unclassifiedWork,
      [unclassifiedCollection],
      { requireReviewContracts: true },
    );
    expect(classificationFindings).toContainEqual({
      code: "unclassified-work-field",
      recordId: "work-a",
      path: "customMetadata",
    });
    expect(classificationFindings).toContainEqual({
      code: "unclassified-collection-field",
      recordId: "synthetic-collection",
      path: "customMetadata",
    });

    const incomplete = [
      validWork("work-a", {
        customMetadata: "Unreviewed value",
        relationships: [{ targetId: "work-b", type: "required_prerequisite" }],
      }),
      validWork("work-b"),
    ];
    const findings = validateWorksCatalog(incomplete, [], { requireReviewContracts: true });
    expect(findings.map((finding) => finding.code)).toEqual(expect.arrayContaining([
      "missing-review-envelope",
    ]));
  });

});


describe("publication catalog validation", () => {
  const publication = (overrides = {}) => ({
    id: "publication-a",
    title: createClaim("Synthetic publication"),
    kind: createClaim("collection"),
    formats: createClaim(["paperback", "ebook"]),
    accessMedia: createClaim(["physical", "digital"]),
    workIds: [createClaim("work-a"), createClaim("work-b")],
    measurements: [
      createClaim({ workId: "work-a", type: "print_pages", value: 42, unit: "pages", basis: "section", basisLabel: "Synthetic section" }),
      createClaim({ workId: "work-a", type: "standard_audiobook_runtime", value: 1.5, unit: "hours", basis: "section", basisLabel: "Synthetic section" }),
      createClaim({ workId: "work-b", type: "dramatized_audio_runtime", value: 2, unit: "hours", basis: "recording" }),
    ],
    ...overrides,
  });
  it("accepts publication containment and typed work-scoped measurements", () => {
    expect(validateWorksCatalog([validWork("work-a"), validWork("work-b")], [], { requireReviewContracts: true }, [publication()])).toEqual([]);
  });
  it("rejects invalid publication identifiers, references, measurement bases, and duplicates", () => {
    const item = publication({
      id: "work-a",
      kind: createClaim("standalone"),
      workIds: [createClaim("missing-work"), createClaim("work-b")],
      measurements: [
        createClaim({ workId: "work-b", type: "print_pages", value: 42.5, unit: "pages", basis: "section" }),
        createClaim({ workId: "work-b", type: "print_pages", value: 43, unit: "pages", basis: "section", basisLabel: "Second section" }),
      ],
    });
    const findings = validateWorksCatalog([validWork("work-a"), validWork("work-b")], [], {}, [item]);
    expect(findings.map((finding) => finding.code)).toEqual(expect.arrayContaining([
      "duplicate-or-colliding-id", "missing-work-reference", "standalone-publication-work-count",
      "invalid-publication-measurement-value", "missing-publication-measurement-basis-label",
      "duplicate-publication-measurement",
    ]));
    expect(JSON.stringify(findings)).not.toContain("Synthetic publication");
  });
  it("requires review envelopes on publication disclosure claims and containment edges", () => {
    const item = publication({ title: "Unwrapped title", workIds: ["work-a"] });
    const findings = validateWorksCatalog([validWork("work-a")], [], { requireReviewContracts: true }, [item]);
    expect(findings.map((finding) => finding.code)).toContain("missing-review-envelope");
  });
});


describe("publication boundaries", () => {
  it("keeps series membership and acquisition availability outside publication containment", () => {
    const publication = {
      id: "publication-a",
      title: createClaim("Synthetic publication"),
      kind: createClaim("collection"),
      formats: createClaim(["paperback"]),
      accessMedia: createClaim(["physical"]),
      workIds: [createClaim("work-a")],
      series: createClaim("Synthetic Series"),
      acquisitionAvailability: createClaim("Synthetic availability"),
    };
    const findings = validateWorksCatalog(
      [validWork("work-a")],
      [],
      { requireReviewContracts: true },
      [publication],
    );
    expect(findings).toContainEqual({
      code: "unclassified-publication-field",
      recordId: "publication-a",
      path: "series",
    });
    expect(findings).toContainEqual({
      code: "unclassified-publication-field",
      recordId: "publication-a",
      path: "acquisitionAvailability",
    });
  });
});
