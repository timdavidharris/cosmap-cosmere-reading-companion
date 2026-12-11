# CosMap spoiler-protection policy

**Status: Approved by the maintainer on 2026-12-08; canonical policy and standing acceptance requirement for all releases.**  
**Scope:** Canonical product, data, and engineering policy for accidental-spoiler protection.  
**Machine-readable companion:** [SPOILER_VISIBILITY_MATRIX.json](SPOILER_VISIBILITY_MATRIX.json)  
**Decision authority:** Maintainer approval is required for changes to this policy, its visibility vocabulary, and its exceptions.

This document is the single authoritative source for spoiler-protection rules. Other agent and architecture documents must link here rather than restating field thresholds or independent rules. The companion JSON matrix expresses the policy in a form suitable for validation and automated tests. If prose and matrix conflict, the policy is incomplete: do not guess; fail closed and request correction.

## 1. Purpose and product promise

CosMap helps readers navigate the Cosmere, understand safe reading prerequisites, discover useful reading paths, and track progress. It must protect total newcomers from accidental spoilers during ordinary use while preserving genuinely useful, spoiler-safe guidance.

Use **spoiler-safe**, not **spoiler-free**. The policy is not a guarantee against deliberate inspection. The complete catalog is delivered to the browser, so this is a presentation and accidental-disclosure safeguard, not a confidentiality or security boundary. Never claim that hidden catalog values are secret from a technically determined user.

**Repository representation is not the protection boundary.** The canonical catalog and supporting code/JSON may contain spoiler-bearing values, relationships, classifications, and structured source mappings where the application needs them. They do not need to be obfuscated or concealed from repository readers. The requirement is that the web app withhold unauthorized values across its reader-facing surfaces until the policy permits disclosure. Keep narrative spoiler explanations and source excerpts out of routine development communication and review artifacts; do not add complexity solely to make public repository data appear secret.

Suggested low-prominence reader-facing wording:

> CosMap is designed to be spoiler-safe. If you encounter a spoiler, please report it through User Settings → Feedback.

A report is a signal for review, not evidence that all unreported content is safe.

## 2. Core authorization rule

A catalog value or derived signal may be exposed only when its explicit classification, review state, and visibility requirement all authorize that disclosure for the reader's validated completion state.

Apply the most restrictive applicable rule across the value, its containing record, its relationships, and the surface that presents it.

- **Readiness is not spoiler authorization.** Ready/unlocked status, prerequisite satisfaction, ownership, availability, publication order, chronology, series membership, recommendation grouping, and browse order do not independently authorize protected metadata.
- **Completion is explicit.** A work is complete for spoiler evaluation only when the reader has explicitly marked it read, or a supported import has been validated as an explicit completion record.
- **No inferred completion.** Do not infer completion from reading order, elapsed time, ownership, library presence, prerequisites, or another work's completion.
- **Fail closed.** Missing, unknown, unclassified, malformed, disputed, insufficiently reviewed, or evaluation-error cases do not authorize disclosure.
- **Revoke promptly.** When a work is unmarked as read, recalculate visibility and remove any value or derived signal whose requirements are no longer met.
- **No early-reveal bypass.** There is no global spoiler opt-in or user override that bypasses this policy. The runtime must not treat an override flag as authorization.

The policy uses work-completion milestones only. It does not define chapter, section, page, or partial-progress thresholds.

## 3. Completion-state contract

The policy evaluator receives a validated set of completed work IDs.

1. An explicit reader completion record counts even when prerequisite works are not complete. This preserves deliberate out-of-order reading.
2. Started, in-progress, up-next, ready, unlocked, or prerequisite-satisfied states do not count as completion.
3. An imported completion counts only when a supported import explicitly represents completion and the import has been validated. Ownership, purchase, availability, or presence in a library is insufficient.
4. Unknown work IDs, malformed progress structures, ambiguous imports, and conflicting/unvalidated records must not grant visibility. If the completion input itself is malformed, evaluate as no completed works.
5. Unmarking completion immediately revokes access derived from that completion, including character lists and relationships.

A field may require completion of its owning work, completion of all required prerequisites, or completion of a specifically enumerated set of works. Every work in an all-of requirement must be complete. Do not introduce implicit OR behavior: if a policy intends an alternative, enumerate and approve that alternative explicitly.

## 4. Classification model

Every current and future work field, metadata item, relationship, collection field, editorial string, and derived disclosure must have an explicit classification before it is exposed.

Classification considers both:
- **Information category:** what the value communicates (for example, bibliographic metadata, reading guidance, character information, or a cross-work connection).
- **Reveal point:** when a newcomer can safely know it without confirming or hinting at unreached information.

