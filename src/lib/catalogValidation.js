import { BROWSE_CATEGORIES } from "./browseCategoryTaxonomy.js";
import { WHY_WAIT_OPTION_IDS } from "./whyWaitGuidance.js";

const BROWSE_CATEGORY_SET = new Set(BROWSE_CATEGORIES);
const WHY_WAIT_OPTION_SET = new Set(WHY_WAIT_OPTION_IDS);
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
const WORK_TYPES = new Set(["Novel", "Epic Novel", "Novella", "Short Story", "Essay", "Graphic Novel"]);
const PROGRESS_CATEGORIES = new Set(["main", "extra"]);
const DATE_PRECISIONS = new Set(["year", "month", "day"]);
const MEASUREMENT_CONFIDENCE = new Set(["high", "medium", "low"]);
const MEASUREMENT_SOURCE_TYPES = new Set(["official", "corroborated_secondary", "maintainer_supplied_transcription", "retailer"]);
const MEASUREMENT_BASES = new Set(["edition", "contained_section", "complete_recording", "complete_adaptation"]);
const TEASER_REVIEW_STATUSES = new Set(["pending", "approved", "rejected", "disputed"]);
const TEASER_REVIEW_FIELDS = ["factualVerification", "spoilerReview", "approval"];
const REMOVED_WORK_FIELDS = new Set(["vibe", "era", "format", "recommendationGroup", "startingPathOrder"]);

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

function validateWhyWaitOptions(work, recordId, add) {
  if (!Object.hasOwn(work, "unlockHints")) {
    add("missing-why-wait-options", recordId, "unlockHints");
    return;
  }
  if (!Array.isArray(work.unlockHints)) {
    add("invalid-why-wait-options", recordId, "unlockHints");
    return;
  }
  if (work.unlockHints.length === 0) {
    add("empty-why-wait-options", recordId, "unlockHints");
    return;
  }

  const seen = new Set();
  work.unlockHints.forEach((optionId, index) => {
    const path = `unlockHints[${index}]`;
    if (!nonEmptyString(optionId)) {
      add("invalid-why-wait-option", recordId, path);
      return;
    }
    if (!WHY_WAIT_OPTION_SET.has(optionId)) {
      add("unknown-why-wait-option", recordId, path);
    }
    if (seen.has(optionId)) {
      add("duplicate-why-wait-option", recordId, path);
    }
    seen.add(optionId);
  });
}

