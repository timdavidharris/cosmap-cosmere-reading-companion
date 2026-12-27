import { describe, expect, it } from "vitest";
import { renderCollectionMetadata } from "../src/ui/bookViews.js";
import {
  BOOKS,
  BOOK_MAP,
  COLLECTIONS,
  getCollectionsForWork,
  WORKS,
  WORK_MAP,
  getMissingPrereqs,
  getProgressSummary,
  getExtrasProgressSummary,
  isExtraWork,
  getRequiredPrerequisiteIds,
  getStatus,
  getVisibleWorkRelationships,
  getWorksRequiringPrerequisite,
  getVisibleMetadataValue,
  isMetadataVisible,
  hasMainCharacterRoster,
  getWorkMetadataValue,
  validatePrerequisiteGraph,
} from "../src/lib/catalog.js";

const work = (id, relationships = []) => ({ id, relationships });
const protectedSentinel = "SYNTHETIC_PROTECTED_SENTINEL";

describe("unified catalog access", () => {
  it("loads the migrated work set without changing stable progress identifiers", () => {
    expect(WORKS).toHaveLength(35);
    expect(new Set(WORKS.map((item) => item.id)).size).toBe(35);
    expect(BOOKS).toBe(WORKS);
    expect(BOOK_MAP).toBe(WORK_MAP);
  });

  it("keeps Arcanum Unbounded as collection metadata, not a series", () => {
    const collectionWorks = getCollectionsForWork("secret-history");
    const collectionMembers = WORKS.filter((item) => getCollectionsForWork(item.id).some(({ id }) => id === "arcanum-unbounded"));

    expect(collectionMembers).toHaveLength(13);
    expect(collectionWorks.map(({ title }) => title)).toEqual(["Arcanum Unbounded"]);
    expect(WORKS.some((item) => item.series === "Arcanum Unbounded")).toBe(false);
    expect(BOOK_MAP["secret-history"].series).toBe("Mistborn Era 1");
    expect(BOOK_MAP["eleventh-metal"].series).toBe("Mistborn Era 1");
    expect(BOOK_MAP["allomancer-jak"].series).toBe("Mistborn Era 2");
    expect(BOOK_MAP["hope-of-elantris"].series).toBe("Elantris");
    for (const id of ["scadrial-essay", "taldain-essay", "selish-essay", "threnodite-essay", "rosharan-essay", "drominad-essay"]) {
      expect(BOOK_MAP[id].series).toBeUndefined();
    }
    expect(BOOK_MAP["emperors-soul"].series).toBe("Standalone");
    expect(BOOK_MAP["shadows-for-silence"].series).toBe("Standalone");
  });

  it("models White Sand's graphic-novel series and omnibus separately", () => {
    const whiteSand = BOOK_MAP["white-sand"];

    expect(whiteSand.title).toBe("White Sand");
    expect(whiteSand.series).toBe("White Sand Graphic Novel Trilogy");
    expect(whiteSand.workType).toBe("Graphic Novel");
    expect(getCollectionsForWork("white-sand").map(({ title }) => title)).toEqual(["White Sand Omnibus"]);
  });

  it("keeps Warbreaker standalone while retaining its world metadata separately", () => {
    const warbreaker = WORKS.find((item) => item.id === "warbreaker");

    expect(warbreaker.series).toBe("Standalone");
    expect(warbreaker.legacyWorld).toBe("Nalthis");
  });

  it("uses one numbered Secret Project series for all five project works", () => {
    const secretProjects = WORKS.filter((item) => item.series?.startsWith("Secret Project #"));

    expect(secretProjects).toHaveLength(5);
    expect(secretProjects.map((item) => item.series).sort()).toEqual([
      "Secret Project #1",
      "Secret Project #2",
      "Secret Project #3",
      "Secret Project #4",
      "Secret Project #5",
    ]);
  });

  it("maps every approved character roster to its canonical work and omits empty lists", () => {
    expect(WORKS.every((item) => Array.isArray(item.mainCharacters))).toBe(true);
    expect(WORKS.filter(hasMainCharacterRoster)).toHaveLength(29);
    expect(WORKS.filter((item) => item.mainCharacters.length === 0)).toHaveLength(6);
    const canonicalWork = WORKS.find(hasMainCharacterRoster);
    expect(getWorkMetadataValue({ ...canonicalWork }, "mainCharacters", [canonicalWork.id])).toBeUndefined();
  });

  it("records the selected Amazon Kindle page count for Shadows for Silence", () => {
    const pages = BOOK_MAP["shadows-for-silence"].measurements.pages;
    expect(pages).toContainEqual({
      value: 72,
      edition: "Amazon Kindle edition",
      source: "https://www.amazon.com/Shadows-Silence-Forests-Kindle-Cosmere-ebook/dp/B00U9T2QVI",
      verificationStatus: "verified",
      evidenceId: "165-P01",
      confidence: "medium",
      sourceType: "retailer",
      basis: "edition",
      auditDate: "2026-12-14",
    });
  });

  it("uses separate typed page and audio measurements instead of legacy combined fields", () => {
    for (const item of WORKS) {
      expect(Object.hasOwn(item, "length")).toBe(false);
      expect(Object.hasOwn(item, "hours")).toBe(false);
    }
    const whiteSand = BOOK_MAP["white-sand"].measurements;
    expect(whiteSand.pages[0].value).toBe(496);
    expect(whiteSand.audio.find((entry) => entry.type === "standard_audiobook")).toBeUndefined();
    expect(whiteSand.audio.find((entry) => entry.type === "dramatized_adaptation")).toBeDefined();
    expect(BOOK_MAP["elsecaller-lopen"].measurements.pages[0].value).toBe(144);
    expect(BOOK_MAP["elsecaller-lopen"].measurements.audio).toBeUndefined();
  });

  it("resolves required prerequisites from typed relationships only", () => {
    const item = work("work-c", [
      { targetId: "work-a", type: "required_prerequisite" },
      { targetId: "work-b", type: "recommended_context" },
      { targetId: "work-d", type: "related_work" },
    ]);
    expect(getRequiredPrerequisiteIds(item)).toEqual(["work-a"]);
  });

  it("uses only required prerequisites for readiness and missing-prerequisite results", () => {
    const item = work("synthetic-work", [
      { targetId: "warbreaker", type: "required_prerequisite" },
      { targetId: "elantris", type: "recommended_context" },
      { targetId: "way-of-kings", type: "related_work" },
    ]);

    expect(getStatus(item, ["elantris", "way-of-kings"])).toBe("locked");
    expect(getMissingPrereqs(item, ["elantris", "way-of-kings"]).map(({ id }) => id)).toEqual(["warbreaker"]);
    expect(getStatus(item, ["warbreaker"])).toBe("unlocked");
    expect(getMissingPrereqs(item, ["warbreaker"])).toEqual([]);
  });

  it("always shows recommended context while gating other relationships until completion", () => {
    const item = work("work-c", [
      { targetId: "work-a", type: "required_prerequisite" },
      { targetId: "work-b", type: "recommended_context" },
      { targetId: "work-d", type: "related_work" },
    ]);
    const recommended = [item.relationships[1]];

    expect(getVisibleWorkRelationships(item, [])).toEqual(recommended);
    expect(getVisibleWorkRelationships(item, ["work-a"])).toEqual(recommended);
    expect(getVisibleWorkRelationships(item, ["work-c"])).toEqual(item.relationships);
  });

  it("reverse-resolves only required-prerequisite relationships, including partial requirements", () => {
    const source = work("synthetic-source");
    const firstDependent = work("synthetic-first-dependent", [
      { targetId: source.id, type: "required_prerequisite" },
    ]);
    const multiPrerequisiteDependent = work("synthetic-multi-prerequisite-dependent", [
      { targetId: source.id, type: "required_prerequisite" },
      { targetId: "synthetic-other-prerequisite", type: "required_prerequisite" },
    ]);
    const optionalOnly = work("synthetic-optional", [
      { targetId: source.id, type: "recommended_context" },
      { targetId: source.id, type: "related_work" },
    ]);
    const works = [source, firstDependent, multiPrerequisiteDependent, optionalOnly];

    expect(getWorksRequiringPrerequisite(source, works)).toEqual([firstDependent, multiPrerequisiteDependent]);
    expect(getWorksRequiringPrerequisite(work("synthetic-no-dependents"), works)).toEqual([]);
  });

  it("keeps required-for relationships visible regardless of source-work progress state", () => {
    const source = work("synthetic-source");
    const dependent = work("synthetic-dependent", [
      { targetId: source.id, type: "required_prerequisite" },
    ]);
    const works = [source, dependent];

    for (const completed of [[], ["synthetic-in-progress-marker"], [source.id]]) {
      expect(getWorksRequiringPrerequisite(source, works).map(({ id }) => id)).toEqual([dependent.id]);
    }
  });

  it("requires Secret History before The Lost Metal", () => {
    const lostMetal = BOOK_MAP["lost-metal"];
    expect(getRequiredPrerequisiteIds(lostMetal)).toContain("secret-history");
    expect(getStatus(lostMetal, [])).toBe("locked");
    expect(getMissingPrereqs(lostMetal, [])).toContainEqual(
      expect.objectContaining({ id: "secret-history" }),
    );
  });

  it("preserves prerequisite-based status and missing-work resolution", () => {
    const item = BOOK_MAP["words-of-radiance"];
    expect(getStatus(item, [])).toBe("locked");
    expect(getMissingPrereqs(item, []).map((missing) => missing.id))
      .toEqual(getRequiredPrerequisiteIds(item));
    expect(getStatus(item, getRequiredPrerequisiteIds(item))).toBe("unlocked");
    expect(getStatus(item, [item.id])).toBe("completed");
  });

  it("reveals main-character metadata only after explicit completion of its owning work", () => {
    const item = WORKS.find((work) => (
      hasMainCharacterRoster(work) && getRequiredPrerequisiteIds(work).length > 0
    ));
    const prerequisites = getRequiredPrerequisiteIds(item);

    expect(getWorkMetadataValue(item, "mainCharacters", [])).toBeUndefined();
    expect(getWorkMetadataValue(item, "mainCharacters", prerequisites)).toBeUndefined();
    expect(Array.isArray(getWorkMetadataValue(item, "mainCharacters", [item.id]))).toBe(true);
    expect(getWorkMetadataValue(item, "mainCharacters", [])).toBeUndefined();
  });

  it("retains progress summary totals", () => {
    const summary = getProgressSummary([]);
    expect(summary.total).toBe(25);
    expect(summary.completed + summary.unlocked + summary.locked).toBe(25);
    const extras = getExtrasProgressSummary([]);
    expect(extras.total).toBe(10);
    expect(extras.completed + extras.unlocked + extras.locked).toBe(10);
    expect(WORKS.filter(isExtraWork)).toHaveLength(10);
    expect(WORKS.filter(({ workType }) => ["Essay", "Short Story"].includes(workType))
      .every(isExtraWork)).toBe(true);
    expect(BOOK_MAP["fires-of-december"].workType).toBe("Novel");
    expect(BOOK_MAP["fires-of-december"].progressCategory).toBe("main");
  });

  it("validates the migrated prerequisite graph without emitting catalog values", () => {
    expect(validatePrerequisiteGraph()).toEqual([]);
  });
});

