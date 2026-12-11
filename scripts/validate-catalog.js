import WORKS from "../src/data/works.json" with { type: "json" };
import PUBLICATIONS from "../src/data/publications.json" with { type: "json" };
import { validateWorksCatalog } from "../src/lib/catalogValidation.js";
import {
  normalizePublicationReviewContracts,
  normalizeWorkReviewContracts,
} from "../src/lib/review.js";

const normalizedWorks = WORKS.map(normalizeWorkReviewContracts);
const normalizedPublications = PUBLICATIONS.map(normalizePublicationReviewContracts);
const findings = validateWorksCatalog(
  normalizedWorks,
  [],
  { requireReviewContracts: true },
  normalizedPublications,
);
if (findings.length > 0) {
  const summary = findings.map(({ code, recordId, path }) =>
    [code, recordId ?? "", path].join(":")).join(",");
  process.stderr.write(`catalog-validation-failed:${summary}\n`);
  process.exitCode = 1;
} else {
  process.stdout.write(`Catalog structure validated: ${WORKS.length} work records and ${PUBLICATIONS.length} publications.\n`);
}
