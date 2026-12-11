import RAW_WORKS from "../data/works.json";
import RAW_PUBLICATIONS from "../data/publications.json";
import { includesOwningWorkCompletion, isMetadataVisible } from "./visibility.js";
import {
  isClaimEligible,
  normalizePublicationReviewContracts,
  normalizeWorkReviewContracts,
} from "./review.js";

function getVisibleMetadataValue(metadata, context) {
  return isMetadataVisible(metadata, context) ? metadata.value : undefined;
}

const REVIEWED_WORK_FIELDS = new Set([
  "series", "era", "format", "length", "hours", "publicationDate",
  "publicationDatePrecision", "chronoOrder", "startingPathOrder", "browseOrder",
  "recommendationGroup", "vibe", "moods", "unlockHints", "keyCharacters",
  "crossovers", "description", "measurements",
]);

const RELATIONSHIP_TYPES = new Set([
  "required_prerequisite",
  "recommended_context",
  "related_work",
  "derived_from",
]);

function requiredPrerequisiteIds(work) {
  if (Array.isArray(work?.relationships)) {
    return work.relationships
      .filter((relationship) => relationship?.type === "required_prerequisite")
      .map((relationship) => relationship.targetId);
  }
  // Readiness is defined exclusively by typed required-prerequisite edges.
  // Legacy prereqs values are intentionally ignored; migration is a separate milestone.
  return [];
}

// Preserve stable source records while exposing the legacy read-model aliases.
// Every policy-controlled field and edge receives a default-deny review envelope.
const INTERNAL_WORKS = RAW_WORKS.map((rawWork) => {
  const work = normalizeWorkReviewContracts(rawWork);
  return Object.freeze({
    ...work,
    world: rawWork.legacyWorld,
    prereqs: requiredPrerequisiteIds(rawWork),
  });
});

const INTERNAL_WORK_MAP = Object.freeze(
  Object.fromEntries(INTERNAL_WORKS.map((work) => [work.id, work])),
);

// Public catalog collections expose identity only. Protected source records stay
// private to this module and all values must be requested through its access API.
export const WORKS = Object.freeze(INTERNAL_WORKS.map(({ id }) => Object.freeze({ id })));
export const WORK_MAP = Object.freeze(
  Object.fromEntries(WORKS.map((work) => [work.id, work])),
);

const INTERNAL_PUBLICATIONS = RAW_PUBLICATIONS.map(normalizePublicationReviewContracts);
export const PUBLICATIONS = Object.freeze(
  INTERNAL_PUBLICATIONS.map(({ id }) => Object.freeze({ id })),
);
export const PUBLICATION_MAP = Object.freeze(
  Object.fromEntries(PUBLICATIONS.map((publication) => [publication.id, publication])),
);

// Compatibility aliases for modules not yet migrated to work terminology.
export const BOOKS = WORKS;
export const BOOK_MAP = WORK_MAP;

function resolveWork(work) {
  if (typeof work === "string") return INTERNAL_WORK_MAP[work];
  const id = work?.id;
  return typeof id === "string" && Object.hasOwn(INTERNAL_WORK_MAP, id)
    ? INTERNAL_WORK_MAP[id]
    : work;
}

export function getWorkById(id, completedWorkIds = []) {
  const work = INTERNAL_WORK_MAP[id];
  if (!work) return undefined;
  const safeWork = { id: work.id };
  for (const field of ["title", "world", "worlds", "workType"]) {
    const value = getWorkMetadataValue(work, field, completedWorkIds);
    if (value !== undefined) safeWork[field] = value;
  }
  for (const field of [
    ...REVIEWED_WORK_FIELDS,
  ]) {
    const value = getWorkMetadataValue(work, field, completedWorkIds);
    if (value !== undefined) safeWork[field] = value;
  }
  safeWork.relationships = getVisibleWorkRelationships(work, completedWorkIds);
  safeWork.prerequisites = getVisibleWorkPrerequisites(work, completedWorkIds).map(({ id: targetId, title }) => ({
    id: targetId,
    title,
  }));
  return safeWork;
}

