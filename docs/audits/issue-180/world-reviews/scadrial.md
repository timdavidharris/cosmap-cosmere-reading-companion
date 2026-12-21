# Issue #180 — Scadrial Relationship Review

**Status:** Not started  
**World assignment:** `Scadrial` (`legacyWorld` in the canonical catalog)  
**Source catalog:** `src/data/works.json` on `main`  
**Purpose:** Review every catalog relationship involving works assigned to Scadrial, one world at a time. This is an internal review artifact; entries in the catalog are candidates for review, not automatically approved decisions.

## Review principles

- Review relationships by narrative world, but do not assume that sharing a world creates a prerequisite.
- Evaluate each relationship on its own evidence and reader-facing necessity.
- Keep the relationship types distinct:
  - `required_prerequisite`: genuinely required groundwork; affects readiness and completion eligibility.
  - `recommended_context`: useful optional context; never blocks access or progress.
  - `related_work`: informational connection with no implied reading order.
  - `remove`: no relationship should remain.
- A Short Story or Essay must never be the target of `required_prerequisite`.
- Do not treat current catalog relationships as approved merely because they exist.
- Preserve uncertainty. Mark ambiguous or insufficiently supported decisions `needs_review`.
- Record reader-facing rationale without describing plot reveals in ordinary coordination. This file is an authorized internal research artifact and may contain spoilers only where needed to substantiate a decision.

## Work inventory

This inventory defines the coverage for this world. Review every work, including short stories, essays, and novellas.

| Work ID | Work | Form | Series | Review status |
|---|---|---|---|---|
| `final-empire` | Mistborn: The Final Empire | Novel | Mistborn Era 1 #1 | not_started |
| `well-of-ascension` | The Well of Ascension | Novel | Mistborn Era 1 #2 | not_started |
| `hero-of-ages` | The Hero of Ages | Novel | Mistborn Era 1 #3 | not_started |
| `secret-history` | Mistborn: Secret History | Novella | Mistborn Era 1 | not_started |
| `eleventh-metal` | The Eleventh Metal | Short Story | Mistborn Era 1 | not_started |
| `scadrial-essay` | The Scadrian System Essay | Essay | — | not_started |
| `alloy-of-law` | The Alloy of Law | Novel | Mistborn Era 2 #1 | not_started |
| `allomancer-jak` | Allomancer Jak and the Pits of Eltania | Short Story | Mistborn Era 2 | not_started |
| `shadows-of-self` | Shadows of Self | Novel | Mistborn Era 2 #2 | not_started |
| `bands-of-mourning` | The Bands of Mourning | Novel | Mistborn Era 2 #3 | not_started |
| `lost-metal` | The Lost Metal | Novel | Mistborn Era 2 #4 | not_started |

## Relationship review

Inspect the current `relationships` entries for every work above, including relationships whose target belongs to another world. Add one row per existing or proposed edge. Do not silently omit an existing edge; give it an explicit disposition.

| Source work ID | Target work ID | Current type | Proposed type / disposition | Status | Evidence and rationale |
|---|---|---|---|---|---|
|  |  |  |  | not_started |  |

Allowed review statuses: `not_started`, `in_progress`, `verified`, `needs_review`, `not_applicable`.

## Decisions

Record only decisions reached during this world review. Distinguish approved decisions from proposals and unresolved questions.

| Source work ID | Target work ID | Decision | Approval status | Rationale / evidence reference |
|---|---|---|---|---|
|  |  |  | proposed / approved / rejected / needs_review |  |

## Evidence log

For each consequential prerequisite claim, record the actual finding, source URL, specific section or locator, date checked, source class, and uncertainty. Prefer official author/publisher sources; use Coppermind and other secondary sources for corroboration and carefully scoped context.

| Claim / edge | Finding | Source URL | Section / locator | Date checked | Source class | Uncertainty |
|---|---|---|---|---|---|---|
|  |  |  |  |  |  |  |

## Open questions

- [ ] Identify and review every current relationship edge involving this world's works.
- [ ] Check for candidate relationships from works on other worlds that target this world's works.
- [ ] Verify proposed required prerequisites against the repository's source hierarchy.
- [ ] Confirm no Short Story or Essay is a `required_prerequisite` target.
- [ ] Record an explicit disposition for every existing edge.
- [ ] Reconcile approved decisions with the master issue #180 inventory before implementation.

## Handoff notes

Add concise notes for cross-world dependencies that should be reviewed in the relevant world's file as well. Avoid duplicating the decision record; link to the canonical decision entry when one exists.
