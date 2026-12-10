import { describe, expect, it } from "vitest";
import works from "../src/data/works.json";
import candidate from "../src/data/candidates/issue-66-candidate.json";
import { loadProgress } from "../src/lib/storage.js";

const workIds = works.map((work) => work.id);
const candidateIds = candidate.works.map((work) => work.id);

describe("issue 66 migration and progress compatibility", () => {
  it("preserves the frozen catalog's stable work identity set in the active and candidate catalogs", () => {
    expect(workIds).toHaveLength(35);
    expect(new Set(workIds).size).toBe(35);
    expect(candidateIds).toEqual(workIds);
    expect(new Set(candidateIds).size).toBe(35);
  });

  it("accounts for every existing relationship reference without promoting deferred edges", () => {
    const activeEdgeCount = works.reduce(
      (total, work) => total + work.relationships.length,
      0,
    );
    const refs = candidate.relationshipDispositions.map((entry) => entry.ref);
    const expectedRefs = Array.from({ length: 52 }, (_, index) =>
      `edge-${String(index + 1).padStart(3, "0")}`,
    );

    expect(activeEdgeCount).toBe(53);
    expect(works.flatMap((work) => work.relationships.map((edge) => ({
      sourceWorkId: work.id,
      targetWorkId: edge.targetId,
      type: edge.type,
    })))).toContainEqual({
      sourceWorkId: "lost-metal",
      targetWorkId: "secret-history",
      type: "required_prerequisite",
    });
    expect(candidate.relationshipDispositions).toHaveLength(52);
    expect(refs).toEqual(expectedRefs);
    expect(new Set(refs).size).toBe(52);
    expect(candidate.relationshipDispositions.every(
      (entry) => entry.disposition === "defer",
    )).toBe(true);
    expect(candidate.relationshipPolicy.readinessSemantics).toBe("deferred");
  });

  it("resolves each synthetic pre-migration progress ID to exactly one candidate work", () => {
    const syntheticProgress = {
      completed: [workIds[0]],
      readingIds: [workIds[1]],
      upNextIds: [workIds[2]],
    };

    for (const id of Object.values(syntheticProgress).flat()) {
      expect(workIds.filter((candidateId) => candidateId === id)).toHaveLength(1);
      expect(candidateIds.filter((candidateId) => candidateId === id)).toHaveLength(1);
    }
  });

  it("round-trips synthetic progress arrays without changing stable IDs", () => {
    const syntheticProgress = {
      completed: [workIds[0], workIds[1]],
      readingIds: [workIds[2]],
      upNextIds: [workIds[3], workIds[4]],
    };
    const values = new Map([[
      "tim_cosmere_navigator_v3",
      JSON.stringify(syntheticProgress),
    ]]);
    globalThis.localStorage = {
      getItem: (key) => values.has(key) ? values.get(key) : null,
    };

    expect(loadProgress()).toEqual(syntheticProgress);
  });
});
