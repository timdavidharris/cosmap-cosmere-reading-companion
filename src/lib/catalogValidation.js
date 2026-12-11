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
export function validateWorksCatalog(works, collections = [], publications = []) {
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
  validatePublications(publications, works, Array.isArray(collections) ? collections : [], add);
  return findings;
}


const PUBLICATION_KINDS = new Set(["standalone", "collection"]);
const PUBLICATION_MEASUREMENT_TYPES = new Set([
  "print_pages",
  "standard_audiobook_runtime",
  "dramatized_audio_runtime",
]);
const MEASUREMENT_BASES = new Set(["edition", "recording", "section"]);
const ACCESS_MEDIA = new Set(["physical", "digital"]);
const PUBLICATION_VISIBILITY_TYPES = new Set(["always", "after_prerequisites_or_completion", "after_completion"]);

function validatePublications(publications, works, collections, add) {
  if (!Array.isArray(publications)) {
    add("invalid-array", null, "publications");
    return;
  }

  const workIds = new Set(works.filter(isRecord).map((work) => work.id).filter(nonEmptyString));
  const usedIds = new Set([
    ...workIds,
    ...collections.filter(isRecord).map((item) => item.id).filter(nonEmptyString),
  ]);
  const publicationIds = new Set();

  for (const publication of publications) {
    if (!isRecord(publication)) {
      add("invalid-object", null, "publications");
      continue;
    }
    const id = nonEmptyString(publication.id) ? publication.id : null;
    if (!id) add("missing-id", null, "publications.id");
    if (!nonEmptyString(publication.title)) add("missing-title", id, "title");
    if (id && (usedIds.has(id) || publicationIds.has(id))) {
      add("duplicate-or-colliding-id", id, "id");
    }
    if (id) publicationIds.add(id);

    if (!PUBLICATION_KINDS.has(publication.kind)) {
      add("invalid-publication-kind", id, "kind");
    }
    if (!Array.isArray(publication.formats)
      || publication.formats.length === 0
      || publication.formats.some((format) => !nonEmptyString(format))) {
      add("invalid-publication-formats", id, "formats");
    }
    if (!Array.isArray(publication.accessMedia)
      || publication.accessMedia.length === 0
      || publication.accessMedia.some((media) => !ACCESS_MEDIA.has(media))) {
      add("invalid-access-media", id, "accessMedia");
    }
    if (!Array.isArray(publication.workIds) || publication.workIds.length === 0) {
      add("invalid-publication-work-ids", id, "workIds");
    } else {
      const seenWorkIds = new Set();
      for (const [index, workId] of publication.workIds.entries()) {
        const path = `workIds[${index}]`;
        if (!nonEmptyString(workId)) add("invalid-reference-id", id, path);
        else if (!workIds.has(workId)) add("missing-work-reference", id, path);
        if (seenWorkIds.has(workId)) add("duplicate-work-reference", id, path);
        seenWorkIds.add(workId);
      }
      if (publication.kind === "standalone" && publication.workIds.length !== 1) {
        add("standalone-publication-work-count", id, "workIds");
      }
    }

    const visibility = publication.visibility;
    if (!isRecord(visibility) || !PUBLICATION_VISIBILITY_TYPES.has(visibility.type)) {
      add("invalid-visibility-policy", id, "visibility");
    } else if (visibility.type === "after_completion" || visibility.type === "after_prerequisites_or_completion") {
      if (!nonEmptyString(visibility.workId)) {
        add("missing-visibility-work-id", id, "visibility.workId");
      } else if (!workIds.has(visibility.workId)) {
        add("missing-visibility-work-reference", id, "visibility.workId");
      }
    }

    if (publication.measurements !== undefined && !Array.isArray(publication.measurements)) {
      add("invalid-array", id, "measurements");
      continue;
    }
    const seenClaims = new Set();
    for (const [index, measurement] of (publication.measurements || []).entries()) {
      const path = `measurements[${index}]`;
      if (!isRecord(measurement)) {
        add("invalid-object", id, path);
        continue;
      }
      if (!nonEmptyString(measurement.workId)) {
        add("invalid-reference-id", id, `${path}.workId`);
      } else if (!Array.isArray(publication.workIds) || !publication.workIds.includes(measurement.workId)) {
        add("measurement-work-not-contained", id, `${path}.workId`);
      }
      if (!PUBLICATION_MEASUREMENT_TYPES.has(measurement.type)) {
        add("invalid-publication-measurement-type", id, `${path}.type`);
      }
      const expectedUnit = measurement.type === "print_pages" ? "pages" : "hours";
      if (measurement.unit !== expectedUnit) {
        add("invalid-publication-measurement-unit", id, `${path}.unit`);
      }
      if (!Number.isFinite(measurement.value) || measurement.value <= 0
        || (measurement.type === "print_pages" && !Number.isInteger(measurement.value))) {
        add("invalid-publication-measurement-value", id, `${path}.value`);
      }
      const validBases = measurement.type === "print_pages"
        ? new Set(["edition", "section"])
        : new Set(["recording", "section"]);
      if (!MEASUREMENT_BASES.has(measurement.basis) || !validBases.has(measurement.basis)) {
        add("invalid-publication-measurement-basis", id, `${path}.basis`);
      }
      if (measurement.basisLabel !== undefined && !nonEmptyString(measurement.basisLabel)) {
        add("invalid-publication-measurement-basis-label", id, `${path}.basisLabel`);
      }
      const key = `${measurement.workId}|${measurement.type}`;
      if (seenClaims.has(key)) add("duplicate-publication-measurement", id, path);
      seenClaims.add(key);
    }
  }
}

function validateVisibilityForWorks(works, workIds, add) {
  for (const work of works) {
    if (isRecord(work)) {
      validateVisibility(work, nonEmptyString(work.id) ? work.id : null, workIds, add);
    }
  }
}