A field name or data type does not establish safety. Titles, labels, identifiers, counts, ordering, grouping, relationship existence, link targets, filter options, and the presence of a control may all disclose information.

The default for new, unknown, or unreviewed content is hidden. An explicit `always` requirement is permitted only after the individual value or rule has been reviewed as safe for a total newcomer. Do not bulk-mark an entire category safe based only on its technical shape.

### Visibility vocabulary

The matrix defines the normative vocabulary:

- `always`: visible only when the value has an explicit, current safe-review approval. This is not an implicit default.
- `after_required_prerequisites`: visible only after every required prerequisite of the owning work is complete. The prerequisite set must be present, valid, and non-empty; an empty or malformed set does not authorize disclosure. Use only for individually approved, spoiler-neutral reading guidance; it does not unlock the target work's detailed metadata.
- `after_completion`: visible only after the owning work is explicitly complete.
- `after_all_works_completed`: visible only after every work ID explicitly listed in the rule is complete. The required-work list must be present, valid, and non-empty; an empty or malformed list does not authorize disclosure.

No other visibility type is valid for new policy metadata. In particular, legacy OR-style or unknown thresholds must not be interpreted permissively. The current implementation's legacy `after_prerequisites_or_completion` behavior is not a normative policy rule and must not be used for new classifications; any migration or removal is implementation work after this specification is approved.

A rule may add a stricter requirement at the individual-value level. The effective requirement is the strictest combination of all applicable rules.

## 5. Independent content-review lifecycle

Factual verification and spoiler review are separate, mandatory review dimensions for every individual claim or metadata entry. They answer different questions and must never be inferred from one another. Record both dimensions on the smallest practical claim/entry, not only on the containing work or record.

### Factual verification status

Use exactly one of these values:

- `draft`: newly authored or not yet submitted for evidence review.
- `needs_verification`: a claim exists but its evidence has not been adequately checked.
- `verified`: the claim is supported by appropriate recorded evidence, with source type and any relevant uncertainty documented.
- `disputed`: credible sources conflict or the claim's accuracy is challenged; it is not eligible for exposure.

### Spoiler review status

Use exactly one of these values:

- `not_reviewed`: no spoiler-safety review has been completed.
- `needs_review`: review is pending, incomplete, or must be repeated.
- `approved`: the exact current content has been reviewed and an explicit visibility requirement has been approved.
- `rejected`: the content is not approved for exposure under the current policy.

A spoiler approval must identify the actual visibility threshold from the normative vocabulary in this policy and matrix. A generic “safe” flag, category-level assumption, factual verification, or approval of a containing record is insufficient.

### Defaults, eligibility, and invalidation

- New or changed content defaults to factual status `draft` (or `needs_verification` when an existing claim is awaiting evidence review) and spoiler status `not_reviewed` (or `needs_review` when an existing item is awaiting review). Neither default authorizes exposure.
- Exposure requires all of: factual status `verified`, spoiler status `approved`, and an explicit, valid visibility requirement whose reader-progress conditions are satisfied. All applicable stricter requirements continue to apply.
- Missing, unknown, malformed, disputed, rejected, stale, or otherwise incomplete status or visibility metadata fails closed. Do not infer a status from a neighboring field, source note, work-level flag, or previous approval.
- A change to the claim/value or its meaning invalidates both factual verification and spoiler approval until re-reviewed. A change to supporting evidence invalidates factual verification; a change to wording, context, audience, reveal point, or visibility requirement invalidates spoiler approval. If the impact is uncertain, invalidate both.
- Review approval is scoped to the exact claim/entry and reviewed content version. Editing one entry must not silently preserve approval for a sibling entry or the entire record.
- Factual verification must never imply spoiler approval; spoiler approval must never imply factual verification. Confidence scores, source quality, and provenance do not override either status.
- Validation must reject unsupported status values and incomplete status/visibility combinations. The central access evaluator must fail closed on any missing or invalid lifecycle metadata.

Neutral synthetic example (illustrative only):

```json
{
  "claim": "A neutral placeholder statement.",
  "factualReview": {
    "status": "verified",
    "sources": ["https://example.invalid/source"],
    "reviewedAt": "2026-01-01"
  },
  "spoilerReview": {
    "status": "approved",
    "visibility": { "type": "always" },
    "reviewedAt": "2026-01-02"
  }
}
```

The example demonstrates separate records only; it does not authorize any real catalog entry or replace the full provenance schema.

## 6. Field and information-category rules

The authoritative field-level recommendations and required review flags are enumerated in the companion matrix. The following principles govern those entries:

