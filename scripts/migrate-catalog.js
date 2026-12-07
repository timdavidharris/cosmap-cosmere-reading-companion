import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import LEGACY_BOOKS from "../src/data/books.json" with { type: "json" };
import WORKS from "../src/data/works.json" with { type: "json" };
import { validateWorksCatalog } from "../src/lib/catalogValidation.js";
import {
  compareCatalogMigration,
  migrateLegacyBooks,
} from "../src/lib/catalogMigration.js";

const EXPECTED_SOURCE_BLOB_SHA = "f257c94fa4e370ecbb1740da015fa4a152d9822c";
const sourcePath = resolve("src/data/books.json");
const sourceBytes = readFileSync(sourcePath);
const actualBlobSha = createHash("sha1")
  .update(`blob ${sourceBytes.length}\0`)
  .update(sourceBytes)
  .digest("hex");

if (actualBlobSha !== EXPECTED_SOURCE_BLOB_SHA) {
  throw new Error("catalog-migration-source-baseline-mismatch");
}

const migratedWorks = migrateLegacyBooks(LEGACY_BOOKS);
const generatedFindings = validateWorksCatalog(migratedWorks);

if (generatedFindings.length > 0) {
  throw new Error(`catalog-target-validation-failed:${generatedFindings.map(({ code, recordId, path }) =>
    [code, recordId ?? "", path].join(":")).join(",")}`);
}

const mode = process.argv[2];
if (mode === "--write") {
  writeFileSync(
    resolve("src/data/works.json"),
    `${JSON.stringify(migratedWorks, null, 2)}\n`,
    "utf8",
  );
  process.stdout.write(`Catalog migration generated: ${migratedWorks.length} work records.\n`);
} else if (mode === "--check") {
  const targetFindings = validateWorksCatalog(WORKS);
  if (targetFindings.length > 0) {
    throw new Error(`catalog-target-validation-failed:${targetFindings.map(({ code, recordId, path }) =>
      [code, recordId ?? "", path].join(":")).join(",")}`);
  }
  const equivalenceFindings = compareCatalogMigration(LEGACY_BOOKS, WORKS);
  if (equivalenceFindings.length > 0) {
    throw new Error(`catalog-equivalence-failed:${equivalenceFindings.map(({ code, recordId, path }) =>
      [code, recordId ?? "", path].join(":")).join(",")}`);
  }
  process.stdout.write(`Catalog migration verified: ${WORKS.length} work records; source baseline ${actualBlobSha}.\n`);
} else {
  throw new Error("usage: node scripts/migrate-catalog.js --write|--check");
}