describe("catalog metadata visibility", () => {
  const wrapped = (type, extra = {}) => ({
    value: protectedSentinel,
    visibility: { type, ...extra },
  });

  it("fails closed when visibility metadata is missing or malformed", () => {
    expect(isMetadataVisible({ value: protectedSentinel })).toBe(false);
    expect(isMetadataVisible(wrapped("unsupported"))).toBe(false);
    expect(getVisibleMetadataValue({ value: protectedSentinel })).toBeUndefined();
  });

  it("evaluates prerequisite and completion thresholds independently", () => {
    const metadata = wrapped("after_required_prerequisites");
    expect(isMetadataVisible(metadata, {
      completedWorkIds: ["work-a"],
      requiredPrerequisiteIds: ["work-a", "work-b"],
    })).toBe(false);
    expect(isMetadataVisible(metadata, {
      completedWorkIds: ["work-a", "work-b"],
      requiredPrerequisiteIds: ["work-a", "work-b"],
    })).toBe(true);
    expect(isMetadataVisible(wrapped("after_completion", { workId: "work-gate" }), {
      completedWorkIds: ["work-a"],
    })).toBe(false);
    expect(isMetadataVisible(wrapped("after_completion", { workId: "work-gate" }), {
      completedWorkIds: ["work-gate"],
    })).toBe(true);
    const readyOrCompleted = wrapped("after_prerequisites_or_completion", { workId: "work-gate" });
    expect(isMetadataVisible(readyOrCompleted, {
      completedWorkIds: ["work-a", "work-b"],
      requiredPrerequisiteIds: ["work-a", "work-b"],
    })).toBe(true);
    expect(isMetadataVisible(readyOrCompleted, {
      completedWorkIds: ["work-gate"],
      requiredPrerequisiteIds: ["work-a", "work-b"],
    })).toBe(true);
    expect(isMetadataVisible(readyOrCompleted, {
      completedWorkIds: ["work-a"],
      requiredPrerequisiteIds: ["work-a", "work-b"],
    })).toBe(false);
  });

  it("permits explicit opt-in only for a valid policy", () => {
    expect(isMetadataVisible(wrapped("after_completion", { workId: "work-gate" }), {
      spoilerOptIn: true,
    })).toBe(true);
    expect(isMetadataVisible(wrapped("unsupported"), { spoilerOptIn: true })).toBe(false);
  });

  it("does not include protected values in policy results", () => {
    const result = isMetadataVisible(wrapped("after_completion", { workId: "work-gate" }));
    expect(typeof result).toBe("boolean");
    expect(JSON.stringify(result)).not.toContain(protectedSentinel);
  });
});