- Internal IDs and provenance fields are not reader-facing content. Do not expose them as labels or use them as suggestive placeholders.
- Work titles and bibliographic/navigation metadata may be shown only when explicitly reviewed and marked safe. Do not assume that every title, series label, world/system label, date, format, duration, or ordering value is safe in every context.
- Vibe copy, mood/tags, teaser text, unlock hints, recommendation text, and editorial explanations are content, not harmless decoration. Keep them hidden unless the exact text has been reviewed and its visibility requirement is satisfied.
- Existing spoiler-bearing descriptions must not be split, redacted, paraphrased, or repurposed as teasers. A pre-completion teaser must be newly authored, vague, newcomer-friendly, contain no character names or plot-sensitive details, and receive explicit safe review.
- Character names, descriptions, identities, roles, appearances, and relationships are protected. Do not substitute suggestive placeholders.
- Measurement and bibliographic facts must be classified individually. Their apparent factual or numeric form does not make them spoiler-safe.
- Provenance, verification status, and internal confidence information support review and must not be repurposed as reader-facing content.

## 7. Character information and completed-work reference

Character information is protected unless its own explicit requirement is met.

**Narrow approved allowance:** once a reader marks a work as read, CosMap may show the names of that work's main characters in that work's character list.

- Before that specific work is marked read, its main-character names remain hidden.
- The list is scoped to the completed work; it does not unlock a global character directory.
- Completing one work does not reveal that character's details or appearances in other unread works.
- An individual character entry may require a stricter threshold than the containing work; the stricter requirement wins.
- Unmarking the work as read revokes the list and any dependent visibility.
- Do not reveal a name or a suggestive substitute such as “mysterious figure” or “unknown POV” before authorization.

## 8. Relationships, prerequisites, and reading guidance

Treat every relationship type and every individual edge as potentially spoiler-bearing. The existence of an edge, its type, label, count, grouping, direction, link, jump target, and navigation affordance are all disclosures that require classification.

### 8.1 Required prerequisites

**Grandfathered existing display:** The exact prerequisite-title and card-link information already shown in CosMap's **“Requires Groundwork From”** display is explicitly approved as safe to retain and display as-is. This is the narrow exception approved in the canonical-baseline decisions recorded under #59 and integrated in PR #64. Continued display of those existing values does not require a new per-edge spoiler review.

The exception is limited to the existing information already displayed in that surface. It does not approve new or changed prerequisite edges or additional relationship disclosures; those require individual factual verification, spoiler review, and an explicit visibility requirement. It also does not determine whether an edge should continue to affect reading readiness. The displayed title/link allowance and the edge's readiness semantics are separate decisions: every edge's readiness role remains subject to the relationship review and migration work coordinated under #32/#33.

The approved link navigates only to the prerequisite work's card. It does not authorize detailed metadata about that work, nor does it authorize other relationship labels, counts, groupings, or derived disclosures.

### 8.2 “Why wait?” and spoiler-safe guidance

Preserve the useful “Why wait?” experience, including when the reader has completed no works, provided the exact content is reviewed and approved:

- Show approved prerequisite work names as links.
- Explain in broad, generic, spoiler-neutral language why completing groundwork first may make a later work more rewarding.
- Keep navigation to the prerequisite work's card.
- Do not explain the plot reason behind a prerequisite or imply a protected identity, appearance, event, outcome, or connection.

CosMap should actively support multiple valid reading paths where they exist. Recommendations and hints may describe broad themes, context, or the general value of preparation only when the exact wording and its existence have been reviewed for the reader's current progress. Do not imply one universally correct order when multiple paths are valid.

### 8.3 Other relationship types

Recommended-context, related-work, derived-from, chronology, series, publication-containment, and future relationship types do not inherit the prerequisite allowance. Each edge and each associated label or target must have an explicit review and visibility requirement. Hidden edges must be omitted from all derived outputs.

A recommendation label does not make a relationship safe. A relationship must not be inferred from series membership, publication order, chronology, or recommendation grouping alone.

## 9. Derived disclosures and complete surface coverage

A protected value remains protected when transformed, indexed, summarized, counted, sorted, grouped, linked, cached, or exposed through assistive technology.

Apply the same authorization decision to:
- cards, tables, detail views, lists, indexes, quick shelves, and empty states;
- search indexes, suggestions, filters, facets, sort choices, result counts, and mood/group aggregations;
- relationship labels, links, navigation targets, tooltips, popovers, dialogs, and recommendation explanations;
- accessible names, descriptions, focus order, and other assistive output;
- DOM text and attributes, page titles, metadata, URLs, browser storage, and caches;
- analytics, logs, diagnostics, errors, screenshots, exports, shares, and future integrations.

