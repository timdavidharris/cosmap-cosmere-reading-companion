import WORKS from "../src/data/works.json" with { type: "json" };
import COLLECTIONS from "../src/data/collections.json" with { type: "json" };
import { validateWorksCatalog } from "../src/lib/catalogValidation.js";

const findings = validateWorksCatalog(WORKS, COLLECTIONS);
if (findings.length > 0) {
  const summary = findings.map(({ code, recordId, path }) =>
    [code, recordId ?? "", path].join(":")).join(",");
  process.stderr.write(`catalog-validation-failed:${summary}\n`);
  process.exitCode = 1;
} else {
  process.stdout.write(`Catalog structure validated: ${WORKS.length} work records and ${COLLECTIONS.length} collections.\n`);
}
