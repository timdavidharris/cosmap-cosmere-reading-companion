/**
 * Reversible, spoiler-neutral mapping between the frozen legacy catalog and
 * the right-sized work model. This module never inspects or emits catalog prose.
 */

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function migrateLegacyBook(book) {
  if (!isRecord(book)) throw new TypeError("invalid-legacy-record");

  const work = { ...book };
  const legacyWorld = work.world;
  const prerequisites = work.prereqs;

  delete work.world;
  delete work.prereqs;

  work.legacyWorld = legacyWorld;
  work.relationships = prerequisites.map((targetId) => ({
    targetId,
    type: "required_prerequisite",
  }));

  return work;
}

export function migrateLegacyBooks(books) {
  if (!Array.isArray(books)) throw new TypeError("invalid-legacy-catalog");
  return books.map(migrateLegacyBook);
}

export function restoreLegacyBook(work) {
  if (!isRecord(work)) throw new TypeError("invalid-work-record");

  const legacy = { ...work };
  const world = legacy.legacyWorld;
  const relationships = legacy.relationships;

  delete legacy.legacyWorld;
  delete legacy.relationships;

  legacy.world = world;
  legacy.prereqs = relationships
    .filter((relationship) => relationship?.type === "required_prerequisite")
    .map((relationship) => relationship.targetId);

  return legacy;
}

function stableStringify(value) {
  if (Array.isArray(value)) {
    return `[${value.map(stableStringify).join(",")}]`;
  }
  if (isRecord(value)) {
    return `{${Object.keys(value).sort().map((key) =>
      `${JSON.stringify(key)}:${stableStringify(value[key])}`).join(",")}}`;
  }
  return JSON.stringify(value);
}

function addDifference(findings, code, recordId = null, path = "") {
  findings.push({ code, recordId, path });
}

/**
 * Compare a legacy catalog with its migrated representation.
 * Findings contain only codes, IDs, and field paths—never field values.
 */
export function compareCatalogMigration(legacyBooks, works) {
  const findings = [];

  if (!Array.isArray(legacyBooks)) {
    addDifference(findings, "invalid-legacy-array", null, "books");
    return findings;
  }
  if (!Array.isArray(works)) {
    addDifference(findings, "invalid-target-array", null, "works");
    return findings;
  }

  const legacyById = new Map();
  for (const book of legacyBooks) {
    if (!isRecord(book) || typeof book.id !== "string" || !book.id) {
      addDifference(findings, "invalid-legacy-id", null, "id");
      continue;
    }
    if (legacyById.has(book.id)) addDifference(findings, "duplicate-legacy-id", book.id, "id");
    else legacyById.set(book.id, book);
  }

  const worksById = new Map();
  for (const work of works) {
    if (!isRecord(work) || typeof work.id !== "string" || !work.id) {
      addDifference(findings, "invalid-work-id", null, "id");
      continue;
    }
    if (worksById.has(work.id)) addDifference(findings, "duplicate-work-id", work.id, "id");
    else worksById.set(work.id, work);
  }

  if (legacyBooks.length !== works.length) {
    addDifference(findings, "record-count-mismatch", null, "works");
  }
  const legacyOrder = legacyBooks.map((book) => isRecord(book) ? book.id : null);
  const workOrder = works.map((work) => isRecord(work) ? work.id : null);
  if (stableStringify(legacyOrder) !== stableStringify(workOrder)) {
    addDifference(findings, "record-order-mismatch", null, "works");
  }

  for (const [id, legacyBook] of legacyById) {
    const work = worksById.get(id);
    if (!work) {
      addDifference(findings, "missing-work", id, "id");
      continue;
    }

    const restored = restoreLegacyBook(work);
    if (stableStringify(legacyBook) !== stableStringify(restored)) {
      addDifference(findings, "legacy-value-mismatch", id, "record");
    }

    const legacyPrerequisites = Array.isArray(legacyBook.prereqs) ? legacyBook.prereqs : [];
    const relationships = Array.isArray(work.relationships) ? work.relationships : [];
    const migratedPrerequisites = relationships
      .filter((relationship) => relationship?.type === "required_prerequisite")
      .map((relationship) => relationship.targetId);

    if (relationships.length !== legacyPrerequisites.length
      || relationships.some((relationship) => relationship?.type !== "required_prerequisite")) {
      addDifference(findings, "unexpected-relationship", id, "relationships");
    }
    if (stableStringify(legacyPrerequisites) !== stableStringify(migratedPrerequisites)) {
      addDifference(findings, "prerequisite-edge-mismatch", id, "relationships");
    }
  }

  for (const id of worksById.keys()) {
    if (!legacyById.has(id)) addDifference(findings, "unexpected-work", id, "id");
  }

  return findings;
}