export function getWorkRelationships(work, type, completedWorkIds = []) {
  const relationships = getVisibleWorkRelationships(work, completedWorkIds);
  return type === undefined
    ? relationships
    : relationships.filter((relationship) => relationship?.type === type);
}

export function getRequiredPrerequisiteIds(work) {
  return requiredPrerequisiteIds(resolveWork(work));
}

export function getStatus(work, completed = []) {
  const record = resolveWork(work);
  if (!record || !Array.isArray(completed)) return "locked";
  if (completed.includes(record.id)) return "completed";
  const completedIds = new Set(completed);
  return requiredPrerequisiteIds(record).every((id) => completedIds.has(id))
    ? "unlocked"
    : "locked";
}

export function getMissingPrereqs(work, completed = []) {
  const completedIds = new Set(Array.isArray(completed) ? completed : []);
  return getVisibleWorkPrerequisites(work, completed)
    .filter((prerequisite) => !completedIds.has(prerequisite.id));
}

export function getProgressSummary(completed = []) {
  let completedCount = 0;
  let unlockedCount = 0;
  let lockedCount = 0;

  for (const work of WORKS) {
    const status = getStatus(work, completed);
    if (status === "completed") completedCount += 1;
    else if (status === "unlocked") unlockedCount += 1;
    else lockedCount += 1;
  }

  return {
    total: WORKS.length,
    completed: completedCount,
    unlocked: unlockedCount,
    locked: lockedCount,
  };
}

// Structural validation reports identifiers and finding types only.
export function validatePrerequisiteGraph(works = INTERNAL_WORKS) {
  const findings = [];
  const byId = new Map(works.map((work) => [work.id, work]));
  const reportedCycles = new Set();
  const visitState = new Map();
  const stack = [];

  for (const work of works) {
    const seen = new Set();
    for (const prerequisiteId of getRequiredPrerequisiteIds(work)) {
      if (!byId.has(prerequisiteId)) {
        findings.push({ type: "missing-reference", bookId: work.id, prerequisiteId });
      }
      if (prerequisiteId === work.id) {
        findings.push({ type: "self-reference", bookId: work.id, prerequisiteId });
      }
      if (seen.has(prerequisiteId)) {
        findings.push({ type: "duplicate-reference", bookId: work.id, prerequisiteId });
      }
      seen.add(prerequisiteId);
    }
  }

  function visit(id) {
    const state = visitState.get(id);
    if (state === "done" || state === "visiting") return;
    visitState.set(id, "visiting");
    stack.push(id);
    const work = byId.get(id);
    for (const prerequisiteId of getRequiredPrerequisiteIds(work)) {
      if (!byId.has(prerequisiteId)) continue;
      if (visitState.get(prerequisiteId) === "visiting") {
        const start = stack.indexOf(prerequisiteId);
        const cycle = [...stack.slice(start), prerequisiteId];
        const canonical = cycle.slice(0, -1).sort().join("|");
        if (!reportedCycles.has(canonical)) {
          reportedCycles.add(canonical);
          findings.push({ type: "cycle", bookId: id, prerequisiteId });
        }
      } else {
        visit(prerequisiteId);
      }
    }
    stack.pop();
    visitState.set(id, "done");
  }

  for (const work of works) visit(work.id);
  return findings;
}


/**
 * Exact fingerprints for the existing #59 grandfathered title and planetary-
 * system values. Entries are aligned to the original catalog order and include
 * the stable ID in the fingerprint input. New, changed, or reordered values
 * fail closed until explicitly reviewed. These are integrity checks, not a
 * confidentiality or security boundary.
 */
