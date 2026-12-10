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
- an individual character-list entry (nested inside the containing list claim);
- an individual relationship edge; or
- an individual collection-membership edge.

A work-level or collection-level approval does not approve sibling claims. A relationship edge is reviewed as the complete typed edge value, not merely as a relationship category.

Each claim has a value, an explicit context (or `null`), and two independent review dimensions. Factual verification never implies spoiler approval, and spoiler approval never implies factual verification.

The character-list field has two authorization layers: the containing list claim and each individual entry claim. Both must be eligible and both visibility requirements must be satisfied. This combines requirements with AND semantics; an entry-level requirement can only narrow disclosure, never broaden it. Legacy raw entries are normalized into default-deny claims and are not exposed until individually reviewed.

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

## 4. Central catalog access boundary

`src/lib/catalog.js` is the sole runtime authority for reader-facing catalog values and relationship disclosures.

- Public `WORKS`, `BOOKS`, `WORK_MAP`, and `BOOK_MAP` exports expose stable identity only; they do not expose the source records or protected candidate fields.
- Consumers request individual values through `getWorkMetadataValue`, complete safe projections through `getWorkById`, approved edges through `getWorkRelationships` / `getVisibleWorkRelationships`, and prerequisite title/link disclosures through `getVisibleWorkPrerequisites`.
- The lower-level visibility module exposes only a boolean predicate. The value-returning helper is private to `catalog.js`; consumers cannot use it to return raw fields without review eligibility.
- Collection titles are returned only when represented by a structurally valid, current claim envelope whose factual and spoiler reviews are both eligible.
- Search, filter, sort, mood grouping, controls, cards, list rows, and quick-shelf rendering must consume these accessors. No consumer may fall back to raw catalog fields when an accessor returns no value.
- Readiness helpers (`getStatus`, `getRequiredPrerequisiteIds`, and progress summaries) remain separate from spoiler authorization. They must not be used as evidence that a protected claim is visible.

### Grandfathered baseline exceptions

The #59 safe-as-is exception applies only to the exact existing title and planetary-system values, the existing work-type values if present, collection titles already in the approved baseline, and the existing prerequisite title/card-link display. It is not a category-wide approval for future content.

The runtime keeps opaque fingerprints for the exact existing work title and only the legacy-world values within the approved planetary-system category, plus the exact existing prerequisite edges. Broader setting classifications remain deferred; no current work-type field or active collection dataset is grandfathered. The fingerprints are bound to the current catalog order and stable work IDs; a changed, inserted, or reordered value does not match and is denied. These fingerprints are integrity checks for the accidental-disclosure policy, not cryptographic protection or a confidentiality boundary. New or changed values must use the normal claim review lifecycle.

The prerequisite display exception returns only the target's approved title and card-link identity. It does not disclose target world/system metadata, other relationship labels, or readiness semantics. A new or changed prerequisite edge is shown only after its own current claim review and visibility requirement authorize it.

## 5. Character-entry claims

The `keyCharacters` field is a claim whose value is an array of individual claim envelopes. Each entry uses the standard claim shape documented above, with a string value and its own context, factual evidence/status, spoiler status, visibility requirement, and exact review snapshots.

The containing list claim and each entry claim are independently validated. The containing list requirement must include completion of its own work: either `after_completion` naming the owning work, or `after_all_works_completed` including the owning work (and any additional required works). A prerequisite-only, always-visible, or unrelated-work requirement cannot authorize the list. The catalog access boundary first requires the containing list claim to be eligible and visible, then filters entries through their own claim eligibility and visibility checks. Both conditions must pass. For example, an entry with `after_completion` for a second work remains hidden even when the containing list's `after_completion` requirement is met; it becomes visible only after both requirements are met. Unmarking either required completion revokes the corresponding disclosure immediately.

Raw legacy strings and malformed entries are wrapped in default-deny claims at the runtime boundary. The containing list's snapshot is compared against the ordered entry values, not nested review bookkeeping: adding the envelopes therefore preserves a still-current list-content approval, while every newly wrapped entry remains independently ineligible until its own approvals and visibility requirement are satisfied. A changed entry value invalidates the containing list snapshot as well as that entry's own snapshots. Strict catalog validation requires an envelope for every entry and validates each entry's referenced work IDs against the catalog.

## 6. Relationship and measurement claims

A relationship edge's claim value is the pair `{ "targetId": "...", "type": "..." }`; its `context` and `review` are stored on that edge. Changing either endpoint or its type changes the reviewed value and invalidates both dimensions. Each edge is independently reviewed.

Each page-count or audio-measurement entry is also a claim envelope. The measurement object is the claim value; edition/context information that affects interpretation must be included in the value or context snapshot.

Collection membership is represented as individually reviewed work-reference claims. Collection title handling remains governed by the separately approved baseline exception and does not authorize membership disclosure.

## 7. Invalidation rules

Use `invalidateReview(claim, change)` when a known change is made:

| Change | Factual verification | Spoiler review |
|---|---|---|
| `content` or unknown change | Reset to `draft`; clear approval snapshots | Reset to `not_reviewed`; clear visibility and approval snapshots |
| `evidence` | Set to `needs_verification`; clear factual approval snapshots | Preserve spoiler review; claim remains ineligible until factual review is restored |
| `context` or `visibility` | Preserve factual review | Set to `needs_review`; clear visibility and spoiler approval snapshots |

If the impact of a change is uncertain, use the content/unknown path so both dimensions are invalidated. Re-review must record new snapshots and dates before exposure can resume.

## 8. Non-goals

This schema does not:

- approve any current catalog content;
- decide the factual status or visibility of any individual field or edge;
- change the approved visibility vocabulary or exceptions;
- replace readiness or prerequisite semantics owned by the coordinated #32/#33 work;
- expose evidence, review state, or internal context to readers; or
- provide confidentiality for data delivered to the browser.

All examples use synthetic identifiers and values. Do not add real lore, source excerpts, or work-specific spoiler rationale to this document or related tests.