Do not merely hide a visible snippet while leaving protected text searchable. Exclude unauthorized values before matching, filtering, sorting, aggregation, or rendering. Counts, ordering, grouping, empty-state differences, and control presence must be evaluated as possible indirect disclosures.

## 10. Enforcement and fail-closed contract

The central policy-aware catalog access boundary is the sole authorization point for catalog values and relationships.

- UI modules and derived-data modules must not read protected raw catalog fields directly.
- Rendering, search, filters, mood grouping, sorting, navigation, accessibility output, and future consumers must use policy-authorized data.
- The evaluator must validate the policy shape, supported visibility type, required work IDs, completion input, and review approval before returning a value.
- Unknown fields, unknown relationship types, missing classifications, malformed requirements, invalid references, unreviewed values, and evaluation exceptions fail closed.
- A failure must not fall back to raw values or a less restrictive legacy path.
- Readiness calculation and spoiler authorization remain separate concerns.
- The full catalog remains client-delivered. Do not describe this boundary as access control or confidentiality.

Any architecture change that removes protected metadata from the public client payload requires a separately scoped and approved decision.

## 11. Testing and release requirements

All tests and verification artifacts use synthetic, fictional sentinel values only. Do not use real plot-sensitive material in fixtures, test names, test output, diagnostics, screenshots, logs, commits, documentation, or GitHub artifacts.

Automated tests must cover the policy vocabulary, classification defaults, safe-review requirements, completion transitions, multi-work thresholds, relationship exceptions, revocation, malformed inputs, and all relevant disclosure surfaces. Assert absence of protected sentinels from rendered output, search/filter results, counts and grouping, accessibility output, DOM attributes, navigation targets, and other derived paths.

Every confirmed leak fix requires a targeted synthetic regression test. Every new or changed field, relationship type, policy rule, access path, or reader-facing feature requires relevant spoiler tests. CI must fail if a protected sentinel appears through an unauthorized path.

Treat spoiler protection as a standing acceptance requirement, not a blanket release train for every catalog improvement. Independently safe features may ship when their own acceptance criteria and the policy checks relevant to their data and disclosure surfaces pass. They do not need to wait for unrelated audits or completion of the entire candidate catalog migration. Do not weaken any policy requirement or expose unreviewed information to accelerate delivery.

Apply stronger gates in proportion to the protection boundary changed:
- Low-risk metadata still requires appropriate factual provenance, explicit classification/review state, correct visibility, and relevant surface tests.
- Character and cross-work disclosures require individual factual and spoiler approvals and the applicable completion/visibility authorization.
- Relationship changes require relevant edge-level review and must preserve the separation between readiness and disclosure.
- Shared access-boundary or policy changes require broad regression coverage, including indirect and derived disclosure paths.
- Bulk candidate migration or activation requires migration validation, fail-closed treatment of unresolved records, cross-surface verification, and explicit maintainer approval.

Do not merge a large integration branch wholesale merely because its checks pass. Identify dependencies and promote only scoped, reviewed changes. The candidate baseline remains inactive until a separately reviewed cutover decision. Any merge to `main`, candidate activation, production deployment, or release still requires the applicable explicit maintainer approval.

## 12. Review, confidence, and maintenance

Use assistant-led first-pass review for content classification, following the project's data-verification guidance. Uncertain, disputed, or insufficiently supported content stays hidden. The maintainer approves policy, process, and risk tolerance; the maintainer is not expected to perform lore-level classification.

The maintainer approved this prose policy and its companion matrix together on 2026-12-08, as recorded in issue #48. The policy and matrix remain authoritative. Completion of the entire implementation/candidate rollout is not a prerequisite for unrelated independently safe features. Release approval is scoped to the change being shipped. The remaining protection-system work and stronger gates are:
1. Every current catalog field and relationship type has a documented classification rule or remains hidden by default.
2. The structural catalog/access-path audit is complete, with confirmed gaps assigned focused follow-up work (the read-only audit was integrated in PR #61).
3. The central access boundary and its fail-closed behavior are implemented and verified through the focused phase work.
4. The synthetic cross-surface test matrix passes, with no known unresolved unauthorized disclosures.
5. Existing approved behavior, including the grandfathered “Requires Groundwork From” display, “Why wait?” guidance, and the scoped completed-work character list, is accounted for.
6. The maintainer explicitly approves the final integration PR from the coordinated feature branch into `main`.

Describe the result as spoiler-safe, not perfectly spoiler-proof. A passing test suite is evidence against tested leak classes, not proof that all editorial classification is infallible.

This policy applies to all current and future catalog content. Changes require explicit maintainer review and approval. Duplicated agent guidance must link to this document and must not maintain conflicting thresholds or exceptions.