const SAFE_BASELINE_FINGERPRINTS = [
  { title: "efc2b4b02d086fa5", legacyWorld: "472cf8e4f659496b" },
  { title: "0f58503006e3fb3c", legacyWorld: "00db0a3846d156db" },
  { title: "9a1b9a7e9f4dccb5", legacyWorld: "d22ec4c4a742c984" },
  { title: "85cfb6a375886dcb", legacyWorld: "75b758bd6f17b3c8" },
  { title: "5b2ca8e57ffd3536", legacyWorld: "4408b99670d7415b" },
  { title: "36dd457df0a6bd2c", legacyWorld: "db359cc0913e2ade" },
  { title: "124b68615672a252", legacyWorld: "198421c14187112a" },
  { title: "9bccfb18b8f79325", legacyWorld: "94e2572e5f3b8aa8" },
  { title: "487f51921870e3d0", legacyWorld: "de0352afc0963aba" },
  { title: "927e4fbc69b0bb9a", legacyWorld: "d6cf3ab98600b23e" },
  { title: "d62f2dee55af6fa8", legacyWorld: "d3e27ee4351068a9" },
  { title: "c9b9cd7119165315", legacyWorld: "afe530197fddfb28" },
  { title: "06adf2a778a266d0", legacyWorld: "cdef5e12afcaef37" },
  { title: "3799a1e222718ab2", legacyWorld: "08c4280321c6f0fa" },
  { title: "2ab43f2253805b0a", legacyWorld: "14f80f24ebf791cd" },
  { title: "b7450f33998fcc26", legacyWorld: "40a725a0fed245c3" },
  { title: "030236aea352d85b", legacyWorld: "0b43f3ab44716cfe" },
  { title: "df89e2756c23b296", legacyWorld: "07741f015ef5c89f" },
  { title: "ed8447f7ce8b2d0d", legacyWorld: "2d6b78fb251e7918" },
  { title: "c02bea81d1cc7515", legacyWorld: "bedfb0fb8c71b913" },
  { title: "11402b04a594d157", legacyWorld: "0bc13f0f3bec42d6" },
  { title: "993f65400b9b7e55", legacyWorld: "575850a477ed9319" },
  { title: "4c4a1ecf07220bd5", legacyWorld: "be6c96d6d294675c" },
  { title: "9996221799b12cc1", legacyWorld: "ba886e5d2b83fecf" },
  { title: "d58cad7f837acf24", legacyWorld: "b0ee56ba7e9dc4eb" },
  { title: "9a04ff8ae873c64f", legacyWorld: "a178233b231060da" },
  { title: "0022460db8098ca3", legacyWorld: "424d27956fa409a1" },
  { title: "feb478c9e0a8fd6a", legacyWorld: "365e967087a13547" },
  { title: "16b84b39740a9259", legacyWorld: "5b939253c8744895" },
  { title: "8bb41b113639139a", legacyWorld: "248baafe9d829d12" },
  { title: "510bba933f23160d", legacyWorld: "cca122d2f1421f3e" },
  { title: "471d32f9b6addb6d" },
  { title: "a72ce268dc062e69", legacyWorld: "214dfd92da94da15" },
  { title: "afd06a3d057e77e2", legacyWorld: "eec9e3eec3319440" },
  { title: "a654d9c9780a68f2", legacyWorld: "ea27a2ba0834124e" },
];

function fingerprint(value) {
  let hash = 0xcbf29ce484222325n;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= BigInt(value.charCodeAt(index));
    hash = BigInt.asUintN(64, hash * 0x100000001b3n);
  }
  return hash.toString(16).padStart(16, "0");
}

