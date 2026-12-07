const RELATIONSHIP_TYPES = new Set([
  "required_prerequisite",
  "recommended_context",
  "related_work",
  "derived_from",
]);
const VERIFICATION_STATUSES = new Set([
  "unverified",
  "verified",
  "cross_validated",
  "disputed",
]);
const VISIBILITY_TYPES = new Set([
  "always",
  "after_required_prerequisites",
  "after_completion",
]);
const AUDIO_TYPES = new Set(["standard_audiobook", "dramatized_adaptation"]);
const DATE_PRECISIONS = new Set(["year", "month", "day"]);

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function nonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function validCalendarDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year
    && date.getUTCMonth() === month - 1
    && date.getUTCDate() === day;
}

function validateOptionalField(record, field, expectedType, recordId, add) {
  if (!Object.hasOwn(record, field)) return;

  const candidate = record[field];
  const value = isRecord(candidate) && Object.hasOwn(candidate, "value")
    ? candidate.value
    : candidate;
  const path = isRecord(candidate) && Object.hasOwn(candidate, "value")
    ? `${field}.value`
    : field;

  const valid = expectedType === "string"
    ? nonEmptyString(value)
    : Array.isArray(value) && value.every(nonEmptyString);

  if (!valid) {
    add("invalid-field-type", recordId, path);
  }
}

function validateDate(record, recordId, add) {
  if (record.publicationDate !== undefined && !validCalendarDate(record.publicationDate)) {
    add("invalid-date", recordId, "publicationDate");
  }
  const precision = record.publicationDatePrecision;
  if (precision !== undefined) {
    if (!DATE_PRECISIONS.has(precision)) {
      add("invalid-date-precision", recordId, "publicationDatePrecision");
    } else if (!validCalendarDate(record.publicationDate)) {
      add("precision-without-valid-date", recordId, "publicationDatePrecision");
    } else if (precision === "year" && !record.publicationDate.endsWith("-01-01")) {
      add("year-precision-requires-january-first", recordId, "publicationDate");
    } else if (precision === "month" && !record.publicationDate.endsWith("-01")) {
      add("month-precision-requires-first-day", recordId, "publicationDate");
    }
  }
}

function validateRelationshipGraph(records, idField, relationshipField, add) {
  const byId = new Map();
  for (const record of records) {
    if (isRecord(record) && nonEmptyString(record[idField])) {
      if (byId.has(record[idField])) add("duplicate-id", record[idField], idField);
      else byId.set(record[idField], record);
    }
  }

  const edges = [];
  for (const record of records) {
    if (!isRecord(record)) continue;
    const recordId = nonEmptyString(record[idField]) ? record[idField] : null;
    const relationships = record[relationshipField];
    if (!Array.isArray(relationships)) {
      add("invalid-array", recordId, relationshipField);
      continue;
    }
    const seen = new Set();
    for (let index = 0; index < relationships.length; index += 1) {
      const relationship = relationships[index];
      const path = `${relationshipField}[${index}]`;
      if (!isRecord(relationship)) {
        add("invalid-object", recordId, path);
        continue;
      }
      if (!nonEmptyString(relationship.targetId)) {
        add("invalid-reference-id", recordId, `${path}.targetId`);
      }
      if (!RELATIONSHIP_TYPES.has(relationship.type)) {
        add("invalid-relationship-type", recordId, `${path}.type`);
      }
      if (relationship.targetId === recordId) {
        add("self-reference", recordId, `${path}.targetId`);
      }
      if (nonEmptyString(relationship.targetId) && !byId.has(relationship.targetId)) {
        add("missing-reference", recordId, `${path}.targetId`);
      }
      const key = `${relationship.type}| ${relationship.targetId}`;
      if (seen.has(key)) add("duplicate-relationship", recordId, path);
      seen.add(key);
      if (relationship.type === "required_prerequisite" && nonEmptyString(relationship.targetId)) {
        edges.push([recordId, relationship.targetId]);
      }
    }
  }

  const adjacency = new Map();
  for (const [source, target] of edges) {
    if (!adjacency.has(source)) adjacency.set(source, []);
    adjacency.get(source).push(target);
  }
  const state = new Map();
  function visit(id) {
    if (state.get(id) === "done") return;
    if (state.get(id) === "visiting") return;
    state.set(id, "visiting");
    for (const target of adjacency.get(id) || []) {
      if (state.get(target) === "visiting") {
        add("prerequisite-cycle", id, relationshipField);
      } else {
        visit(target);
      }
    }
    state.set(id, "done");
  }
  for (const id of byId.keys()) visit(id);
}

function validateProvenance(item, recordId, path, add) {
  if (item.source !== undefined && !nonEmptyString(item.source)) {
    add("invalid-source-note", recordId, `${path}.source`);
  }
  if (item.verificationStatus !== undefined
    && !VERIFICATION_STATUSES.has(item.verificationStatus)) {
    add("invalid-verification-status", recordId, `${path}.verificationStatus`);
  }
}