describe("collection catalog metadata", () => {
  it("preserves all verified anthology-contained measurements as typed evidence", () => {
    const measurements = WORKS.flatMap((item) => ["pages", "audio"].flatMap((kind) => (
      (item.measurements?.[kind] ?? []).filter((measurement) => measurement.basis === "contained_section")
    )));
    expect(measurements).toHaveLength(20);
  });


  it("preserves the six verified Arcanum system-introduction audiobook runtimes", () => {
    const expectedSeconds = {
      "selish-essay": 252,
      "scadrial-essay": 256,
      "taldain-essay": 195,
      "threnodite-essay": 214,
      "drominad-essay": 149,
      "rosharan-essay": 272,
    };
    for (const [id, seconds] of Object.entries(expectedSeconds)) {
      const audio = BOOK_MAP[id].measurements.audio.find((item) => item.basis === "contained_section");
      expect(audio).toMatchObject({
        type: "standard_audiobook",
        verificationStatus: "verified",
        evidenceId: expect.stringMatching(/^165-A0[1-6]$/),
        sourceType: "maintainer_supplied_transcription",
        approximate: true,
      });
      expect(Math.round(audio.hours * 3600)).toBe(seconds);
    }
  });

  it("resolves verified collection memberships without changing work identity", () => {
    const collectionWorkIds = COLLECTIONS.flatMap(({ workIds }) => workIds);
    expect(COLLECTIONS).toHaveLength(3);
    expect(getCollectionsForWork("secret-history").map(({ id }) => id)).toEqual(["arcanum-unbounded"]);
    expect(getCollectionsForWork("drominad-essay").map(({ id }) => id)).toEqual(["arcanum-unbounded"]);
    expect(getCollectionsForWork("warbreaker")).toEqual([]);
    expect(getCollectionsForWork("white-sand").map(({ id }) => id)).toEqual(["white-sand-omnibus"]);
    expect(collectionWorkIds).toHaveLength(15);
    expect(new Set(collectionWorkIds).size).toBe(15);
    expect(WORKS).toHaveLength(35);
    expect(getProgressSummary([]).total).toBe(25);
  });

  it("shows incorporated material only on the work that incorporates it", () => {
    const isles = WORK_MAP["isles-of-emberdark"];
    const incorporation = getCollectionsForWork(isles.id);

    expect(incorporation).toEqual([expect.objectContaining({
      title: "Sixth of the Dusk",
      membershipLabel: "Incorporates",
    })]);
    expect(renderCollectionMetadata(isles)).toContain("<strong>Incorporates:</strong> Sixth of the Dusk");
    expect(renderCollectionMetadata(isles)).not.toContain("<strong>Collections:</strong>");
    expect(getCollectionsForWork("sixth-of-the-dusk")).toEqual([]);
    expect(WORK_MAP["sixth-of-the-dusk"]).toBeUndefined();
    expect(WORKS).toHaveLength(35);
    expect(getProgressSummary([]).total).toBe(25);
  });

  it("supports multiple collection memberships for a work", () => {
    const collections = [
      { id: "collection-a", title: "Synthetic Collection A", workIds: ["synthetic-work"] },
      { id: "collection-b", title: "Synthetic Collection B", workIds: ["synthetic-work"] },
    ];
    expect(getCollectionsForWork("synthetic-work", collections).map(({ title }) => title))
      .toEqual(["Synthetic Collection A", "Synthetic Collection B"]);
  });
});