const SAFE_PREREQUISITE_EDGE_FINGERPRINTS = [
  [],
  [],
  ["68b08e47ce438eb2", "aac87d78737ca55e"],
  [],
  ["e06060b7e039a458"],
  ["8ab69b3582548ffc"],
  ["ae97a84333077c21"],
  ["0712c4c25f799b31"],
  ["97150ee0e9cf0cb1"],
  [],
  [],
  [],
  ["24b479b86c86fb20"],
  ["54c213aa8efe651d"],
  [],
  [],
  [],
  ["b32cd423b3621d52"],
  ["2921ff0ac673eb1d"],
  ["db535b72add37486"],
  ["a6443775844af6ef", "8eded5aa11178688", "39073253b80772fc"],
  ["254d629d14d1a3f6"],
  ["92cafe105536927f", "a29c3583904b9284", "392d9ad9de1fea67", "28fbf792d378bc90", "38895b65a264f429"],
  ["5e71e86907b365b6"],
  ["2f9fd9d75f33c5fa"],
  ["47e31dd6d5d7b088"],
  ["4f634d1612104775"],
  ["d6a183a8a327bf47", "4af17a45221d13c6"],
  ["16f7c5800901012b", "df359832e0e54326", "eaeaff5a168e806f", "16a3265017887ca1"],
  ["f279b3c0a964c4ce", "05d40c82ca5e6409", "58b8fb770b3061cc", "ce609cd36c840406", "556a9f0dd1a83a03", "b223c0f8f2cf8200"],
  ["57568311e38a1d2e", "91f98c437ded779c", "f691c53e8a534611", "c303d63c14260b78"],
  ["b191e3a9b21f7468", "e5ddae5a6d118ddd", "e5e62443d40d816e"],
  ["225b03d9f24b3bb3", "75c96109af9bca1f", "781d4b44f6ec626e", "b55e2cd07ab98f06"],
  [],
  ["3ae53a4bd7d1bac1", "23e1d0b588249367", "592d23ad05c56ec1", "2ca67f1ce0187ac9"],
];

const SAFE_AS_IS_FIELDS = new Set(["title", "world", "worlds", "workType"]);

export function getWorkMetadataValue(work, field, completedWorkIds = []) {
  const record = resolveWork(work);
  if (!record || typeof field !== "string") return undefined;
  const candidate = record[field];
  if (SAFE_AS_IS_FIELDS.has(field)) {
    const sourceField = field === "world" ? "legacyWorld" : field;
    const workIndex = INTERNAL_WORKS.indexOf(record);
    const expected = SAFE_BASELINE_FINGERPRINTS[workIndex]?.[sourceField];
    const actual = fingerprint(
      `${record.id}\u0000${sourceField}\u0000${JSON.stringify(record[sourceField])}`,
    );
    if (!expected || actual !== expected) return undefined;
    if (typeof candidate === "string" && candidate.trim()) return candidate;
    if (field === "worlds" && Array.isArray(candidate)
      && candidate.length > 0
      && candidate.every((value) => typeof value === "string" && value.trim())) return candidate;
    return undefined;
  }
  if (!REVIEWED_WORK_FIELDS.has(field)) return undefined;
  if (field === "measurements") {
    if (!candidate || typeof candidate !== "object" || Array.isArray(candidate)) return undefined;
    const visibleEntries = (entries) => Array.isArray(entries)
      ? entries.flatMap((entry) => {
        if (!isClaimEligible(entry)) return [];
        const visible = getVisibleMetadataValue(
          {
            value: entry.value,
            visibility: entry.review.spoilerReview.visibilityRequirement,
          },
          {
            completedWorkIds,
            requiredPrerequisiteIds: requiredPrerequisiteIds(record),
            knownWorkIds: Object.keys(WORK_MAP),
          },
        );
        return visible === undefined ? [] : [visible];
      })
      : [];
    const pages = visibleEntries(candidate.pages);
    const audio = visibleEntries(candidate.audio);
    return pages.length || audio.length ? { pages, audio } : undefined;
  }
  if (!candidate || typeof candidate !== "object" || !Object.hasOwn(candidate, "value")) {
    return undefined;
  }
  if (!isClaimEligible(candidate)) return undefined;
  const visibility = candidate.review.spoilerReview.visibilityRequirement;
  if (field === "keyCharacters" && INTERNAL_WORK_MAP[record.id] === record
    && !includesOwningWorkCompletion(visibility, record.id)) {
    return undefined;
  }
  const context = {
    completedWorkIds,
    requiredPrerequisiteIds: requiredPrerequisiteIds(record),
    knownWorkIds: Object.keys(WORK_MAP),
  };
  const visibleValue = getVisibleMetadataValue(
    { value: candidate.value, visibility },
    context,
  );
  if (visibleValue === undefined) return undefined;

  if (field === "keyCharacters") {
    if (!Array.isArray(visibleValue)) return undefined;
    // The outer list approval is necessary but never sufficient for an entry.
    // Each entry must carry its own current factual/spoiler approval and pass
    // its own visibility requirement; the two thresholds are combined (AND).
    return visibleValue.flatMap((entry) => {
      if (!isClaimEligible(entry) || typeof entry.value !== "string"
        || !entry.value.trim()) return [];
      const entryVisibility = entry.review.spoilerReview.visibilityRequirement;
      return getVisibleMetadataValue(
        { value: entry.value, visibility: entryVisibility },
        context,
      ) === undefined ? [] : [entry.value];
    });
  }

  return visibleValue;
}

