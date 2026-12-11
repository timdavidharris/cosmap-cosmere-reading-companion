import { validateReviewEnvelope } from "./review.js";
import { includesOwningWorkCompletion } from "./visibility.js";

export { validateReviewEnvelope };

const RELATIONSHIP_TYPES = new Set([
  "required_prerequisite",
  "recommended_context",
  "related_work",
  "derived_from",
]);
const VERIFICATION_STATUSES = new Set([
  "draft",
  "needs_verification",
  "verified",
  "disputed",
]);
const VISIBILITY_TYPES = new Set([
  "always",
  "after_required_prerequisites",
  "after_completion",
  "after_all_works_completed",
]);
const AUDIO_TYPES = new Set(["standard_audiobook", "dramatized_adaptation"]);
const DATE_PRECISIONS = new Set(["year", "month", "day"]);
const REVIEWED_WORK_FIELDS = new Set([
  "series", "era", "format", "length", "hours", "publicationDate",
  "publicationDatePrecision", "chronoOrder", "startingPathOrder", "browseOrder",
  "recommendationGroup", "vibe", "moods", "unlockHints", "keyCharacters",
  "crossovers", "description", "measurements",
]);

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
  if (isRecord(candidate) && Object.hasOwn(candidate, "review")
    && !validateReviewEnvelope(candidate)) {
    add("invalid-review-envelope", recordId, `${field}.review`);
  }

  const valid = expectedType === "string"
    ? nonEmptyString(value)
    : Array.isArray(value) && value.every((entry) => (
      nonEmptyString(entry)
      || (field === "keyCharacters" && isRecord(entry) && nonEmptyString(entry.value))
    ));

  if (!valid) {
    add("invalid-field-type", recordId, path);
  }
}

