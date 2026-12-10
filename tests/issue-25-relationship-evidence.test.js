import { describe, expect, it } from "vitest";
import works from "../src/data/works.json";
import register from "../docs/audits/2026-12-09-issue-25-relationship-evidence.json";

describe("issue #25 relationship evidence register", () => {
  const catalogEdges = works.flatMap((work) => (work.relationships || []).map((edge) => ({
    sourceWorkId: work.id,
    targetWorkId: edge.targetId,
    legacyType: edge.type,
  })));

  it("accounts for every catalog relationship in stable traversal order", () => {
    expect(register.catalogSnapshot.workCount).toBe(works.length);
    expect(register.catalogSnapshot.edgeCount).toBe(catalogEdges.length);
    expect(register.edges).toHaveLength(52);
    expect(register.edges.map(({ edgeRef }) => edgeRef)).toEqual(
      Array.from({ length: 52 }, (_, index) => `edge-${String(index + 1).padStart(3, "0")}`),
    );
    expect(register.edges.map(({ sourceWorkId, targetWorkId, legacyType }) => ({
      sourceWorkId, targetWorkId, legacyType,
    }))).toEqual(catalogEdges);
  });

  it("keeps the aggregate historical lead unmapped", () => {
    expect(register.historicalAggregateLead.status).toBe("unmapped_historical_lead");
    expect(register.edges.every((edge) => edge.historicalDispositionLead === null)).toBe(true);
    expect(register.edges.every((edge) => edge.semanticDisposition === "unresolved")).toBe(true);
  });

  it("keeps factual verification and spoiler review independently unapproved", () => {
    for (const edge of register.edges) {
      expect(edge.factualVerification.status).toBe("needs_verification");
      expect(edge.factualVerification.evidence).toEqual([]);
      expect(edge.spoilerReview.status).toBe("not_reviewed");
      expect(edge.spoilerReview.visibilityRequirement).toBeNull();
    }
  });

  it("does not attach general guidance sources as edge-specific evidence", () => {
    expect(register.sharedContextSources.length).toBeGreaterThan(0);
    expect(register.edges.every((edge) => edge.factualVerification.evidence.length === 0)).toBe(true);
  });
});
