import { describe, expect, it } from "vitest";
import LEGACY_BOOKS from "../src/data/books.json";
import WORKS from "../src/data/works.json";
import { validateWorksCatalog } from "../src/lib/catalogValidation.js";
import {
  compareCatalogMigration,
  migrateLegacyBook,
  migrateLegacyBooks,
  restoreLegacyBook,
} from "../src/lib/catalogMigration.js";

describe("catalog migration", () => {
  it("preserves the frozen baseline record set and prerequisite graph", () => {
    expect(LEGACY_BOOKS).toHaveLength(35);
    expect(WORKS).toHaveLength(35);
    expect(WORKS.reduce((count, work) => count + work.relationships.length, 0)).toBe(52);
    expect(compareCatalogMigration(LEGACY_BOOKS, WORKS)).toEqual([]);
    expect(validateWorksCatalog(WORKS)).toEqual([]);
  });

  it("round-trips a synthetic record without changing values or array order", () => {
    const legacy = {
      id: "synthetic-work",
      title: "Synthetic Work",
      world: "Unclassified Setting",
      prereqs: ["synthetic-prerequisite-b", "synthetic-prerequisite-a"],
      moods: ["Synthetic Tag B", "Synthetic Tag A"],
      publicationDate: "2000-01-01",
    };

    const migrated = migrateLegacyBook(legacy);
    expect(migrated.legacyWorld).toBe(legacy.world);
    expect(migrated.relationships).toEqual([
      { targetId: "synthetic-prerequisite-b", type: "required_prerequisite" },
      { targetId: "synthetic-prerequisite-a", type: "required_prerequisite" },
    ]);
    expect(restoreLegacyBook(migrated)).toEqual(legacy);
    expect(migrateLegacyBooks([legacy])).toEqual([migrated]);
  });

  it("preserves omission of optional legacy fields", () => {
    const legacy = {
      id: "synthetic-work",
      title: "Synthetic Work",
      world: "Synthetic Setting",
      prereqs: [],
    };
    const migrated = migrateLegacyBook(legacy);
    expect(Object.hasOwn(migrated, "publicationDatePrecision")).toBe(false);
    expect(restoreLegacyBook(migrated)).toEqual(legacy);
  });

  it("reports mismatches without exposing field values", () => {
    const sentinel = "SYNTHETIC_SENTINEL_VALUE";
    const legacy = [{
      id: "synthetic-work",
      title: "Synthetic Work",
      world: "Synthetic Setting",
      prereqs: [],
      vibe: sentinel,
    }];
    const changed = migrateLegacyBooks(legacy);
    changed[0].vibe = "Changed Synthetic Value";

    const findings = compareCatalogMigration(legacy, changed);
    expect(findings).toContainEqual({
      code: "legacy-value-mismatch",
      recordId: "synthetic-work",
      path: "record",
    });
    expect(JSON.stringify(findings)).not.toContain(sentinel);
    expect(JSON.stringify(findings)).not.toContain("Changed Synthetic Value");
  });


  it("detects reordered work records", () => {
    const legacy = [
      { id: "synthetic-work-a", title: "Synthetic A", world: "Setting", prereqs: [] },
      { id: "synthetic-work-b", title: "Synthetic B", world: "Setting", prereqs: [] },
    ];
    const changed = migrateLegacyBooks(legacy).reverse();

    expect(compareCatalogMigration(legacy, changed)).toContainEqual({
      code: "record-order-mismatch",
      recordId: null,
      path: "works",
    });
  });

  it("fails on reordered prerequisite edges", () => {
    const legacy = [{
      id: "synthetic-work",
      title: "Synthetic Work",
      world: "Synthetic Setting",
      prereqs: ["work-b", "work-a"],
    }];
    const changed = migrateLegacyBooks(legacy);
    changed[0].relationships.reverse();

    expect(compareCatalogMigration(legacy, changed)).toContainEqual({
      code: "legacy-value-mismatch",
      recordId: "synthetic-work",
      path: "record",
    });
  });
});