function validateVisibility(record, recordId, workIds, add) {
  for (const [field, value] of Object.entries(record)) {
    if (!isRecord(value) || value.visibility === undefined) continue;
    const visibility = value.visibility;
    const path = `${field}.visibility`;
    if (!isRecord(visibility) || !VISIBILITY_TYPES.has(visibility.type)) {
      add("invalid-visibility-policy", recordId, path);
      continue;
    }
    if (visibility.type === "after_completion") {
      if (!nonEmptyString(visibility.workId)) {
        add("missing-visibility-work-id", recordId, `${path}.workId`);
      } else if (!workIds.has(visibility.workId)) {
        add("missing-visibility-work-reference", recordId, `${path}.workId`);
      }
    }
  }
}

/**
 * Validate the proposed works.json and optional collections.json structures.
 * Findings contain identifiers, field paths, and codes only—never catalog prose.
 */
export function validateWorksCatalog(works, collections = []) {
  const findings = [];
  const add = (code, recordId = null, path = "") => findings.push({ code, recordId, path });
  if (!Array.isArray(works)) {
    add("invalid-array", null, "works");
    return findings;
  }
  if (!Array.isArray(collections)) add("invalid-array", null, "collections");

  for (const work of works) {
    if (!isRecord(work)) {
      add("invalid-object", null, "works");
      continue;
    }
    const id = nonEmptyString(work.id) ? work.id : null;
    if (!id) add("missing-id", null, "id");
    if (!nonEmptyString(work.title)) add("missing-title", id, "title");
    if (work.worlds !== undefined
      && (!Array.isArray(work.worlds) || work.worlds.some((world) => !nonEmptyString(world)))) {
      add("invalid-worlds", id, "worlds");
    }
    // These mapped legacy fields remain optional until migration settles their semantics.
    // Validate only their basic shapes; do not impose controlled vocabularies or reinterpret values.
    for (const field of ["series", "era", "format", "crossovers", "recommendationGroup", "vibe"]) {
      validateOptionalField(work, field, "string", id, add);
    }
    for (const field of ["moods", "keyCharacters", "unlockHints"]) {
      validateOptionalField(work, field, "array", id, add);
    }
    validateDate(work, id, add);
    for (const field of ["chronoOrder", "browseOrder"]) {
      if (work[field] !== undefined && !Number.isFinite(work[field])) {
        add("invalid-number", id, field);
      }
    }
    if (work.startingPathOrder !== undefined
      && work.startingPathOrder !== null
      && !Number.isFinite(work.startingPathOrder)) {
      add("invalid-number-or-null", id, "startingPathOrder");
    }
    if (work.measurements !== undefined) {
      if (!isRecord(work.measurements)) {
        add("invalid-object", id, "measurements");
      } else {
        const pages = work.measurements.pages;
        if (pages !== undefined && !Array.isArray(pages)) add("invalid-array", id, "measurements.pages");
        for (const [index, page] of (Array.isArray(pages) ? pages : []).entries()) {
          const path = `measurements.pages[${index}]`;
          if (!isRecord(page)) {
            add("invalid-object", id, path);
            continue;
          }
          if (!Number.isInteger(page.value) || page.value <= 0) add("invalid-page-count", id, `${path}.value`);
          if (page.edition !== undefined && !nonEmptyString(page.edition)) {
            add("invalid-edition-note", id, `${path}.edition`);
          }
          validateProvenance(page, id, path, add);
        }
        const audio = work.measurements.audio;
        if (audio !== undefined && !Array.isArray(audio)) add("invalid-array", id, "measurements.audio");
        for (const [index, item] of (Array.isArray(audio) ? audio : []).entries()) {
          const path = `measurements.audio[${index}]`;
          if (!isRecord(item)) {
            add("invalid-object", id, path);
            continue;
          }
          if (!AUDIO_TYPES.has(item.type)) add("invalid-audio-type", id, `${path}.type`);
          if (!Number.isFinite(item.hours) || item.hours <= 0) add("invalid-audio-hours", id, `${path}.hours`);
          validateProvenance(item, id, path, add);
        }
      }
    }
  }

  const workIds = new Set(works.filter(isRecord).map((work) => work.id).filter(nonEmptyString));
  validateVisibilityForWorks(works, workIds, add);
  validateRelationshipGraph(works, "id", "relationships", add);

  if (Array.isArray(collections)) {
    const collectionIds = new Set();
    for (const collection of collections) {
      if (!isRecord(collection)) {
        add("invalid-object", null, "collections");
        continue;
      }
      const id = nonEmptyString(collection.id) ? collection.id : null;
      if (!id) add("missing-id", null, "collections.id");
      if (!nonEmptyString(collection.title)) add("missing-title", id, "title");
      if (id && (workIds.has(id) || collectionIds.has(id))) add("duplicate-or-colliding-id", id, "id");
      if (id) collectionIds.add(id);
      if (!Array.isArray(collection.workIds)) {
        add("invalid-array", id, "workIds");
        continue;
      }
      const seen = new Set();
      for (const [index, workId] of collection.workIds.entries()) {
        const path = `workIds[${index}]`;
        if (!nonEmptyString(workId)) add("invalid-reference-id", id, path);
        else if (!workIds.has(workId)) add("missing-work-reference", id, path);
        if (seen.has(workId)) add("duplicate-work-reference", id, path);
        seen.add(workId);
      }
    }
  }
  return findings;
}

