import { describe, expect, it } from "vitest";
import { getAchievementOverview } from "../src/lib/achievements.js";
import { getExtrasProgressSummary, getProgressSummary } from "../src/lib/catalog.js";
import { getShareProgressData } from "../src/lib/shareProgress.js";

const work = (id, title, series) => ({ id, title, series });

describe("share progress data preparation", () => {
  it("omits Extras progress unless explicitly requested", () => {
    expect(getShareProgressData({ completedWorkIds: ["scadrial-essay"] }).extrasProgress).toBeNull();
    expect(getShareProgressData({ completedWorkIds: ["scadrial-essay"], includeExtras: true }).extrasProgress.completed).toBe(1);
  });

  it("groups a fully completed series as one Complete milestone", () => {
    const works = [
      work("a", "Work A", "Series Alpha #1"),
      work("b", "Work B", "Series Alpha #2"),
    ];

    const result = getShareProgressData({
      works,
      completedWorkIds: ["a", "b"],
    });

    expect(result.journey).toEqual([{
      type: "series",
      label: "Series Alpha",
      completedCount: 2,
      totalCount: 2,
      status: "Complete",
    }]);
  });

  it("shows partial series completion against safely displayable tracked works", () => {
    const works = [
      work("a", "Work A", "Series Alpha #1"),
      work("b", "Work B", "Series Alpha #2"),
      work("c", "Work C", "Series Alpha"),
      { id: "hidden", series: "Series Alpha" },
    ];

    const result = getShareProgressData({
      works,
      completedWorkIds: ["a"],
    });

    expect(result.journey).toEqual([{
      type: "series",
      label: "Series Alpha",
      completedCount: 1,
      totalCount: 3,
      status: "In progress",
    }]);
  });

  it("keeps standalone and single-member series works as individual milestones", () => {
    const works = [
      work("standalone", "Standalone Work", "Standalone"),
      work("one-off", "One-off Work", "Series Only One #1"),
    ];

    const result = getShareProgressData({
      works,
      completedWorkIds: ["standalone", "one-off"],
    });

    expect(result.journey).toEqual([
      { type: "work", title: "Standalone Work", status: "Complete" },
      { type: "work", title: "One-off Work", status: "Complete" },
    ]);
  });

  it("keeps distinct eras and sub-series separate while grouping numbered works", () => {
    const works = [
      work("era-one-a", "Era One A", "Mistborn Era 1 #1"),
      work("era-one-b", "Era One B", "Mistborn Era 1 #2"),
      work("era-two-a", "Era Two A", "Mistborn Era 2 #1"),
      work("era-two-b", "Era Two B", "Mistborn Era 2 #2"),
    ];

    const result = getShareProgressData({
      works,
      completedWorkIds: ["era-one-a", "era-two-a"],
    });

    expect(result.journey).toEqual([
      {
        type: "series",
        label: "Mistborn Era 1",
        completedCount: 1,
        totalCount: 2,
        status: "In progress",
      },
      {
        type: "series",
        label: "Mistborn Era 2",
        completedCount: 1,
        totalCount: 2,
        status: "In progress",
      },
    ]);
  });

  it("keeps system essays out of the main shared reading journey", () => {
    const result = getShareProgressData({
      completedWorkIds: ["scadrial-essay", "taldain-essay"],
      includeExtras: true,
    });

    expect(result.journey).toEqual([]);
    expect(result.progress.total).toBe(25);
    expect(result.progress.completed).toBe(0);
    expect(result.extrasProgress).toEqual({ completed: 2, total: 10, percentage: 20 });
  });

  it("omits Extras from both shared journey entries and currently-reading labels", () => {
    const result = getShareProgressData({
      completedWorkIds: ["scadrial-essay"],
      readingWorkIds: ["eleventh-metal"],
      includeExtras: true,
    });
    expect(result.journey).toEqual([]);
    expect(result.currentlyReading).toEqual([]);
    expect(result.progress.completed).toBe(0);
    expect(result.extrasProgress).toEqual({ completed: 1, total: 10, percentage: 10 });
  });

  it("groups the catalog's numbered works under their distinct era labels", () => {
    const result = getShareProgressData({
      completedWorkIds: ["final-empire", "well-of-ascension", "hero-of-ages"],
    });

    expect(result.journey).toContainEqual({
      type: "series",
      label: "Mistborn Era 1",
      completedCount: 3,
      totalCount: 4,
      status: "In progress",
    });
    expect(result.journey.some(({ label }) => label === "Mistborn Era 2")).toBe(false);
  });

  it("places a grouped milestone at its latest completed member in personal history", () => {
    const works = [
      work("series-a", "Series A", "Series Alpha #1"),
      work("solo", "Standalone Work", "Standalone"),
      work("series-b", "Series B", "Series Alpha #2"),
    ];

    const result = getShareProgressData({
      works,
      completedWorkIds: ["series-a", "solo", "series-b"],
    });

    expect(result.journey.map(({ title, label }) => title ?? label)).toEqual([
      "Standalone Work",
      "Series Alpha",
    ]);
  });

  it("does not emit a series milestone when none of its works are completed", () => {
    const works = [
      work("a", "Work A", "Series Alpha #1"),
      work("b", "Work B", "Series Alpha #2"),
    ];

    const result = getShareProgressData({ works, completedWorkIds: [] });

    expect(result.journey).toEqual([]);
  });

  it("omits works whose safe title metadata is missing", () => {
    const works = [
      work("visible-a", "Visible A", "Series Alpha #1"),
      { id: "missing-title", series: "Series Alpha #2" },
      work("visible-b", "Visible B", "Series Alpha #3"),
    ];

    const result = getShareProgressData({
      works,
      completedWorkIds: ["visible-a", "missing-title"],
    });

    expect(result.journey).toEqual([{
      type: "series",
      label: "Series Alpha",
      completedCount: 1,
      totalCount: 2,
      status: "In progress",
    }]);
  });

  it("includes only safe, non-completed current reads when requested", () => {
    const works = [
      work("done", "Completed Work", "Standalone"),
      work("reading", "Current Work", "Standalone"),
    ];

    const included = getShareProgressData({
      works,
      completedWorkIds: ["done"],
      readingWorkIds: ["reading", "unknown", "done"],
    });
    const omitted = getShareProgressData({
      works,
      completedWorkIds: ["done"],
      readingWorkIds: ["reading"],
      includeCurrentlyReading: false,
    });

    expect(included.currentlyReading).toEqual([{ title: "Current Work" }]);
    expect(omitted.currentlyReading).toEqual([]);
  });

  it("reuses authoritative progress and achievement calculations without exposing achievement details", () => {
    const completedWorkIds = ["final-empire", "well-of-ascension"];
    const result = getShareProgressData({ completedWorkIds, includeExtras: true });
    const progress = getProgressSummary(completedWorkIds);
    const achievements = getAchievementOverview(completedWorkIds);

    expect(result.progress).toEqual({
      completed: progress.completed,
      total: progress.total,
      percentage: Math.round((progress.completed / progress.total) * 100),
    });
    const extrasProgress = getExtrasProgressSummary(completedWorkIds);
    expect(result.extrasProgress).toEqual({
      completed: extrasProgress.completed,
      total: extrasProgress.total,
      percentage: Math.round((extrasProgress.completed / extrasProgress.total) * 100),
    });
    expect(result.unlockedAchievementCount).toBe(achievements.unlockedCount);
    expect(Object.keys(result)).toEqual([
      "progress",
      "journey",
      "extrasProgress",
      "unlockedAchievementCount",
      "currentlyReading",
    ]);
    expect(result).not.toHaveProperty("achievements");
    expect(result).not.toHaveProperty("lockedAchievements");
  });
});