function validateDate(record, recordId, add) {
  const date = isRecord(record.publicationDate) && Object.hasOwn(record.publicationDate, "value")
    ? record.publicationDate.value
    : record.publicationDate;
  if (date !== undefined && !validCalendarDate(date)) {
    add("invalid-date", recordId, "publicationDate");
  }
  const precisionRecord = record.publicationDatePrecision;
  const precision = isRecord(precisionRecord) && Object.hasOwn(precisionRecord, "value")
    ? precisionRecord.value
    : precisionRecord;
  if (precision !== undefined) {
    if (!DATE_PRECISIONS.has(precision)) {
      add("invalid-date-precision", recordId, "publicationDatePrecision");
    } else if (!validCalendarDate(date)) {
      add("precision-without-valid-date", recordId, "publicationDatePrecision");
    } else if (precision === "year" && !date.endsWith("-01-01")) {
      add("year-precision-requires-january-first", recordId, "publicationDate");
    } else if (precision === "month" && !date.endsWith("-01")) {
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
      if (Object.hasOwn(relationship, "review")) {
        const edgeClaim = {
          value: { targetId: relationship.targetId, type: relationship.type },
          context: relationship.context,
          review: relationship.review,
        };
        if (!validateReviewEnvelope(edgeClaim)) add("invalid-review-envelope", recordId, `${path}.review`);
      }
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
    if (visibility.type === "after_all_works_completed") {
      if (!Array.isArray(visibility.requiredWorkIds) || visibility.requiredWorkIds.length === 0) {
        add("missing-visibility-required-work-ids", recordId, `${path}.requiredWorkIds`);
      } else {
        for (const [index, requiredId] of visibility.requiredWorkIds.entries()) {
          if (!nonEmptyString(requiredId) || !workIds.has(requiredId)) {
            add("missing-visibility-work-reference", recordId, `${path}.requiredWorkIds[${index}]`);
          }
        }
      }
    }
  }
}

const SAFE_AS_IS_WORK_FIELDS = new Set([
  "id",
  "title",
  "legacyWorld",
  "worlds",
  "world",
  "workType",
  "relationships",
  "prereqs",
]);

/**
 * Strict claim/edge contract check for migration and authoring workflows.
 * Existing catalog validation remains backward-compatible until #66 migrates
 * the legacy values; policy-controlled raw values are never exposed meanwhile.
 */
export function validateReviewContracts(works, collections = [], publications = []) {
  const findings = [];
  const add = (code, recordId, path) => findings.push({ code, recordId, path });

  if (!Array.isArray(works)) {
    add("invalid-array", null, "works");
    return findings;
  }

  const workIds = new Set(works.filter(isRecord).map((work) => work.id).filter(nonEmptyString));
  const workById = new Map(works.filter(isRecord).map((work) => [work.id, work]));
  const validateClaimReferences = (claim, recordId, path, owningWork = null) => {
    if (!validateReviewEnvelope(claim)) {
      add("invalid-review-envelope", recordId, path);
      return;
    }
    const requirement = claim.review.spoilerReview.visibilityRequirement;
    if (!requirement) return;
    if (requirement.type === "after_required_prerequisites") {
      const prerequisiteIds = Array.isArray(owningWork?.relationships)
        ? owningWork.relationships
          .filter((edge) => edge?.type === "required_prerequisite")
          .map((edge) => edge.targetId)
        : [];
      if (prerequisiteIds.length === 0 || !prerequisiteIds.every((id) => workIds.has(id))) {
        add("missing-required-prerequisites", recordId, path);
      }
      return;
    }
    const requiredIds = requirement.type === "after_completion"
      ? [requirement.workId]
      : requirement.type === "after_all_works_completed"
        ? requirement.requiredWorkIds
        : [];
    for (const requiredId of requiredIds) {
      if (!workIds.has(requiredId)) add("missing-visibility-work-reference", recordId, path);
    }
  };

  for (const work of works) {
    if (!isRecord(work)) continue;
    const id = nonEmptyString(work.id) ? work.id : null;

    for (const [field, candidate] of Object.entries(work)) {
      if (SAFE_AS_IS_WORK_FIELDS.has(field)) continue;
      if (!REVIEWED_WORK_FIELDS.has(field)) {
        add("unclassified-work-field", id, field);
        continue;
      }
      if (field === "keyCharacters") {
        if (!isRecord(candidate) || !Object.hasOwn(candidate, "value")
          || !Object.hasOwn(candidate, "review")) {
          add("missing-review-envelope", id, field);
          continue;
        }
        validateClaimReferences(candidate, id, `${field}.review`, work);
        if (validateReviewEnvelope(candidate)
          && candidate.review.spoilerReview.status === "approved"
          && !includesOwningWorkCompletion(
            candidate.review.spoilerReview.visibilityRequirement,
            id,
          )) {
          add(
            "character-list-requires-owning-work-completion",
            id,
            `${field}.review.spoilerReview.visibilityRequirement`,
          );
        }
        if (!Array.isArray(candidate.value)) {
          add("invalid-field-type", id, `${field}.value`);
          continue;
        }
        candidate.value.forEach((entry, index) => {
          const path = `${field}.value[${index}]`;
          if (!isRecord(entry) || !Object.hasOwn(entry, "review")) {
            add("missing-review-envelope", id, `${path}.review`);
          } else {
            validateClaimReferences(entry, id, `${path}.review`, work);
          }
          if (!isRecord(entry) || !nonEmptyString(entry.value)) {
            add("invalid-field-type", id, path);
          }
        });
        continue;
      }
      if (field === "measurements") {
        if (!isRecord(candidate)) {
          add("missing-review-envelope", id, field);
          continue;
        }
        for (const type of ["pages", "audio"]) {
          for (const [index, item] of (Array.isArray(candidate[type]) ? candidate[type] : []).entries()) {
            if (!isRecord(item) || !Object.hasOwn(item, "review")) {
              add("missing-review-envelope", id, `measurements.${type}[${index}].review`);
            } else {
              validateClaimReferences(item, id, `measurements.${type}[${index}].review`, work);
            }
          }
        }
        continue;
      }
      if (!isRecord(candidate) || !Object.hasOwn(candidate, "value")
        || !Object.hasOwn(candidate, "review")) {
        add("missing-review-envelope", id, field);
      } else {
        validateClaimReferences(candidate, id, `${field}.review`, work);
      }
    }

    if (Array.isArray(work.relationships)) {
      work.relationships.forEach((edge, index) => {
        const path = `relationships[${index}]`;
        if (!isRecord(edge)) return;
        const claim = {
          value: { targetId: edge.targetId, type: edge.type },
          context: edge.context,
          review: edge.review,
        };
        if (!Object.hasOwn(edge, "review")) add("missing-review-envelope", id, `${path}.review`);
        else validateClaimReferences(claim, id, `${path}.review`, work);
      });
    }
  }

  for (const collection of Array.isArray(collections) ? collections : []) {
    if (!isRecord(collection)) continue;
    const id = nonEmptyString(collection.id) ? collection.id : null;
    for (const field of Object.keys(collection)) {
      if (!["id", "title", "workIds"].includes(field)) {
        add("unclassified-collection-field", id, field);
      }
    }
    if (!Array.isArray(collection.workIds)) {
      add("missing-review-envelope", id, "workIds");
      continue;
    }
    collection.workIds.forEach((edge, index) => {
      const path = `workIds[${index}]`;
      if (!isRecord(edge)) {
        add("missing-review-envelope", id, path);
        return;
      }
      const claim = { value: edge.value, context: edge.context, review: edge.review };
      if (!Object.hasOwn(edge, "review")) add("missing-review-envelope", id, `${path}.review`);
      else validateClaimReferences(claim, id, `${path}.review`);
    });
  }

    for (const publication of Array.isArray(publications) ? publications : []) {
    if (!isRecord(publication)) continue;
    const id = nonEmptyString(publication.id) ? publication.id : null;
    for (const field of Object.keys(publication)) {
      if (!["id", "title", "kind", "formats", "accessMedia", "workIds", "measurements"].includes(field)) {
        add("unclassified-publication-field", id, field);
      }
    }
    for (const field of ["title", "kind", "formats", "accessMedia"]) {
      if (!Object.hasOwn(publication, field)) add("missing-review-envelope", id, field);
      else validateClaimReferences(publication[field], id, `${field}.review`);
    }
    if (!Array.isArray(publication.workIds)) {
      add("missing-review-envelope", id, "workIds");
    } else {
      publication.workIds.forEach((edge, index) => {
        const path = `workIds[${index}]`;
        if (!isRecord(edge) || !Object.hasOwn(edge, "review")) {
          add("missing-review-envelope", id, `${path}.review`);
        } else {
          validateClaimReferences(edge, id, `${path}.review`, workById.get(edge.value));
        }
      });
    }
    if (publication.measurements !== undefined && !Array.isArray(publication.measurements)) {
      add("invalid-array", id, "measurements");
    } else {
      (publication.measurements || []).forEach((claim, index) => {
        const path = `measurements[${index}]`;
        if (!isRecord(claim) || !Object.hasOwn(claim, "review")) add("missing-review-envelope", id, `${path}.review`);
        else validateClaimReferences(claim, id, `${path}.review`, workById.get(claim.value?.workId));
      });
    }
  }

  return findings;
}

/**
 * Validate the proposed works.json, collections.json, and publications.json structures.
 * Findings contain identifiers, field paths, and codes only—never catalog prose.
 */
export function validateWorksCatalog(
  works,
  collections = [],
  { requireReviewContracts = false } = {},
  publications = [],
) {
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
      const candidate = work[field];
      const value = isRecord(candidate) && Object.hasOwn(candidate, "value") ? candidate.value : candidate;
      if (value !== undefined && !Number.isFinite(value)) add("invalid-number", id, field);
    }
    const startingPathOrder = isRecord(work.startingPathOrder) && Object.hasOwn(work.startingPathOrder, "value")
      ? work.startingPathOrder.value
      : work.startingPathOrder;
    if (startingPathOrder !== undefined
      && startingPathOrder !== null
      && !Number.isFinite(startingPathOrder)) {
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
          const measurement = isRecord(page) && Object.hasOwn(page, "value") && Object.hasOwn(page, "review")
            ? page.value
            : page;
          if (!isRecord(measurement)) {
            add("invalid-object", id, path);
            continue;
          }
          if (!Number.isInteger(measurement.value) || measurement.value <= 0) add("invalid-page-count", id, `${path}.value`);
          if (measurement.edition !== undefined && !nonEmptyString(measurement.edition)) {
            add("invalid-edition-note", id, `${path}.edition`);
          }
          validateProvenance(measurement, id, path, add);
        }
        const audio = work.measurements.audio;
        if (audio !== undefined && !Array.isArray(audio)) add("invalid-array", id, "measurements.audio");
        for (const [index, item] of (Array.isArray(audio) ? audio : []).entries()) {
          const path = `measurements.audio[${index}]`;
          const measurement = isRecord(item) && Object.hasOwn(item, "value") && Object.hasOwn(item, "review")
            ? item.value
            : item;
          if (!isRecord(measurement)) {
            add("invalid-object", id, path);
            continue;
          }
          if (!AUDIO_TYPES.has(measurement.type)) add("invalid-audio-type", id, `${path}.type`);
          if (!Number.isFinite(measurement.hours) || measurement.hours <= 0) add("invalid-audio-hours", id, `${path}.hours`);
          validateProvenance(measurement, id, path, add);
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
      for (const [index, entry] of collection.workIds.entries()) {
        const path = `workIds[${index}]`;
        const workId = isRecord(entry) && Object.hasOwn(entry, "value") ? entry.value : entry;
        if (!nonEmptyString(workId)) add("invalid-reference-id", id, path);
        else if (!workIds.has(workId)) add("missing-work-reference", id, path);
        if (seen.has(workId)) add("duplicate-work-reference", id, path);
        seen.add(workId);
      }
    }
  }
  validatePublications(publications, works, collections, add);
  if (requireReviewContracts) findings.push(...validateReviewContracts(works, collections, publications));
  return findings;
}

