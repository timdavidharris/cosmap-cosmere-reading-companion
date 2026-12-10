import { describe, expect, it } from "vitest";
import {
  getRequiredPrerequisiteIds,
  getStatus,
  validatePrerequisiteGraph,
} from "../src/lib/catalog.js";

const work = (id, relationships = [], extra = {}) => ({
  id,
  relationships,
  ...extra,
});

describe("issue #32 required-prerequisite readiness contract", () => {
  it("uses only required_prerequisite edges when relationships are present", () => {
    const item = work("synthetic-child", [
      { targetId: "synthetic-required", type: "required_prerequisite" },
      { targetId: "synthetic-context", type: "recommended_context" },
      { targetId: "synthetic-related", type: "related_work" },
      { targetId: "synthetic-derived", type: "derived_from" },
    ]);

    expect(getRequiredPrerequisiteIds(item)).toEqual(["synthetic-required"]);
    expect(getStatus(item, [])).toBe("locked");
    expect(getStatus(item, ["synthetic-required"])).toBe("unlocked");
  });

  it("treats an empty typed required-prerequisite set as no modeled dependency", () => {
    const item = work("synthetic-standalone", [], {
      // Legacy compatibility data must not override an explicitly present typed list.
      prereqs: ["synthetic-legacy-parent"],
    });

    expect(getRequiredPrerequisiteIds(item)).toEqual([]);
    expect(getStatus(item, [])).toBe("unlocked");
  });

  it("does not let non-gating edges create graph errors or readiness gates", () => {
    const works = [
      work("synthetic-root", [], {
        relationships: [
          { targetId: "synthetic-missing-optional", type: "recommended_context" },
          { targetId: "synthetic-missing-related", type: "related_work" },
        ],
      }),
      work("synthetic-child", [
        { targetId: "synthetic-root", type: "required_prerequisite" },
      ]),
    ];

    expect(validatePrerequisiteGraph(works)).toEqual([]);
    expect(getStatus(works[0], [])).toBe("unlocked");
    expect(getStatus(works[1], [])).toBe("locked");
  });

  it("rejects missing, duplicate, self, and cyclic required edges", () => {
    const findings = validatePrerequisiteGraph([
      work("synthetic-a", [
        { targetId: "synthetic-missing", type: "required_prerequisite" },
        { targetId: "synthetic-b", type: "required_prerequisite" },
        { targetId: "synthetic-b", type: "required_prerequisite" },
      ]),
      work("synthetic-b", [
        { targetId: "synthetic-a", type: "required_prerequisite" },
        { targetId: "synthetic-b", type: "required_prerequisite" },
      ]),
    ]);

    expect(findings.map(({ type }) => type)).toEqual(expect.arrayContaining([
      "missing-reference",
      "duplicate-reference",
      "self-reference",
      "cycle",
    ]));
  });

  it("preserves explicit out-of-order completion independently of readiness", () => {
    const item = work("synthetic-child", [
      { targetId: "synthetic-parent", type: "required_prerequisite" },
    ]);

    expect(getStatus(item, ["synthetic-child"])).toBe("completed");
  });
});
