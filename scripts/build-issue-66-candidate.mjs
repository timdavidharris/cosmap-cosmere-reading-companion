import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { WORKS, getWorkMetadataValue, getVisibleWorkPrerequisites } from "../src/lib/catalog.js";

const SOURCE_BLOB_SHA = "f6d6f0d6c9ab7717bbc201b8541dda19ca202075";
const OUTPUT = resolve(dirname(fileURLToPath(import.meta.url)), "../src/data/candidates/issue-66-candidate.json");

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
      sourceReconciliation: "docs/audits/2026-12-09-issue-66-structural-evidence-reconciliation.md",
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
    relationshipPolicy: {
      existingPrerequisiteDisplay: "grandfathered_existing_display_only",
      allOtherRelationshipDisclosure: "deny",
      readinessSemantics: "deferred",
    },
    works,
  };
}

await mkdir(dirname(OUTPUT), { recursive: true });
await writeFile(OUTPUT, `${JSON.stringify(buildIssue66Candidate(), null, 2)}\\n`);
