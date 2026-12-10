import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { WORKS, getWorkMetadataValue, getVisibleWorkPrerequisites } from "../src/lib/catalog.js";

const candidateUrl = new URL("../src/data/candidates/issue-66-candidate.json", import.meta.url);

describe("issue 66 isolated candidate baseline", () => {
  it("records all field categories and all 52 relationship edges with explicit dispositions", async () => {
    const candidate = JSON.parse(await readFile(fileURLToPath(candidateUrl), "utf8"));
    expect(candidate.fieldDispositions).toHaveLength(20);
    expect(new Set(candidate.fieldDispositions.map(({ field }) => field)).size).toBe(20);
    expect(candidate.relationshipDispositions).toHaveLength(52);
    expect(candidate.relationshipDispositions.map(({ ref }) => ref)).toEqual(
      Array.from({ length: 52 }, (_, index) => `edge-${String(index + 1).padStart(3, "0")}`),
    );
    expect(candidate.relationshipDispositions.every(({ disposition }) => disposition === "defer")).toBe(true);
    expect(candidate.fieldDispositions.find(({ field }) => field === "vibe").disposition).toBe("remove");
    expect(candidate.fieldDispositions.find(({ field }) => field === "crossovers").disposition).toBe("remove");
    expect(candidate.fieldDispositions.find(({ field }) => field === "title").disposition).toBe("retain");
    expect(candidate.fieldDispositions.find(({ field }) => field === "legacyWorld").disposition).toBe("revise");
  });

  it("preserves every stable work identity exactly once without activating the candidate", async () => {
    const candidate = JSON.parse(await readFile(fileURLToPath(candidateUrl), "utf8"));
    expect(candidate.status).toBe("isolated_candidate_not_active");
    expect(candidate.eligibility).toMatchObject({
      default: "deny",
      unlistedClaims: "deny",
      unlistedRelationships: "deny",
      readinessSemantics: "not_authorized",
      runtimeExposure: false,
    });
    const ids = candidate.works.map(({ id }) => id);
    expect(ids).toEqual(WORKS.map(({ id }) => id));
    expect(new Set(ids).size).toBe(WORKS.length);
    expect(candidate.sourceCatalog.workCount).toBe(WORKS.length);
  });

  it("carries only the exact policy-authorized baseline claims and prerequisite display", async () => {
    const candidate = JSON.parse(await readFile(fileURLToPath(candidateUrl), "utf8"));
    for (const entry of candidate.works) {
      expect(Object.keys(entry).sort()).toEqual(["claims", "eligibility", "id", "prerequisiteDisplay"]);
      expect(entry.claims.title).toEqual({
        value: getWorkMetadataValue(entry.id, "title"),
        disposition: "grandfathered_safe_as_is",
        authorization: "exact_existing_value",
      });
      const approvedSystem = getWorkMetadataValue(entry.id, "world");
      if (approvedSystem === undefined) expect(entry.claims).not.toHaveProperty("planetarySystem");
      else expect(entry.claims.planetarySystem.value).toBe(approvedSystem);
      expect(entry.prerequisiteDisplay).toEqual(
        getVisibleWorkPrerequisites(entry.id).map(({ id: targetWorkId, title: targetTitle }) => ({
          targetWorkId,
          targetTitle,
          disposition: "grandfathered_existing_display_only",
        })),
      );
      expect(entry.eligibility).toEqual({
        unlistedClaims: "deny",
        unlistedRelationships: "deny",
        readinessSemantics: "deferred",
      });
    }
  });

  it("does not contain legacy descriptions or deferred metadata values", async () => {
    const candidate = JSON.parse(await readFile(fileURLToPath(candidateUrl), "utf8"));
    expect(candidate.deferredFieldCategories).toContain("vibe");
    expect(candidate.deferredFieldCategories).toContain("crossovers");
    for (const entry of candidate.works) {
      expect(Object.keys(entry.claims)).toEqual(
        expect.arrayContaining(["title"]),
      );
      expect(entry.claims).not.toHaveProperty("vibe");
      expect(entry.claims).not.toHaveProperty("crossovers");
      expect(entry).not.toHaveProperty("relationships");
      expect(entry).not.toHaveProperty("description");
    }
  });
});