function validateTeaser(work, recordId, add) {
  if (!Object.hasOwn(work, "teaser")) return;
  const teaser = work.teaser;
  if (!isRecord(teaser)) {
    add("invalid-teaser-object", recordId, "teaser");
    return;
  }
  if (!nonEmptyString(teaser.text)) add("invalid-teaser-text", recordId, "teaser.text");
  if (!isRecord(teaser.review)) {
    add("invalid-teaser-review", recordId, "teaser.review");
    return;
  }
  for (const field of TEASER_REVIEW_FIELDS) {
    if (!Object.hasOwn(teaser.review, field)) {
      add("missing-teaser-review-state", recordId, `teaser.review.${field}`);
    } else if (!TEASER_REVIEW_STATUSES.has(teaser.review[field])) {
      add("invalid-teaser-review-state", recordId, `teaser.review.${field}`);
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
      if (relationship.type === "required_prerequisite" && byId.has(relationship.targetId)
        && ["Short Story", "Essay"].includes(byId.get(relationship.targetId).workType)) {
        add("ineligible-prerequisite-work-type", recordId, `${path}.targetId`);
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

function validateNumberedSeriesPrerequisites(works, add) {
  const numberedWorks = new Map();
  const secretProjectWorks = new Map();
  const worksById = new Map(
    works.filter((work) => isRecord(work) && nonEmptyString(work.id))
      .map((work) => [work.id, work]),
  );

  for (const work of works) {
    if (!isRecord(work) || !nonEmptyString(work.series)) continue;

    const secretProjectMatch = work.series.match(/^Secret Project #(\d+)$/);
    if (secretProjectMatch) {
      secretProjectWorks.set(Number(secretProjectMatch[1]), work);
      continue;
    }

    const match = work.series.match(/^(.*) #(\d+)(?:\.(\d+))?$/);
    if (!match) continue;

    const [, seriesName, whole, fraction] = match;
    const key = seriesName + "|" + whole + (fraction ? "." + fraction : "");
    if (!numberedWorks.has(seriesName)) numberedWorks.set(seriesName, new Map());
    numberedWorks.get(seriesName).set(key, work);
  }

  // Secret Project numbering is identification, not a reading sequence.
  // Reject direct edges between adjacent numbers in either direction; other
  // individually reviewed relationships between projects remain valid.
  for (const [number, work] of secretProjectWorks) {
    const required = Array.isArray(work.relationships)
      ? work.relationships.filter((edge) => edge?.type === "required_prerequisite")
      : [];
    const adjacentInstallments = [
      secretProjectWorks.get(number - 1),
      secretProjectWorks.get(number + 1),
    ].filter(Boolean);
    if (required.some((edge) => adjacentInstallments.some((adjacent) => adjacent.id === edge.targetId))) {
      add("secret-project-sequence-prerequisite", work.id, "relationships");
    }
  }

  // The first Mistborn Era 2 novel has an explicit cross-series entry gate.
  const eraTwoEntry = works.find((work) => isRecord(work) && work.series === "Mistborn Era 2 #1");
  if (eraTwoEntry) {
    const required = Array.isArray(eraTwoEntry.relationships)
      ? eraTwoEntry.relationships.filter((edge) => edge?.type === "required_prerequisite")
      : [];
    if (!required.some((edge) => edge.targetId === "hero-of-ages")) {
      add("missing-era-entry-prerequisite", eraTwoEntry.id, "relationships");
    }
  }

  for (const [seriesName, installments] of numberedWorks) {
    for (const work of installments.values()) {
      const match = work.series.match(/^(.*) #(\d+)(?:\.(\d+))?$/);
      const whole = Number(match[2]);
      const fraction = match[3];
      const expectedKey = seriesName + "|" + (fraction ? whole : whole - 1);
      const expected = fraction || whole > 1 ? installments.get(expectedKey) : null;
      const required = Array.isArray(work.relationships)
        ? work.relationships.filter((edge) => edge?.type === "required_prerequisite")
        : [];

      if (fraction || whole > 1) {
        if (!expected) {
          add("missing-series-installment", work.id, "series");
        } else if (!required.some((edge) => edge.targetId === expected.id)) {
          add("missing-series-prerequisite", work.id, "relationships");
        }
      }

      for (const edge of required) {
        const target = worksById.get(edge.targetId);
        if (typeof target?.series !== "string"
          || target.series.replace(/ #.*$/, "") !== seriesName) continue;
        const targetMatch = target.series.match(/^(.*) #(\d+)(?:\.(\d+))?$/);
        if (!targetMatch) continue;
        const targetWhole = Number(targetMatch[2]);
        const targetFraction = targetMatch[3];

        if (fraction && targetFraction) {
          add("fractional-prerequisite-chain", work.id, "relationships");
        }
        if (!fraction && whole === targetWhole + 1 && targetFraction) {
          add("fractional-prerequisite-gates-whole-installment", work.id, "relationships");
        }
      }
    }
  }
}
function validateProvenance(item, recordId, path, add) {
  if (item.source !== undefined && !nonEmptyString(item.source)) {
    add("invalid-source-note", recordId, `${path}.source`);
  }
  if (item.verificationStatus !== undefined
    && !VERIFICATION_STATUSES.has(item.verificationStatus)) {
    add("invalid-verification-status", recordId, `${path}.verificationStatus`);
  }
  if (item.evidenceId !== undefined && !nonEmptyString(item.evidenceId)) {
    add("invalid-evidence-id", recordId, `${path}.evidenceId`);
  }
  if (item.confidence !== undefined && !MEASUREMENT_CONFIDENCE.has(item.confidence)) {
    add("invalid-measurement-confidence", recordId, `${path}.confidence`);
  }
  if (item.sourceType !== undefined && !MEASUREMENT_SOURCE_TYPES.has(item.sourceType)) {
    add("invalid-measurement-source-type", recordId, `${path}.sourceType`);
  }
  if (item.basis !== undefined && !MEASUREMENT_BASES.has(item.basis)) {
    add("invalid-measurement-basis", recordId, `${path}.basis`);
  }
  for (const field of ["auditDate", "transcriptionDate"]) {
    if (item[field] !== undefined && !validCalendarDate(item[field])) {
      add("invalid-measurement-date", recordId, `${path}.${field}`);
    }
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
    for (const field of REMOVED_WORK_FIELDS) {
      if (Object.hasOwn(work, field)) add("removed-field", id, field);
    }
    if (!Object.hasOwn(work, "workType")) add("missing-work-type", id, "workType");
    else if (!WORK_TYPES.has(work.workType)) add("invalid-work-type", id, "workType");
    if (!Object.hasOwn(work, "progressCategory")) add("missing-progress-category", id, "progressCategory");
    else if (!PROGRESS_CATEGORIES.has(work.progressCategory)) add("invalid-progress-category", id, "progressCategory");
    else if (WORK_TYPES.has(work.workType)
      && work.progressCategory !== (["Essay", "Short Story"].includes(work.workType) ? "extra" : "main")) {
      add("progress-category-work-type-mismatch", id, "progressCategory");
    }
    validateOptionalField(work, "series", "string", id, add);
    if (Object.hasOwn(work, "moods")) add("legacy-field", id, "moods");
    if (!Object.hasOwn(work, "browseCategories")) {
      add("missing-browse-categories", id, "browseCategories");
    }
    validateOptionalField(work, "browseCategories", "array", id, add);
    if (Array.isArray(work.browseCategories)) {
      const seenCategories = new Set();
      work.browseCategories.forEach((category, index) => {
        if (!BROWSE_CATEGORY_SET.has(category)) {
          add("invalid-browse-category", id, `browseCategories[${index}]`);
        }
        if (seenCategories.has(category)) {
          add("duplicate-browse-category", id, `browseCategories[${index}]`);
        }
        seenCategories.add(category);
      });
    }
    validateWhyWaitOptions(work, id, add);
    validateDate(work, id, add);
    validateTeaser(work, id, add);
    for (const field of ["chronoOrder", "browseOrder"]) {
      if (work[field] !== undefined && !Number.isFinite(work[field])) {
        add("invalid-number", id, field);
      }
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
          if (Object.hasOwn(page, "notes")) add("relocated-measurement-note", id, `${path}.notes`);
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
          if (Object.hasOwn(item, "notes")) add("relocated-measurement-note", id, `${path}.notes`);
          if (!Number.isFinite(item.hours) || item.hours <= 0) add("invalid-audio-hours", id, `${path}.hours`);
          validateProvenance(item, id, path, add);
        }
      }
    }
  }

  const workIds = new Set(works.filter(isRecord).map((work) => work.id).filter(nonEmptyString));
  validateVisibilityForWorks(works, workIds, add);
  validateRelationshipGraph(works, "id", "relationships", add);
  validateNumberedSeriesPrerequisites(works, add);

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
      if (Object.hasOwn(collection, "membershipLabel") && !nonEmptyString(collection.membershipLabel)) {
        add("invalid-collection-membership-label", id, "membershipLabel");
      }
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