function validateVisibilityForWorks(works, workIds, add) {
  for (const work of works) {
    if (isRecord(work)) {
      validateVisibility(work, nonEmptyString(work.id) ? work.id : null, workIds, add);
    }
  }
}


const PUBLICATION_KINDS = new Set(["standalone", "collection"]);
const PUBLICATION_MEASUREMENT_TYPES = new Set([
  "print_pages", "standard_audiobook_runtime", "dramatized_audio_runtime",
]);
const PUBLICATION_MEASUREMENT_BASES = new Set(["edition", "recording", "section"]);
const PUBLICATION_ACCESS_MEDIA = new Set(["physical", "digital"]);

function claimValue(candidate) {
  return isRecord(candidate) && Object.hasOwn(candidate, "value") ? candidate.value : candidate;
}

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
    if (id && (usedIds.has(id) || publicationIds.has(id))) add("duplicate-or-colliding-id", id, "id");
    if (id) publicationIds.add(id);
    const title = claimValue(publication.title);
    const kind = claimValue(publication.kind);
    const formats = claimValue(publication.formats);
    const accessMedia = claimValue(publication.accessMedia);
    if (!nonEmptyString(title)) add("missing-title", id, "title.value");
    if (!PUBLICATION_KINDS.has(kind)) add("invalid-publication-kind", id, "kind.value");
    if (!Array.isArray(formats) || formats.length === 0 || formats.some((v) => !nonEmptyString(v))) {
      add("invalid-publication-formats", id, "formats.value");
    }
    if (!Array.isArray(accessMedia) || accessMedia.length === 0
      || accessMedia.some((v) => !PUBLICATION_ACCESS_MEDIA.has(v))) {
      add("invalid-access-media", id, "accessMedia.value");
    }
    if (!Array.isArray(publication.workIds) || publication.workIds.length === 0) {
      add("invalid-publication-work-ids", id, "workIds");
    } else {
      const seen = new Set();
      const contained = publication.workIds.map(claimValue);
      for (const [index, workId] of contained.entries()) {
        const path = `workIds[${index}].value`;
        if (!nonEmptyString(workId)) add("invalid-reference-id", id, path);
        else if (!workIds.has(workId)) add("missing-work-reference", id, path);
        if (seen.has(workId)) add("duplicate-work-reference", id, path);
        seen.add(workId);
      }
      if (kind === "standalone" && contained.length !== 1) {
        add("standalone-publication-work-count", id, "workIds");
      }
    }
    if (publication.measurements !== undefined && !Array.isArray(publication.measurements)) {
      add("invalid-array", id, "measurements");
      continue;
    }
    const seenClaims = new Set();
    for (const [index, claim] of (publication.measurements || []).entries()) {
      const path = `measurements[${index}].value`;
      const measurement = claimValue(claim);
      if (!isRecord(measurement)) {
        add("invalid-object", id, path);
        continue;
      }
      if (!nonEmptyString(measurement.workId)) add("invalid-reference-id", id, `${path}.workId`);
      else if (!Array.isArray(publication.workIds)
        || !publication.workIds.some((edge) => claimValue(edge) === measurement.workId)) {
        add("measurement-work-not-contained", id, `${path}.workId`);
      }
      if (!PUBLICATION_MEASUREMENT_TYPES.has(measurement.type)) add("invalid-publication-measurement-type", id, `${path}.type`);
      const unit = measurement.type === "print_pages" ? "pages" : "hours";
      if (measurement.unit !== unit) add("invalid-publication-measurement-unit", id, `${path}.unit`);
      if (!Number.isFinite(measurement.value) || measurement.value <= 0
        || (measurement.type === "print_pages" && !Number.isInteger(measurement.value))) {
        add("invalid-publication-measurement-value", id, `${path}.value`);
      }
      const validBases = measurement.type === "print_pages"
        ? new Set(["edition", "section"])
        : new Set(["recording", "section"]);
      if (!PUBLICATION_MEASUREMENT_BASES.has(measurement.basis) || !validBases.has(measurement.basis)) {
        add("invalid-publication-measurement-basis", id, `${path}.basis`);
      }
      if (measurement.basis === "section" && !nonEmptyString(measurement.basisLabel)) {
        add("missing-publication-measurement-basis-label", id, `${path}.basisLabel`);
      }
      const key = `${measurement.workId}|${measurement.type}`;
      if (seenClaims.has(key)) add("duplicate-publication-measurement", id, path);
      seenClaims.add(key);
    }
  }
}
