import { WORKS, getStatus, getWorkMetadataValue, isMainProgressWork } from "./catalog.js";

const MEANINGFUL_LENGTH_RATIO = 1.5;
const LENGTH_KINDS = ["pages", "audio"];

function getSeriesGroup(work, completedWorkIds) {
  const series = getWorkMetadataValue(work, "series", completedWorkIds);
  if (typeof series !== "string" || series.trim() === "" || series === "Standalone") {
    return null;
  }
  // Catalog labels include installment numbers; remove only a trailing
  // installment marker so works in the same named series can be grouped.
  return series.trim().replace(/\s+#\d+(?:\.\d+)?$/, "");
}

function getWorld(work, completedWorkIds) {
  const world = getWorkMetadataValue(work, "world", completedWorkIds);
  return typeof world === "string" && world.trim() !== "" ? world : null;
}

function getMeasurement(work, kind, completedWorkIds) {
  const measurements = getWorkMetadataValue(work, "measurements", completedWorkIds);
  const entries = measurements?.[kind];
  if (!Array.isArray(entries)) return null;

  const entry = entries.find((measurement) => (
    measurement?.verificationStatus === "verified"
    && Number.isFinite(measurement.value ?? measurement.hours)
    && (kind !== "audio"
      || ["standard_audiobook", "dramatized_adaptation"].includes(measurement.type))
  ));
  if (!entry) return null;

  const value = kind === "audio" ? entry.hours : entry.value;
  return Number.isFinite(value) && value > 0 ? value : null;
}

function getLengthContrast(anchor, candidate, completedWorkIds) {
  for (const kind of LENGTH_KINDS) {
    const anchorLength = getMeasurement(anchor, kind, completedWorkIds);
    const candidateLength = getMeasurement(candidate, kind, completedWorkIds);
    if (anchorLength === null || candidateLength === null) continue;
    return Math.max(anchorLength, candidateLength) / Math.min(anchorLength, candidateLength);
  }
  return null;
}

function compareCatalogOrder(a, b) {
  const aOrder = Number.isFinite(a.browseOrder) ? a.browseOrder : Number.POSITIVE_INFINITY;
  const bOrder = Number.isFinite(b.browseOrder) ? b.browseOrder : Number.POSITIVE_INFINITY;
  return aOrder - bOrder || String(a.title ?? a.id).localeCompare(String(b.title ?? b.id));
}

/**
 * Select spoiler-safe reading suggestions without changing progress or shelf state.
 * The completed array's final ID is treated as the most recently completed work;
 * candidate readiness continues to come exclusively from required prerequisites.
 */
export function getReadingRecommendations(completedWorkIds = [], {
  works = WORKS,
  readingIds = [],
  upNextIds = [],
} = {}) {
  if (!Array.isArray(completedWorkIds) || completedWorkIds.length === 0 || !Array.isArray(works)) {
    return { continueJourney: null, changeOfPace: null };
  }

  const mainCompletedIds = completedWorkIds.filter((id) => works.some((work) => work.id === id && isMainProgressWork(work)));
  if (mainCompletedIds.length === 0) return { continueJourney: null, changeOfPace: null };

  const completedIds = new Set(completedWorkIds);
  const lastCompletedId = mainCompletedIds[mainCompletedIds.length - 1];
  const anchor = works.find((work) => work.id === lastCompletedId);
  if (!anchor) return { continueJourney: null, changeOfPace: null };

  const reservedIds = new Set([
    ...completedIds,
    ...(Array.isArray(readingIds) ? readingIds : []),
    ...(Array.isArray(upNextIds) ? upNextIds : []),
  ]);
  const eligible = works
    .filter((work) => work?.id && isMainProgressWork(work) && !reservedIds.has(work.id))
    .filter((work) => getStatus(work, completedWorkIds) === "unlocked")
    .sort(compareCatalogOrder);

  const anchorSeries = getSeriesGroup(anchor, completedWorkIds);
  const anchorWorld = getWorld(anchor, completedWorkIds);

  const sameSeries = anchorSeries
    ? eligible.find((work) => getSeriesGroup(work, completedWorkIds) === anchorSeries)
    : undefined;
  const sameWorld = anchorWorld
    ? eligible.find((work) => getWorld(work, completedWorkIds) === anchorWorld)
    : undefined;
  const continueWork = sameSeries ?? sameWorld;

  const remaining = eligible.filter((work) => work.id !== continueWork?.id);
  const differentWorld = anchorWorld
    ? remaining.filter((work) => {
      const world = getWorld(work, completedWorkIds);
      return world !== null && world !== anchorWorld;
    })
    : [];

  // Essays are a fallback for this recommendation path, not a default
  // change of pace when other eligible different-world works are available.
  const nonEssayDifferentWorld = differentWorld.filter((work) => (
    getWorkMetadataValue(work, "workType", completedWorkIds) !== "Essay"
  ));
  const changeCandidates = nonEssayDifferentWorld.length > 0
    ? nonEssayDifferentWorld
    : differentWorld;

  const contrasts = changeCandidates
    .map((work) => ({
      work,
      ratio: getLengthContrast(anchor, work, completedWorkIds),
    }))
    .filter((item) => item.ratio !== null && item.ratio >= MEANINGFUL_LENGTH_RATIO)
    .sort((a, b) => b.ratio - a.ratio || compareCatalogOrder(a.work, b.work));

  const changeWork = contrasts[0]?.work ?? changeCandidates[0];

  return {
    continueJourney: continueWork
      ? { workId: continueWork.id, basis: sameSeries ? "same-series" : "same-world" }
      : null,
    changeOfPace: changeWork
      ? {
        workId: changeWork.id,
        basis: "different-world",
        meaningfullyDifferentLength: contrasts.some((item) => item.work.id === changeWork.id),
      }
      : null,
  };
}
