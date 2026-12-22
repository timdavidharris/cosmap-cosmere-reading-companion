# Issue #180 — First of the Sun Relationship Review

**Status:** Not started  
**World assignment:** `First of the Sun` (`legacyWorld` in the canonical catalog)  
**Source catalog:** `src/data/works.json` on `main`  
**Purpose:** Review every catalog relationship involving works assigned to First of the Sun, one world at a time. This is an internal review artifact; entries in the catalog are candidates for review, not automatically approved decisions.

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
| `drominad-essay` | The Drominad System Essay | Essay | — | not_started |
| `isles-of-emberdark` | Isles of the Emberdark | Novel | Secret Project #5 | not_started |

## Relationship review

Inspect the current `relationships` entries for every work above, including relationships whose target belongs to another world. Add one row per existing or proposed edge. Do not silently omit an existing edge; give it an explicit disposition.

| Source work ID | Target work ID | Current type | Proposed type / disposition | Status | Evidence and rationale |
|---|---|---|---|---|---|
| `isles-of-emberdark` | `dawnshard` | not_in_legacy_inventory | `required_prerequisite` | needs_review | Approved editorial decision: Dawnshard is the required work to establish meaningful Sleepless familiarity before Isles. Gemini's comparative assessment identifies Dawnshard as the clearest explanation of Sleepless mechanics, Aimia, and significance. Verify the underlying lore claims against the project source hierarchy before implementation. |
| `isles-of-emberdark` | `edgedancer` | not_in_legacy_inventory | `recommended_context` | needs_review | Karissa explicitly included Edgedancer as recommended context for Isles. It remains useful as an earlier character touchpoint, while Dawnshard fulfills the required Sleepless-familiarity role. Verify the underlying lore claims against the project source hierarchy before implementation. |

Allowed review statuses: `not_started`, `in_progress`, `verified`, `needs_review`, `not_applicable`.

## Decisions

Record only decisions reached during this world review. Distinguish approved decisions from proposals and unresolved questions.

| Source work ID | Target work ID | Decision | Approval status | Rationale / evidence reference |
|---|---|---|---|---|
| `isles-of-emberdark` | `dawnshard` | `required_prerequisite` | approved | Maintainer decision (2026-12-21): Dawnshard satisfies the requirement that readers encounter and understand the Sleepless before Isles. Its fuller explanation makes it the appropriate required work. Research verification remains open in the relationship review. |
| `isles-of-emberdark` | `edgedancer` | `recommended_context` | approved | Karissa's explicit preference: Edgedancer is useful optional context for Isles, but is not the work that fulfills the required Sleepless-familiarity rule. |

## Evidence log

For each consequential prerequisite claim, record the actual finding, source URL, specific section or locator, date checked, source class, and uncertainty. Prefer official author/publisher sources; use Coppermind and other secondary sources for corroboration and carefully scoped context.

| Claim / edge | Finding | Source URL | Section / locator | Date checked | Source class | Uncertainty |
|---|---|---|---|---|---|---|
| `isles-of-emberdark` → `dawnshard` | Gemini's supplied comparison says Dawnshard provides the clearest account of Sleepless swarm behavior, their connection to Aimia, and their significance; Edgedancer is an earlier direct character encounter but less explanatory. | Not supplied; Gemini research summary provided by maintainer in project conversation | “How the Works Compare” and “Takeaway for CosMap” | 2026-12-21 | Secondary-source synthesis / editorial input | Supporting primary and secondary references have not yet been independently checked. The relationship decision is approved, but evidence verification remains open. |
| `isles-of-emberdark` → `edgedancer` | Karissa's explicit decision is to retain Edgedancer as recommended context for Isles; Gemini's comparison characterizes it as an earlier Sleepless character touchpoint. | Not supplied; Karissa's feedback and Gemini research summary in project conversation | Karissa's latest feedback; “How the Works Compare” | 2026-12-21 | Maintainer editorial decision / secondary-source synthesis | Supporting lore references have not yet been independently checked. |

## Open questions

- [ ] Identify and review every current relationship edge involving this world's works.
- [ ] Check for candidate relationships from works on other worlds that target this world's works.
- [ ] Verify proposed required prerequisites against the repository's source hierarchy.
- [ ] Confirm no Short Story or Essay is a `required_prerequisite` target.
- [ ] Record an explicit disposition for every existing edge.
- [ ] Reconcile approved decisions with the master issue #180 inventory before implementation.

## Handoff notes

Add concise notes for cross-world dependencies that should be reviewed in the relevant world's file as well. Avoid duplicating the decision record; link to the canonical decision entry when one exists.
