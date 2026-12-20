import {
  WORKS,
  getExtrasProgressSummary,
  getProgressSummary,
  getWorkMetadataValue,
  isMainProgressWork,
} from "./catalog.js";
import { getAchievementOverview } from "./achievements.js";

const isDisplayableText = (value) => typeof value === "string" && value.trim().length > 0;
const uniqueStrings = (values) => [...new Set(
  Array.isArray(values) ? values.filter((value) => typeof value === "string") : [],
)];

// A trailing #number identifies an individual work within a series; the
// preceding label retains meaningful distinctions such as "Era 1" or "Era 2".
function getSeriesGroupLabel(series) {
  return series.replace(/\s+#\d+(?:\.\d+)?$/, "").trim();
}

/**
 * Prepare a spoiler-safe, presentation-only snapshot for the share-progress
 * feature. All catalog labels pass through the shared metadata visibility
 * boundary; unknown works and unavailable labels are omitted.
 *
 * The completion array is intentionally consumed in its existing order: it is
 * the reader's editable personal timeline, not publication or canon order.
 */
export function getShareProgressData({
  completedWorkIds = [],
  readingWorkIds = [],
  includeCurrentlyReading = true,
  includeExtras = false,
  works = WORKS,
} = {}) {
  const completedIds = uniqueStrings(completedWorkIds);
  const completedSet = new Set(completedIds);
  const completedPosition = new Map(completedIds.map((id, index) => [id, index]));

  const displayableWorks = (Array.isArray(works) ? works : []).flatMap((work) => {
    if (!work || typeof work.id !== "string" || !work.id || !isMainProgressWork(work)) return [];
    const title = getWorkMetadataValue(work, "title", completedIds);
    if (!isDisplayableText(title)) return [];

    const series = getWorkMetadataValue(work, "series", completedIds);
    const safeSeries = isDisplayableText(series) ? series.trim() : null;
    const seriesGroupLabel = safeSeries && safeSeries.toLowerCase() !== "standalone"
      ? getSeriesGroupLabel(safeSeries)
      : null;

    return [{
      id: work.id,
      title: title.trim(),
      series: safeSeries,
      seriesGroupLabel: isDisplayableText(seriesGroupLabel) ? seriesGroupLabel : null,
    }];
  });
  const displayableById = new Map(displayableWorks.map((work) => [work.id, work]));

  // Group by the catalog's series label after removing only its trailing
  // per-work number. "Standalone" and ungrouped labels remain individual.
  const worksBySeries = new Map();
  for (const work of displayableWorks) {
    if (!work.seriesGroupLabel) continue;
    if (!worksBySeries.has(work.seriesGroupLabel)) worksBySeries.set(work.seriesGroupLabel, []);
    worksBySeries.get(work.seriesGroupLabel).push(work);
  }
  const groupedSeries = new Map(
    [...worksBySeries.entries()]
      .filter(([, members]) => members.length >= 2),
  );

  const lastCompletedPositionBySeries = new Map();
  for (const id of completedIds) {
    const work = displayableById.get(id);
    if (work && groupedSeries.has(work.seriesGroupLabel)) {
      lastCompletedPositionBySeries.set(work.seriesGroupLabel, completedPosition.get(id));
    }
  }

  const journey = [];
  for (const id of completedIds) {
    const work = displayableById.get(id);
    if (!work) continue;

    const members = work.seriesGroupLabel
      ? groupedSeries.get(work.seriesGroupLabel)
      : null;
    if (!members) {
      journey.push({ type: "work", title: work.title, status: "Complete" });
      continue;
    }

    // Emit the group at the position of its most recently completed member.
    if (lastCompletedPositionBySeries.get(work.seriesGroupLabel) !== completedPosition.get(id)) continue;

    const completedCount = members.reduce(
      (count, member) => count + Number(completedSet.has(member.id)),
      0,
    );
    const totalCount = members.length;
    journey.push({
      type: "series",
      label: work.seriesGroupLabel,
      completedCount,
      totalCount,
      status: completedCount === totalCount ? "Complete" : "In progress",
    });
  }

  const currentlyReading = includeCurrentlyReading
    ? uniqueStrings(readingWorkIds)
      .filter((id) => !completedSet.has(id))
      .flatMap((id) => {
        const work = displayableById.get(id);
        return work ? [{ title: work.title }] : [];
      })
    : [];

  // Reuse the application's authoritative calculations. Only the unlocked
  // count crosses this boundary; locked achievement identities/copy do not.
  const progress = getProgressSummary(completedIds);
  const extrasProgress = getExtrasProgressSummary(completedIds);
  const achievements = getAchievementOverview(completedIds);

  return {
    progress: {
      completed: progress.completed,
      total: progress.total,
      percentage: progress.total > 0
        ? Math.round((progress.completed / progress.total) * 100)
        : 0,
    },
    journey,
    extrasProgress: includeExtras ? {
      completed: extrasProgress.completed,
      total: extrasProgress.total,
      percentage: extrasProgress.total > 0
        ? Math.round((extrasProgress.completed / extrasProgress.total) * 100)
        : 0,
    } : null,
    unlockedAchievementCount: achievements.unlockedCount,
    currentlyReading,
  };
}