/**
 * Relationship disclosures require an independently approved review on each
 * edge. The separate prerequisite-title display exception is handled by
 * getVisibleWorkPrerequisites and does not approve edge semantics.
 */
/**
 * Collection titles are a separate #59 safe-as-is exception. Membership and
 * every other collection claim remain review-controlled.
 */
export function getCollectionMetadataValue(collection, field, completedWorkIds = []) {
  if (!collection || field !== "title" || !isClaimEligible(collection.title)) return undefined;
  const visibility = collection.title.review.spoilerReview.visibilityRequirement;
  return getVisibleMetadataValue(
    { value: collection.title.value, visibility },
    { completedWorkIds, knownWorkIds: Object.keys(WORK_MAP) },
  );
}

function publicationClaimValue(claim, completedWorkIds = [], owningWorkId = null) {
  if (!isClaimEligible(claim)) return undefined;
  const work = owningWorkId ? INTERNAL_WORK_MAP[owningWorkId] : null;
  return getVisibleMetadataValue(
    { value: claim.value, visibility: claim.review.spoilerReview.visibilityRequirement },
    {
      completedWorkIds,
      requiredPrerequisiteIds: work ? requiredPrerequisiteIds(work) : [],
      knownWorkIds: Object.keys(WORK_MAP),
    },
  );
}

const PUBLICATION_MEASUREMENT_TYPES = new Set([
  "print_pages",
  "standard_audiobook_runtime",
  "dramatized_audio_runtime",
]);

function isValidPublicationMeasurement(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)
    || !PUBLICATION_MEASUREMENT_TYPES.has(value.type)
    || !Number.isFinite(value.value) || value.value <= 0) return false;
  const isPrint = value.type === "print_pages";
  if (isPrint && (!Number.isInteger(value.value) || value.unit !== "pages")) return false;
  if (!isPrint && value.unit !== "hours") return false;
  const validBasis = isPrint ? ["edition", "section"] : ["recording", "section"];
  return validBasis.includes(value.basis)
    && (value.basis !== "section" || (typeof value.basisLabel === "string" && value.basisLabel.trim()));
}

function publicationContainsWork(publication, workId, completedWorkIds = []) {
  if (!Array.isArray(publication?.workIds)) return false;
  return publication.workIds.some((edge) => edge?.value === workId
    && publicationClaimValue(edge, completedWorkIds, workId) !== undefined);
}

