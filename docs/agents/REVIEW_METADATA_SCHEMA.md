# Claim and relationship review metadata schema

**Status:** Implementation contract for issue #65, aligned with the approved lifecycle in #57 and the canonical policy in [SPOILER_POLICY.md](SPOILER_POLICY.md).  
**Runtime implementation:** `src/lib/review.js`  
**Validation:** `src/lib/catalogValidation.js`  
**Visibility evaluation:** `src/lib/visibility.js`

This document records the runtime shape used for individual catalog claims. It does not classify or approve any current catalog value, change an approved visibility threshold, or replace the policy and machine-readable matrix.

## 1. Contract boundaries

A review envelope belongs to the smallest practical independently reviewable value:

- a reader-facing work metadata claim;
- an individual measurement entry;
- an individual relationship edge; or
- an individual collection-membership edge.

A work-level or collection-level approval does not approve sibling claims. A relationship edge is reviewed as the complete typed edge value, not merely as a relationship category.

Each claim has a value, an explicit context (or `null`), and two independent review dimensions. Factual verification never implies spoiler approval, and spoiler approval never implies factual verification.

## 2. Runtime shape

The runtime claim shape is:

```json
{
  "value": "SYNTHETIC_VALUE",
  "context": { "surface": "synthetic-card" },
  "review": {
    "factualVerification": {
      "status": "verified",
      "evidence": [
        { "id": "synthetic-evidence-1", "sourceType": "official" }
      ],
      "reviewedValue": "SYNTHETIC_VALUE",
      "reviewedEvidence": [
        { "id": "synthetic-evidence-1", "sourceType": "official" }
      ],
      "reviewedAt": "2026-12-09",
      "uncertainty": null,
      "reviewedUncertainty": null
    },
    "spoilerReview": {
      "status": "approved",
      "visibilityRequirement": {
        "type": "after_completion",
        "workId": "synthetic-work"
      },
      "reviewedAt": "2026-12-09",
      "reviewedValue": "SYNTHETIC_VALUE",
      "reviewedContext": { "surface": "synthetic-card" },
      "reviewedVisibilityRequirement": {
        "type": "after_completion",
        "workId": "synthetic-work"
      }
    }
  }
}
```

All `reviewed*` values are snapshots of the exact inputs that were approved. An approval is current only while its snapshots match the live claim, evidence, context, and visibility requirement.

### Claim envelope

| Property | Contract |
|---|---|
| `value` | Required; the exact claim or typed relationship value. Must not be `undefined`. |
| `context` | Required property; an object describing review context or `null` when no additional context applies. |
| `review` | Required object containing both review dimensions. |

### Factual verification

Allowed statuses: `draft`, `needs_verification`, `verified`, `disputed`.

| Property | Contract |
|---|---|
| `status` | One factual-verification status. |
| `evidence` | Array of evidence references. Each entry has a unique, non-empty `id` and `sourceType`. |
| `sourceType` | One of `official`, `corroborated_secondary`, `editorial_guidance`. |
| `reviewedValue` | Exact value snapshot at factual approval. |
| `reviewedEvidence` | Exact evidence-reference snapshot at factual approval. |
| `reviewedAt` | Valid calendar date in `YYYY-MM-DD` form. |
| `uncertainty` | Non-empty explanatory string or `null`. |
| `reviewedUncertainty` | Exact uncertainty snapshot at factual approval. |

A `verified` claim requires at least one evidence reference and matching value, evidence, uncertainty, and date snapshots. Evidence IDs are references, not source excerpts. The envelope validator checks their shape and per-claim uniqueness; it does not establish source quality or independently retrieve source material. Source details and access dates belong in the associated evidence record/research workflow, not in reader-facing metadata.

### Spoiler review

Allowed statuses: `not_reviewed`, `needs_review`, `approved`, `rejected`.

| Property | Contract |
|---|---|
| `status` | One spoiler-review status. |
| `visibilityRequirement` | Explicit policy visibility object; required for approval. |
| `reviewedAt` | Valid calendar date in `YYYY-MM-DD` form; required for approval. |
| `reviewedValue` | Exact value snapshot at spoiler approval. |
| `reviewedContext` | Exact context snapshot at spoiler approval. |
| `reviewedVisibilityRequirement` | Exact visibility snapshot at spoiler approval. |

Allowed visibility types are exactly:

- `always`
- `after_required_prerequisites`
- `after_completion`
- `after_all_works_completed`

`after_completion` requires a non-empty `workId`. `after_all_works_completed` requires a non-empty `requiredWorkIds` array. Those IDs must resolve to known works during catalog validation and runtime evaluation. `after_required_prerequisites` uses the owning work's validated, non-empty required-prerequisite set. `always` still requires explicit approval of the exact current claim.

The legacy `after_prerequisites_or_completion` value is not valid.

## 3. Eligibility and safe defaults

A claim is eligible for visibility evaluation only when:

1. its envelope is structurally valid;
2. factual status is `verified`;
3. spoiler status is `approved`;
4. the factual and spoiler snapshots match the current claim; and
5. the explicit visibility requirement is satisfied by validated reader completion history.

The visibility evaluator then applies the approved policy. It does not infer completion from readiness, ownership, order, or prerequisite satisfaction.

New claims receive `draft` factual status and `not_reviewed` spoiler status, with no visibility requirement or approval snapshots. Legacy raw values normalized at the runtime boundary receive the same ineligible defaults. Missing, malformed, unknown, stale, disputed, rejected, or incomplete state denies exposure.

## 4. Relationship and measurement claims

A relationship edge's claim value is the pair `{ "targetId": "...", "type": "..." }`; its `context` and `review` are stored on that edge. Changing either endpoint or its type changes the reviewed value and invalidates both dimensions. Each edge is independently reviewed.

Each page-count or audio-measurement entry is also a claim envelope. The measurement object is the claim value; edition/context information that affects interpretation must be included in the value or context snapshot.

Collection membership is represented as individually reviewed work-reference claims. Collection title handling remains governed by the separately approved baseline exception and does not authorize membership disclosure.

## 5. Invalidation rules

Use `invalidateReview(claim, change)` when a known change is made:

| Change | Factual verification | Spoiler review |
|---|---|---|
| `content` or unknown change | Reset to `draft`; clear approval snapshots | Reset to `not_reviewed`; clear visibility and approval snapshots |
| `evidence` | Set to `needs_verification`; clear factual approval snapshots | Preserve spoiler review; claim remains ineligible until factual review is restored |
| `context` or `visibility` | Preserve factual review | Set to `needs_review`; clear visibility and spoiler approval snapshots |

If the impact of a change is uncertain, use the content/unknown path so both dimensions are invalidated. Re-review must record new snapshots and dates before exposure can resume.

## 6. Non-goals

This schema does not:

- approve any current catalog content;
- decide the factual status or visibility of any individual field or edge;
- change the approved visibility vocabulary or exceptions;
- replace readiness or prerequisite semantics owned by the coordinated #32/#33 work;
- expose evidence, review state, or internal context to readers; or
- provide confidentiality for data delivered to the browser.

All examples use synthetic identifiers and values. Do not add real lore, source excerpts, or work-specific spoiler rationale to this document or related tests.
