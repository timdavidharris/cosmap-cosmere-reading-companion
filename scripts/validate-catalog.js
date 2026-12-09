import WORKS from "../src/data/works.json" with { type: "json" };
import { validateWorksCatalog } from "../src/lib/catalogValidation.js";
import { normalizeWorkReviewContracts } from "../src/lib/catalog.js";

const normalizedWorks = WORKS.map(normalizeWorkReviewContracts);
const findings = validateWorksCatalog(normalizedWorks, [], { requireReviewContracts: true });
if (findings.length > 0) {
  const summary = findings.map(({ code, recordId, path }) =>
    [code, recordId ?? "", path].join(":")).join(",");
  process.stderr.write(`catalog-validation-failed:${summary}\n`);
  process.exitCode = 1;
} else {
  process.stdout.write(`Catalog structure validated: ${WORKS.length} work records.\n`);
}