/** Approved collection titles containing a work; packaging never creates a work identity. */
export function getVisiblePublicationInclusions(work, completedWorkIds = [], publications = INTERNAL_PUBLICATIONS) {
  const record = resolveWork(work);
  if (!record || !Array.isArray(publications)) return [];
  return publications.flatMap((publication) => {
    if (!publicationContainsWork(publication, record.id, completedWorkIds)) return [];
    if (publicationClaimValue(publication.kind, completedWorkIds) !== "collection") return [];
    const title = publicationClaimValue(publication.title, completedWorkIds);
    return typeof title === "string" && title.trim() ? [title] : [];
  });
}

/** Return a collection title and its full contents only when every membership edge is independently visible. */
export function getVisiblePublicationContentsForWork(work, completedWorkIds = [], publications = INTERNAL_PUBLICATIONS) {
  const record = resolveWork(work);
  if (!record || !Array.isArray(publications)) return [];
  return publications.flatMap((publication) => {
    if (!publicationContainsWork(publication, record.id, completedWorkIds)
      || publicationClaimValue(publication.kind, completedWorkIds) !== "collection") return [];
    const title = publicationClaimValue(publication.title, completedWorkIds);
    if (typeof title !== "string" || !title.trim() || !Array.isArray(publication.workIds)) return [];
    const contents = publication.workIds.map((edge) => {
      if (!edge || typeof edge.value !== "string"
        || publicationClaimValue(edge, completedWorkIds, edge.value) === undefined) return null;
      const containedWork = INTERNAL_WORK_MAP[edge.value];
      const containedTitle = containedWork
        ? getWorkMetadataValue(containedWork, "title", completedWorkIds)
        : undefined;
      return typeof containedTitle === "string" && containedTitle.trim() ? containedTitle : null;
    });
    return [{
      title,
      contents: contents.every((item) => item !== null) ? contents : null,
    }];
  });
}

/** Formats require approved publication identity, containment, and format claims. */
export function getRecordedPublicationFormats(workOrId, completedWorkIds = [], publications = INTERNAL_PUBLICATIONS) {
  const record = resolveWork(workOrId);
  if (!record || !Array.isArray(publications)) return [];
  return [...new Set(publications.flatMap((publication) => {
    if (!publicationContainsWork(publication, record.id, completedWorkIds)) return [];
    const title = publicationClaimValue(publication.title, completedWorkIds);
    if (typeof title !== "string" || !title.trim()) return [];
    const formats = publicationClaimValue(publication.formats, completedWorkIds);
    return Array.isArray(formats)
      ? formats.filter((format) => typeof format === "string" && format.trim())
      : [];
  }))];
}

/** Measurements are scoped to a publication and the specific contained work. */
export function getRecordedAccessMedia(workOrId, completedWorkIds = [], publications = INTERNAL_PUBLICATIONS) {
  const record = resolveWork(workOrId);
  if (!record || !Array.isArray(publications)) return [];
  return [...new Set(publications.flatMap((publication) => {
    if (!publicationContainsWork(publication, record.id, completedWorkIds)) return [];
    const title = publicationClaimValue(publication.title, completedWorkIds);
    if (typeof title !== "string" || !title.trim()) return [];
    const media = publicationClaimValue(publication.accessMedia, completedWorkIds);
    return Array.isArray(media)
      ? media.filter((item) => item === "physical" || item === "digital")
      : [];
  }))];
}

export function getPublicationMeasurements(publicationId, workId, completedWorkIds = [], publications = INTERNAL_PUBLICATIONS) {
  const publication = Array.isArray(publications)
    ? publications.find((item) => item.id === publicationId)
    : undefined;
  if (!publication || !publicationContainsWork(publication, workId, completedWorkIds)) return [];
  const title = publicationClaimValue(publication.title, completedWorkIds);
  if (typeof title !== "string" || !title.trim() || !Array.isArray(publication.measurements)) return [];
  return publication.measurements.flatMap((claim) => {
    if (claim?.value?.workId !== workId) return [];
    const value = publicationClaimValue(claim, completedWorkIds, workId);
    return isValidPublicationMeasurement(value) ? [value] : [];
  });
}

