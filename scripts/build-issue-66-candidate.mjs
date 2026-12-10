import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { WORKS, getWorkMetadataValue, getVisibleWorkPrerequisites } from "../src/lib/catalog.js";

const SOURCE_BLOB_SHA = "f6d6f0d6c9ab7717bbc201b8541dda19ca202075";
const OUTPUT = resolve(dirname(fileURLToPath(import.meta.url)), "../src/data/candidates/issue-66-candidate.json");

const FIELD_DISPOSITIONS = [
  {
    "field": "id",
    "disposition": "retain",
    "reason": "Preserve stable work identity for progress and references; never render as reader-facing content."
  },
  {
    "field": "title",
    "disposition": "retain",
    "reason": "Only exact existing values covered by the approved safe-as-is baseline are carried forward."
  },
  {
    "field": "series",
    "disposition": "defer",
    "reason": "Classification and relationship-like meaning require individual evidence and review."
  },
  {
    "field": "era",
    "disposition": "defer",
    "reason": "Chronology/classification remains excluded from all reader-facing derived surfaces."
  },
  {
    "field": "chronoOrder",
    "disposition": "defer",
    "reason": "No reader-facing chronology or derived ordering without reviewed semantics."
  },
  {
    "field": "hours",
    "disposition": "revise",
    "reason": "Retain no legacy value in the eligible baseline; source, edition, and measurement meaning require review."
  },
  {
    "field": "format",
    "disposition": "revise",
    "reason": "Do not infer or grandfather a work-type classification from format."
  },
  {
    "field": "length",
    "disposition": "revise",
    "reason": "Retain no legacy value in the eligible baseline; edition and measurement semantics require review."
  },
  {
    "field": "moods",
    "disposition": "defer",
    "reason": "No automatic carry-forward; any replacement requires individual review."
  },
  {
    "field": "unlockHints",
    "disposition": "revise",
    "reason": "Legacy guidance is not carried forward; replacement requires newly authored, individually reviewed content."
  },
  {
    "field": "keyCharacters",
    "disposition": "defer",
    "reason": "Character entries require individual review and explicit visibility requirements."
  },
  {
    "field": "vibe",
    "disposition": "remove",
    "reason": "Remove legacy description content; do not split, redact, paraphrase, or repurpose."
  },
  {
    "field": "crossovers",
    "disposition": "remove",
    "reason": "Remove legacy description content; do not split, redact, paraphrase, or repurpose."
  },
  {
    "field": "publicationDate",
    "disposition": "revise",
    "reason": "Existing values are not automatically claim-level verified; use the #25 evidence and approved date definition."
  },
  {
    "field": "publicationDatePrecision",
    "disposition": "revise",
    "reason": "Optional values require supporting evidence and individual review; preserve no unreviewed values."
  },
  {
    "field": "startingPathOrder",
    "disposition": "defer",
    "reason": "Do not use for reader-facing path order, sorting, grouping, or navigation."
  },
  {
    "field": "recommendationGroup",
    "disposition": "defer",
    "reason": "Do not expose group membership, labels, counts, or derived facets."
  },
  {
    "field": "browseOrder",
    "disposition": "defer",
    "reason": "Do not use for reader-facing ordering or derived disclosures."
  },
  {
    "field": "legacyWorld",
    "disposition": "revise",
    "reason": "Only exact values approved as planetary-system metadata are carried forward; other classifications remain deferred."
  },
  {
    "field": "relationships",
    "disposition": "defer",
    "reason": "All 52 edges receive individual neutral inventory dispositions; no legacy type grants factual, spoiler, or readiness approval."
  }
];
const RELATIONSHIP_DISPOSITIONS = [
  {
    "ref": "edge-001",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-002",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-003",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-004",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-005",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-006",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-007",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-008",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-009",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-010",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-011",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-012",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-013",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-014",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-015",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-016",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-017",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-018",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-019",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-020",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-021",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-022",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-023",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-024",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-025",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-026",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-027",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-028",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-029",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-030",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-031",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-032",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-033",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-034",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-035",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-036",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-037",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-038",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-039",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-040",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-041",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-042",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-043",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-044",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-045",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-046",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-047",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-048",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-049",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-050",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-051",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  },
  {
    "ref": "edge-052",
    "disposition": "defer",
    "reason": "Individual factual evidence and semantic disposition are not established in the structural register; coordinate with #25 and #32/#33, and consume the #65 review contract. Legacy type does not determine readiness."
  }
];

export function buildIssue66Candidate() {
  const works = WORKS.map(({ id }) => {
    const claims = {};
    const title = getWorkMetadataValue(id, "title");
    if (typeof title !== "string") throw new Error("Approved title baseline is incomplete.");
    claims.title = { value: title, disposition: "grandfathered_safe_as_is", authorization: "exact_existing_value" };

    const planetarySystem = getWorkMetadataValue(id, "world");
    if (typeof planetarySystem === "string") {
      claims.planetarySystem = {
        value: planetarySystem,
        disposition: "grandfathered_safe_as_is",
        authorization: "exact_existing_planetary_system_value",
      };
    }

    const prerequisiteDisplay = getVisibleWorkPrerequisites(id).map(({ id: targetWorkId, title: targetTitle }) => ({
      targetWorkId,
      targetTitle,
      disposition: "grandfathered_existing_display_only",
    }));

    return {
      id,
      claims,
      prerequisiteDisplay,
      eligibility: {
        unlistedClaims: "deny",
        unlistedRelationships: "deny",
        readinessSemantics: "deferred",
      },
    };
  });

  return {
    schemaVersion: 1,
    candidateId: "issue-66-policy-aware-catalog-baseline",
    issue: 66,
    status: "isolated_candidate_not_active",
    sourceCatalog: {
      path: "src/data/works.json",
      gitBlobSha: SOURCE_BLOB_SHA,
      workCount: WORKS.length,
    },
    policyBasis: {
      approvedBaselineIssue: 59,
      reviewAndAccessContractIssue: 65,
      sourceReconciliation: "docs/audits/2026-12-10-issue-66-disposition-ledger.md",
    },
    eligibility: {
      default: "deny",
      unlistedClaims: "deny",
      unlistedRelationships: "deny",
      readinessSemantics: "not_authorized",
      runtimeExposure: false,
    },
    carriedForwardCategories: [
      "book titles",
      "existing planetary-system values approved as-is",
      "existing Requires Groundwork From prerequisite-title/card-link display only",
    ],
    absentApprovedCategories: [
      "book collection information (no collection records in source catalog)",
      "type of work (no distinct source field; do not infer from another field)",
    ],
    deferredFieldCategories: [
      "series", "era", "chronoOrder", "hours", "format", "length", "moods",
      "unlockHints", "keyCharacters", "publicationDate", "publicationDatePrecision",
      "startingPathOrder", "recommendationGroup", "browseOrder",
      "non-planetary legacyWorld classifications", "description", "vibe", "crossovers",
    ],
    fieldDispositions: FIELD_DISPOSITIONS,
    relationshipDispositions: RELATIONSHIP_DISPOSITIONS,
    relationshipPolicy: {
      existingPrerequisiteDisplay: "grandfathered_existing_display_only",
      allOtherRelationshipDisclosure: "deny",
      readinessSemantics: "deferred",
    },
    works,
  };
}

await mkdir(dirname(OUTPUT), { recursive: true });
await writeFile(OUTPUT, `${JSON.stringify(buildIssue66Candidate(), null, 2)}\n`);
