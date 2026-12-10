import { describe, it, expect } from "vitest";
import { setCompleted, toggleReading, toggleUpNext, normalize } from "../src/lib/actions.js";
import { getBookSearchText } from "../src/lib/filters.js";
import { WORKS, getWorkMetadataValue } from "../src/lib/catalog.js";
import { validatePrerequisiteGraph } from "../src/lib/progress.js";

const emptyProgress = () => ({ completed: [], readingIds: [], upNextIds: [] });

describe("deliberate completion overrides", () => {
  it("rejects completion of a locked catalog item without explicit authorization", () => {
    const state = emptyProgress();
    expect(setCompleted(state, "words-of-radiance", true)).toBe(false);
    expect(state.completed).toEqual([]);
  });

  it("allows a deliberate locked completion override", () => {
    const state = emptyProgress();
    expect(setCompleted(state, "words-of-radiance", true, { allowLocked: true })).toBe(true);
    expect(state.completed).toEqual(["words-of-radiance"]);
  });

  it("continues to preserve previously recorded out-of-order completion", () => {
    const state = { ...emptyProgress(), completed: ["words-of-radiance"] };
    normalize(state);
    expect(state.completed).toEqual(["words-of-radiance"]);
  });

  it("does not allow locked items onto either active shelf", () => {
    const state = emptyProgress();
    toggleReading(state, "words-of-radiance");
    toggleUpNext(state, "words-of-radiance");
    expect(state.readingIds).toEqual([]);
    expect(state.upNextIds).toEqual([]);
  });
});

describe("locked search metadata", () => {
  const synthetic = {
    title: "Visible Title",
    series: "Visible Series",
    world: "Visible World",
    vibe: "Visible summary",
    length: "Short",
    publicationDate: "2001-01-01",
    moods: ["Visible Mood"],
    id: "synthetic-work",
    relationships: [{ targetId: "synthetic-prerequisite", type: "required_prerequisite" }],
    unlockHints: ["Approved hint is not part of search"],
    keyCharacters: ["Protected Entity Token"],
    crossovers: "Protected Connection Token",
  };

  it("indexes only exact grandfathered baseline values, not arbitrary raw fields", () => {
    const text = getBookSearchText(WORKS[0], []);
    expect(text).toContain(getWorkMetadataValue(WORKS[0], "title").toLowerCase());
    expect(text).toContain(getWorkMetadataValue(WORKS[0], "world").toLowerCase());
    expect(text).not.toContain("protected entity token");
    expect(text).not.toContain("protected connection token");
    expect(text).not.toContain("approved hint is not part of search");
    expect(getBookSearchText(synthetic, [])).toBe("");
  });

  it("does not let readiness or completion bypass missing claim approvals", () => {
    for (const completed of [["synthetic-prerequisite"], ["synthetic-work"]]) {
      const text = getBookSearchText(synthetic, completed);
      expect(text).toBe("");
      expect(text).not.toContain("visible series");
      expect(text).not.toContain("visible summary");
      expect(text).not.toContain("visible mood");
      expect(text).not.toContain("protected entity token");
      expect(text).not.toContain("protected connection token");
      expect(text).not.toContain("approved hint is not part of search");
    }
  });
});

describe("prerequisite graph validation", () => {
  it("detects missing, self, duplicate, and cyclic references", () => {
    const findings = validatePrerequisiteGraph([
      { id: "a", relationships: [
        { targetId: "missing", type: "required_prerequisite" },
        { targetId: "a", type: "required_prerequisite" },
        { targetId: "b", type: "required_prerequisite" },
        { targetId: "b", type: "required_prerequisite" },
      ] },
      { id: "b", relationships: [
        { targetId: "a", type: "required_prerequisite" },
      ] },
    ]);
    expect(findings.map((finding) => finding.type)).toEqual(expect.arrayContaining([
      "missing-reference",
      "self-reference",
      "duplicate-reference",
      "cycle",
    ]));
  });

  it("returns no findings for a valid acyclic graph", () => {
    expect(validatePrerequisiteGraph([
      { id: "a", relationships: [] },
      { id: "b", relationships: [
        { targetId: "a", type: "required_prerequisite" },
      ] },
      { id: "c", relationships: [
        { targetId: "a", type: "required_prerequisite" },
        { targetId: "b", type: "required_prerequisite" },
      ] },
    ])).toEqual([]);
  });

  it("validates the shipped catalog without exposing catalog prose in test output", () => {
    expect(validatePrerequisiteGraph()).toEqual([]);
  });
});