function validateVisibilityForWorks(works, workIds, add) {
  for (const work of works) {
    if (isRecord(work)) {
      validateVisibility(work, nonEmptyString(work.id) ? work.id : null, workIds, add);
    }
  }
}

/**
 * Validate the frozen legacy books.json shape while migration is pending.
 * This is structural validation only and does not alter or reinterpret values.
 */
export function validateLegacyBooksCatalog(books) {
  const findings = [];
  const add = (code, recordId = null, path = "") => findings.push({ code, recordId, path });
  const required = {
    id: "string",
    title: "string",
    series: "string",
    world: "string",
    era: "string",
    chronoOrder: "number",
    hours: "number",
    format: "string",
    length: "string",
    moods: "array",
    prereqs: "array",
    unlockHints: "array",
    keyCharacters: "array",
    vibe: "string",
    crossovers: "string",
    publicationDate: "string",
    startingPathOrder: "nullable-number",
    recommendationGroup: "string",
    browseOrder: "number",
  };
  if (!Array.isArray(books)) {
    add("invalid-array", null, "books");
    return findings;
  }
  const byId = new Map();
  for (const book of books) {
    if (!isRecord(book)) {
      add("invalid-object", null, "books");
      continue;
    }
    const id = nonEmptyString(book.id) ? book.id : null;
    if (!id) add("missing-id", null, "id");
    else if (byId.has(id)) add("duplicate-id", id, "id");
    else byId.set(id, book);

    for (const [field, type] of Object.entries(required)) {
      const value = book[field];
      const valid = type === "array"
        ? Array.isArray(value)
        : type === "number"
          ? Number.isFinite(value)
          : type === "nullable-number"
            ? value === null || Number.isFinite(value)
            : typeof value === type && (type !== "string" || nonEmptyString(value));
      if (!valid) add("invalid-field-type", id, field);
      if (type === "array" && Array.isArray(value)) {
        value.forEach((entry, index) => {
          if (!nonEmptyString(entry)) add("invalid-array-item", id, `${field}[${index}]`);
        });
      }
    }

    if (book.hours !== undefined && (!Number.isFinite(book.hours) || book.hours <= 0)) {
      add("invalid-duration-value", id, "hours");
    }
    validateDate(book, id, add);
    if (Array.isArray(book.prereqs)) {
      const seen = new Set();
      for (const [index, prerequisiteId] of book.prereqs.entries()) {
        const path = `prereqs[${index}]`;
        if (!nonEmptyString(prerequisiteId)) add("invalid-reference-id", id, path);
        else if (prerequisiteId === id) add("self-reference", id, path);
        else if (seen.has(prerequisiteId)) add("duplicate-reference", id, path);
        seen.add(prerequisiteId);
      }
    }
    if (typeof book.hours === "number" && typeof book.length === "string") {
      const match = book.length.match(/(\d+)h\s*(\d+)min/i);
      if (!match) add("unparseable-duration-display", id, "length");
      else {
        const displayedHours = Number(match[1]) + Number(match[2]) / 60;
        if (Math.abs(book.hours - displayedHours) > 0.005) {
          add("duration-display-mismatch", id, "hours");
        }
      }
    }
  }

  const edges = new Map();
  for (const [id, book] of byId) {
    if (!Array.isArray(book.prereqs)) continue;
    for (const prerequisiteId of book.prereqs) {
      if (!byId.has(prerequisiteId)) add("missing-reference", id, "prereqs");
      if (!edges.has(id)) edges.set(id, []);
      edges.get(id).push(prerequisiteId);
    }
  }
  const state = new Map();
  function visit(id) {
    if (state.get(id) === "done") return;
    if (state.get(id) === "visiting") return;
    state.set(id, "visiting");
    for (const target of edges.get(id) || []) {
      if (state.get(target) === "visiting") add("prerequisite-cycle", id, "prereqs");
      else visit(target);
    }
    state.set(id, "done");
  }
  for (const id of byId.keys()) visit(id);
  return findings;
}
