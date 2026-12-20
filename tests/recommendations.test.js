import { describe, expect, it } from "vitest";
import { getReadingRecommendations } from "../src/lib/recommendations.js";

const work = (id, {
  series,
  world = "World A",
  browseOrder = 0,
  pages,
  audioHours,
  workType = "Novel",
  progressCategory = ["Essay", "Short Story"].includes(workType) ? "extra" : "main",
  relationships = [],
} = {}) => ({
  id,
  title: id,
  series,
  workType,
  progressCategory,
  world,
  browseOrder,
  relationships,
  measurements: {
    ...(pages === undefined ? {} : {
      pages: [{ value: pages, verificationStatus: "verified", basis: "edition" }],
    }),
    ...(audioHours === undefined ? {} : {
      audio: [{
        hours: audioHours,
        type: "standard_audiobook",
        verificationStatus: "verified",
        basis: "complete_recording",
      }],
    }),
  },
});

describe("reading recommendations", () => {
  it("prefers an eligible work in the recently completed work's series", () => {
    const works = [
      work("anchor", { series: "Sample Series #1", pages: 400 }),
      work("same-world", { series: "Other Series #1", browseOrder: 1 }),
      work("same-series", { series: "Sample Series #2", world: "World B", browseOrder: 2 }),
      work("different-world", { series: "Standalone", world: "World C", browseOrder: 3 }),
    ];

    expect(getReadingRecommendations(["anchor"], { works })).toEqual({
      continueJourney: { workId: "same-series", basis: "same-series" },
      changeOfPace: {
        workId: "different-world",
        basis: "different-world",
        meaningfullyDifferentLength: false,
      },
    });
  });

  it("uses the latest completed main work as its anchor when an Extra was completed afterward", () => {
    const works = [
      work("anchor", { series: "Sample Series #1" }),
      work("extra", { series: "Sample Series", workType: "Essay" }),
      work("next", { series: "Sample Series #2" }),
    ];
    expect(getReadingRecommendations(["anchor", "extra"], { works }).continueJourney).toEqual({
      workId: "next",
      basis: "same-series",
    });
  });

  it("falls back to an eligible work in the same world when no same-series work exists", () => {
    const works = [
      work("anchor", { series: "Sample Series #1" }),
      work("same-world", { series: "Another Series", browseOrder: 2 }),
      work("other-world", { series: "Standalone", world: "World B", browseOrder: 1 }),
    ];

    expect(getReadingRecommendations(["anchor"], { works }).continueJourney).toEqual({
      workId: "same-world",
      basis: "same-world",
    });
  });

  it("prefers a meaningfully different length when comparable verified measurements exist", () => {
    const works = [
      work("anchor", { series: "Anchor Series", pages: 400 }),
      work("short-change", { series: "Standalone", world: "World B", pages: 100, browseOrder: 1 }),
      work("long-change", { series: "Standalone", world: "World C", pages: 1000, browseOrder: 2 }),
      work("similar-change", { series: "Standalone", world: "World D", pages: 450, browseOrder: 0 }),
    ];

    expect(getReadingRecommendations(["anchor"], { works }).changeOfPace).toEqual({
      workId: "short-change",
      basis: "different-world",
      meaningfullyDifferentLength: true,
    });
  });

  it("prefers an eligible non-essay over an essay for change of pace", () => {
    const works = [
      work("anchor", { series: "Anchor Series", pages: 400 }),
      work("essay", {
        series: "Standalone",
        world: "World B",
        workType: "Essay",
        pages: 100,
        browseOrder: 0,
      }),
      work("novel", {
        series: "Standalone",
        world: "World C",
        pages: 450,
        browseOrder: 1,
      }),
    ];

    expect(getReadingRecommendations(["anchor"], { works }).changeOfPace).toEqual({
      workId: "novel",
      basis: "different-world",
      meaningfullyDifferentLength: false,
    });
  });

  it("does not recommend an essay when it is the only eligible different-world candidate", () => {
    const works = [
      work("anchor", { series: "Anchor Series", pages: 400 }),
      work("essay", {
        series: "Standalone",
        world: "World B",
        workType: "Essay",
        pages: 100,
      }),
    ];

    expect(getReadingRecommendations(["anchor"], { works }).changeOfPace).toBeNull();
  });

  it("uses audio duration when page measurements are not comparable", () => {
    const works = [
      work("anchor", { series: "Anchor Series", audioHours: 10 }),
      work("change", { series: "Standalone", world: "World B", audioHours: 3 }),
    ];

    expect(getReadingRecommendations(["anchor"], { works }).changeOfPace).toEqual({
      workId: "change",
      basis: "different-world",
      meaningfullyDifferentLength: true,
    });
  });

  it("falls back to a different-world suggestion when no meaningful length contrast is available", () => {
    const works = [
      work("anchor", { series: "Anchor Series", pages: 400 }),
      work("first", { series: "Standalone", world: "World B", pages: 450, browseOrder: 1 }),
      work("second", { series: "Standalone", world: "World C", browseOrder: 2 }),
    ];

    expect(getReadingRecommendations(["anchor"], { works }).changeOfPace).toEqual({
      workId: "first",
      basis: "different-world",
      meaningfullyDifferentLength: false,
    });
  });

  it("never recommends locked, completed, currently-reading, or up-next works", () => {
    const works = [
      work("anchor", { series: "Anchor Series" }),
      work("locked", {
        series: "Anchor Series #2",
        relationships: [{ targetId: "unfinished", type: "required_prerequisite" }],
      }),
      work("completed", { series: "Anchor Series #3" }),
      work("reading", { series: "Anchor Series #4" }),
      work("up-next", { series: "Anchor Series #5" }),
      work("safe", { series: "Standalone", world: "World B" }),
    ];

    const result = getReadingRecommendations(["anchor", "completed"], {
      works,
      readingIds: ["reading"],
      upNextIds: ["up-next"],
    });

    expect(result.continueJourney).toBeNull();
    expect(result.changeOfPace?.workId).toBe("safe");
  });

  it("does not treat optional relationships as readiness gates", () => {
    const works = [
      work("anchor", { series: "Anchor Series" }),
      work("optional-context", {
        series: "Anchor Series #2",
        relationships: [{ targetId: "unfinished", type: "recommended_context" }],
      }),
    ];

    expect(getReadingRecommendations(["anchor"], { works }).continueJourney).toEqual({
      workId: "optional-context",
      basis: "same-series",
    });
  });

  it("does not treat standalone labels as a shared series", () => {
    const works = [
      work("anchor", { series: "Standalone" }),
      work("other-standalone", { series: "Standalone", world: "World B" }),
      work("same-world", { series: "Different Series", world: "World A" }),
    ];

    expect(getReadingRecommendations(["anchor"], { works }).continueJourney).toEqual({
      workId: "same-world",
      basis: "same-world",
    });
  });

  it("returns no recommendations without a valid most-recent completion", () => {
    const works = [work("available", { series: "Standalone", world: "World B" })];

    expect(getReadingRecommendations([], { works })).toEqual({
      continueJourney: null,
      changeOfPace: null,
    });
    expect(getReadingRecommendations(["missing"], { works })).toEqual({
      continueJourney: null,
      changeOfPace: null,
    });
  });

  it("does not reuse one work for both recommendation paths", () => {
    const works = [
      work("anchor", { series: "Anchor Series", pages: 500 }),
      work("only-candidate", { series: "Anchor Series #2", world: "World B", pages: 100 }),
    ];

    const result = getReadingRecommendations(["anchor"], { works });
    expect(result.continueJourney?.workId).toBe("only-candidate");
    expect(result.changeOfPace).toBeNull();
  });
});
