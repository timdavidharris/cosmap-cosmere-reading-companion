import { describe, expect, it } from "vitest";
import works from "../src/data/works.json";
import register from "../docs/audits/2026-12-09-issue-25-relationship-evidence.json";

describe("issue #25 relationship evidence register", () => {
  const catalogEdges = works.flatMap((work) => (work.relationships || []).map((edge) => ({
    sourceWorkId: work.id,
    targetWorkId: edge.targetId,
    legacyType: edge.type,
  })));
  // The maintainer-approved Secret History prerequisite was added after the
  // 52-edge audit snapshot and is tracked separately from that historical register.
  const auditedCatalogEdges = catalogEdges.filter((edge) => !(
    edge.sourceWorkId === "lost-metal" &&
    edge.targetWorkId === "secret-history" &&
    edge.legacyType === "required_prerequisite"
  ));
  const evidenceById = new Map(register.edgeEvidenceSources.map((source) => [source.id, source]));

  it("matches the 52-edge historical catalog snapshot in stable traversal order", () => {
    expect(register.catalogSnapshot.workCount).toBe(works.length);
    expect(catalogEdges).toHaveLength(53);
    expect(register.catalogSnapshot.edgeCount).toBe(52);
    expect(auditedCatalogEdges).toHaveLength(52);
    expect(register.edges).toHaveLength(52);
    expect(register.edges.map(({ edgeRef }) => edgeRef)).toEqual(
      Array.from({ length: 52 }, (_, index) => `edge-${String(index + 1).padStart(3, "0")}`),
    );
    expect(register.edges.map(({ sourceWorkId, targetWorkId, legacyType }) => ({
      sourceWorkId, targetWorkId, legacyType,
    }))).toEqual(auditedCatalogEdges);
  });

  it("keeps the maintainer-approved post-audit prerequisite outside the historical evidence snapshot", () => {
    expect(catalogEdges).toContainEqual({
      sourceWorkId: "lost-metal",
      targetWorkId: "secret-history",
      legacyType: "required_prerequisite",
    });
    expect(catalogEdges).toHaveLength(53);
    expect(auditedCatalogEdges).toHaveLength(52);
    expect(register.edges).toHaveLength(52);
    expect(register.catalogSnapshot.edgeCount).toBe(52);
  });

  it("keeps the historical aggregate lead unmapped", () => {
    expect(register.historicalAggregateLead.status).toBe("unmapped_historical_lead");
    expect(register.edges.every((edge) => edge.historicalDispositionLead === null)).toBe(true);
  });

  it("resolves every edge evidence reference to an attributable source record", () => {
    expect(register.edgeEvidenceSources).toHaveLength(42);
    expect(register.sharedContextSources).toHaveLength(3);
    expect(register.edgeEvidenceSources.filter((source) => source.sourceType === "corroborated_secondary")).toHaveLength(23);
    expect(new Set(register.edgeEvidenceSources.map((source) => source.id)).size)
      .toBe(register.edgeEvidenceSources.length);
    const referencedIds = new Set(register.edges.flatMap((edge) => edge.factualVerification.evidence.map((item) => item.id)));
    expect(referencedIds.size).toBe(register.edgeEvidenceSources.length);
    for (const edge of register.edges) {
      for (const evidence of edge.factualVerification.evidence) {
        const source = evidenceById.get(evidence.id);
        expect(source, `missing source for ${edge.edgeRef}: ${evidence.id}`).toBeDefined();
        expect(source.sourceType).toBe(evidence.sourceType);
        expect(["official", "corroborated_secondary", "editorial_guidance"]).toContain(evidence.sourceType);
        expect(source.url).toMatch(/^https:\/\//);
        expect(source.accessedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      }
    }
  });

  it("keeps semantic proposals separate from spoiler approval", () => {
    const proposed = register.edges.filter((edge) => edge.semanticReview?.status === "proposed");
    expect(proposed.map((edge) => [edge.edgeRef, edge.semanticDisposition])).toEqual([
      ["edge-001", "recommended_context"],
      ["edge-002", "related_work"],
      ["edge-003", "recommended_context"],
      ["edge-004", "recommended_context"],
      ["edge-005", "required_prerequisite"],
      ["edge-006", "related_work"],
      ["edge-007", "related_work"],
      ["edge-008", "required_prerequisite"],
      ["edge-009", "related_work"],
      ["edge-010", "related_work"],
      ["edge-012", "recommended_context"],
      ["edge-013", "recommended_context"],
      ["edge-014", "recommended_context"],
      ["edge-015", "related_work"],
      ["edge-016", "recommended_context"],
      ["edge-017", "recommended_context"],
      ["edge-018", "recommended_context"],
      ["edge-019", "related_work"],
      ["edge-020", "related_work"],
      ["edge-022", "recommended_context"],
      ["edge-023", "recommended_context"],
      ["edge-024", "recommended_context"],
      ["edge-025", "recommended_context"],
      ["edge-026", "recommended_context"],
      ["edge-028", "recommended_context"],
      ["edge-030", "related_work"],
      ["edge-031", "related_work"],
      ["edge-032", "related_work"],
      ["edge-034", "related_work"],
      ["edge-035", "related_work"],
      ["edge-038", "related_work"],
      ["edge-039", "related_work"],
      ["edge-040", "related_work"],
      ["edge-041", "related_work"],
      ["edge-043", "related_work"],
      ["edge-044", "related_work"],
      ["edge-046", "related_work"],
      ["edge-047", "related_work"],
      ["edge-048", "related_work"],
      ["edge-050", "related_work"],
      ["edge-052", "related_work"],
    ]);
    expect(register.edges.find((edge) => edge.edgeRef === "edge-045").factualVerification.status)
      .toBe("disputed");
    expect(register.edges.find((edge) => edge.edgeRef === "edge-027").factualVerification.status)
      .toBe("disputed");
    expect(register.edges.find((edge) => edge.edgeRef === "edge-027").semanticDisposition)
      .toBe("unresolved");
    expect(register.edges.find((edge) => edge.edgeRef === "edge-027").semanticReview.status)
      .toBe("needs_review");
    expect(register.edges.find((edge) => edge.edgeRef === "edge-045").semanticReview.status)
      .toBe("needs_review");
    expect(register.edges.find((edge) => edge.edgeRef === "edge-011").factualVerification.status)
      .toBe("needs_verification");
    expect(register.edges.find((edge) => edge.edgeRef === "edge-029").factualVerification.status)
      .toBe("verified");
    expect(register.edges.find((edge) => edge.edgeRef === "edge-029").semanticReview.status)
      .toBe("needs_review");
    expect(register.edges.find((edge) => edge.edgeRef === "edge-029").factualVerification.evidence)
      .not.toContainEqual({ id: "evidence-029", sourceType: "corroborated_secondary" });
    expect(register.edges.find((edge) => edge.edgeRef === "edge-049").factualVerification.status)
      .toBe("needs_verification");
    expect(register.edges.find((edge) => edge.edgeRef === "edge-049").semanticDisposition)
      .toBe("unresolved");
    expect(register.edges.find((edge) => edge.edgeRef === "edge-049").semanticReview.status)
      .toBe("needs_review");
    expect(register.edges.find((edge) => edge.edgeRef === "edge-031").factualVerification.evidence)
      .toContainEqual({ id: "evidence-044", sourceType: "corroborated_secondary" });
    expect(register.edges.find((edge) => edge.edgeRef === "edge-011").semanticReview.status)
      .toBe("needs_review");
    for (const edge of register.edges) {
      expect(edge.spoilerReview.status).toBe("not_reviewed");
      expect(edge.spoilerReview.visibilityRequirement).toBeNull();
    }
  });

  it("keeps factual status totals and evidence gaps explicit", () => {
    expect(register.edges.filter((edge) => edge.factualVerification.status === "verified")).toHaveLength(42);
    expect(register.edges.filter((edge) => edge.factualVerification.status === "needs_verification")).toHaveLength(8);
    expect(register.edges.filter((edge) => edge.factualVerification.status === "disputed")).toHaveLength(2);
    const noEvidence = register.edges.filter((item) => item.factualVerification.evidence.length === 0);
    expect(noEvidence.map((edge) => edge.edgeRef)).toEqual([
      "edge-021", "edge-033", "edge-036", "edge-037", "edge-042", "edge-049", "edge-051",
    ]);
    for (const edge of noEvidence) {
      expect(edge.factualVerification.status).toBe("needs_verification");
      expect(edge.semanticDisposition).toBe("unresolved");
    }
    expect(register.edges.filter((edge) => edge.semanticReview?.status === "needs_review")).toHaveLength(5);
  });

  it("does not treat shared general guidance as edge-specific evidence", () => {
    const sharedIds = new Set(register.sharedContextSources.map((source) => source.id));
    expect(sharedIds.has("evidence-029")).toBe(true);
    expect(evidenceById.has("evidence-029")).toBe(false);
    expect(register.edgeEvidenceSources.find((source) => source.id === "evidence-024").url)
      .toBe("https://wob.coppermind.net/events/475-fanx-2021/");
    expect(register.edgeEvidenceSources.find((source) => source.id === "evidence-025").url)
      .toBe("https://wob.coppermind.net/events/175-oathbringer-houston-signing/");
    for (const edge of register.edges) {
      expect(edge.factualVerification.evidence.every((item) => !sharedIds.has(item.id))).toBe(true);
    }
  });
});