/** Visible measurements paired with the publication title establishing their basis. */
export function getVisiblePublicationMeasurements(workOrId, completedWorkIds = [], publications = INTERNAL_PUBLICATIONS) {
  const record = resolveWork(workOrId);
  if (!record || !Array.isArray(publications)) return [];
  return publications.flatMap((publication) => {
    if (!publicationContainsWork(publication, record.id, completedWorkIds)) return [];
    const title = publicationClaimValue(publication.title, completedWorkIds);
    if (typeof title !== "string" || !title.trim() || !Array.isArray(publication.measurements)) return [];
    return publication.measurements.flatMap((claim) => {
      if (claim?.value?.workId !== record.id) return [];
      const value = publicationClaimValue(claim, completedWorkIds, record.id);
      return isValidPublicationMeasurement(value) ? [{ ...value, publicationTitle: title }] : [];
    });
  });
}


export function getVisibleWorkRelationships(work, completedWorkIds = []) {
  const record = resolveWork(work);
  if (!record || !Array.isArray(record.relationships)) return [];
  return record.relationships.filter((relationship) => {
    if (!relationship || typeof relationship !== "object"
      || !RELATIONSHIP_TYPES.has(relationship.type)
      || typeof relationship.targetId !== "string"
      || !Object.hasOwn(WORK_MAP, relationship.targetId)) return false;
    const claim = {
      value: { targetId: relationship.targetId, type: relationship.type },
      context: relationship.context,
      review: relationship.review,
    };
    if (!isClaimEligible(claim)) return false;
    return isMetadataVisible(
      {
        value: true,
        visibility: relationship.review.spoilerReview.visibilityRequirement,
      },
      {
        completedWorkIds,
        requiredPrerequisiteIds: getRequiredPrerequisiteIds(work),
        knownWorkIds: Object.keys(WORK_MAP),
      },
    );
  }).map(({ targetId, type }) => ({ targetId, type }));
}

function isPrerequisiteDisplayAuthorized(work, edge, edgeIndex, completedWorkIds) {
  const workIndex = INTERNAL_WORKS.indexOf(work);
  const expected = SAFE_PREREQUISITE_EDGE_FINGERPRINTS[workIndex]?.[edgeIndex];
  const edgeValue = { targetId: edge.targetId, type: edge.type };
  const actual = fingerprint(
    `${work.id}\u0000relationship\u0000${JSON.stringify(edgeValue)}`,
  );
  if (expected && actual === expected) return true;

  const claim = { value: edgeValue, context: edge.context, review: edge.review };
  if (!isClaimEligible(claim)) return false;
  return isMetadataVisible(
    { value: true, visibility: edge.review.spoilerReview.visibilityRequirement },
    {
      completedWorkIds,
      requiredPrerequisiteIds: requiredPrerequisiteIds(work),
      knownWorkIds: Object.keys(WORK_MAP),
    },
  );
}

export function getVisibleWorkPrerequisites(work, completedWorkIds = []) {
  // The narrow #59 exception is fingerprinted to the exact existing edge
  // values. New or changed edges need their own current review approval.
  const record = resolveWork(work);
  if (!record || !Array.isArray(record.relationships)) return [];
  const prerequisiteEdges = record.relationships
    .filter((edge) => edge?.type === "required_prerequisite");
  return prerequisiteEdges
    .filter((edge, index) => isPrerequisiteDisplayAuthorized(
      record, edge, index, completedWorkIds,
    ))
    .map((edge) => WORK_MAP[edge.targetId])
    .filter(Boolean)
    .map((target) => ({
      id: target.id,
      title: getWorkMetadataValue(target, "title"),
    }))
    .filter((target) => typeof target.title === "string");
}

// Low-level visibility decisions remain private; consumers use this module's accessors.

