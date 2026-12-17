import {
  WORKS,
  getProgressSummary,
  getWorkMetadataValue,
} from "./catalog.js";
import { getAchievementOverview } from "./achievements.js";

const isDisplayableText = (value) => typeof value === "string" && value.trim().length > 0;
const uniqueStrings = (values) => [...new Set(
  Array.isArray(values) ? values.filter((value) => typeof value === "string") : [],
)];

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
  works = WORKS,
} = {}) {
  const completedIds = uniqueStrings(completedWorkIds);
  const completedSet = new Set(completedIds);
  const completedPosition = new Map(completedIds.map((id, index) => [id, index]));

  const displayableWorks = works.flatMap((work) => {
    if (!work || typeof work.id !== "string" || !work.id) return [];
    const title = getWorkMetadataValue(work, "title", completedIds);
    if (!isDisplayableText(title)) return [];

    const series = getWorkMetadataValue(work, "series", completedIds);
    return [{
      id: work.id,
      title: title.trim(),
      series: isDisplayableText(series) ? series.trim() : null,
    }];
  });
  const displayableById = new Map(displayableWorks.map((work) => [work.id, work]));

  // A label becomes a milestone only when at least two safely displayable
  // catalog works share it. "Standalone" is an explicit non-group label.
  const worksBySeries = new Map();
  for (const work of displayableWorks) {
    if (!work.series || work.series.toLowerCase() === "standalone") continue;
    if (!worksBySeries.has(work.series)) worksBySeries.set(work.series, []);
    worksBySeries.get(work.series).push(work);
  }
  const groupedSeries = new Map(
    [...worksBySeries.entries()]
      .filter(([, members]) => members.length >= 2)
      .map(([label, members]) => [label, members]),
  );

  const lastCompletedPositionBySeries = new Map();
  for (const id of completedIds) {
    const work = displayableById.get(id);
    if (work && groupedSeries.has(work.series)) {
      lastCompletedPositionBySeries.set(work.series, completedPosition.get(id));
    }
  }

  const journey = [];
  for (const id of completedIds) {
    const work = displayableById.get(id);
    if (!work) continue;

    const members = work.series ? groupedSeries.get(work.series) : null;
    if (!members) {
      journey.push({ type: "work", title: work.title, status: "Complete" });
      continue;
    }

    // Emit the group at the position of its most recently completed member.
    if (lastCompletedPositionBySeries.get(work.series) !== completedPosition.get(id)) continue;

    const completedCount = members.reduce(
      (count, member) => count + Number(completedSet.has(member.id)),
      0,
    );
    const totalCount = members.length;
    journey.push({
      type: "series",
      label: work.series,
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
    unlockedAchievementCount: achievements.unlockedCount,
    currentlyReading,
  };
}
