# Issue #180 — Relationship Disposition Ledger

**Status:** Working review ledger; not an approval to change the catalog  
**Branch:** `docs/180-rule-1-series-prerequisite-inventory`  
**Catalog snapshot:** `src/data/works.json` on this branch (35 works, 52 existing edges)  
**Purpose:** Record an individual disposition for every legacy relationship edge, reconcile the current maintainer-approved rules and Karissa's decision synthesis, and isolate proposals or unresolved cases before catalog implementation.

> **Internal research artifact.** This ledger is for maintainers and authorized reviewers. Keep issue/PR coordination and reader-facing output spoiler-safe.

## How to read relationship direction

The catalog stores each relationship on the **dependent work** and points its `targetId` to the earlier work. To avoid ambiguity, the tables below use two explicit columns:

- **Dependent work:** the work whose catalog record owns the relationship.
- **Referenced work:** the work named by `targetId` (the prerequisite, context, or related work).

For example, “Words of Radiance” as dependent and “The Way of Kings” as referenced means the reader completes *The Way of Kings* before *Words of Radiance*. This is the reverse of the prerequisite-first arrow convention used in `karissa-decisions.md`.

## Disposition vocabulary and status

- `required_prerequisite`: a genuine readiness gate.
- `recommended_context`: useful optional reading context; never gates readiness.
- `related_work`: informational association without an implied reading order.
- `remove`: do not retain the edge.
- `unresolved`: no type is approved yet; keep the edge out of the live required-prerequisite graph.

Status meanings:

- **Approved** — supported by an explicit maintainer-approved series rule or an explicit decision recorded in `karissa-decisions.md` / the project decision log.
- **Needs review** — the original review contains a candidate disposition, but the decision synthesis does not settle it, or the candidate needs reconciliation against issue #180's stricter threshold.
- **Unresolved** — reviewers explicitly marked the item unsure, or the only available recommendation is an independent reviewer proposal without maintainer disposition.
- **Proposed** — a candidate addition only; not approved for the catalog.

The original feedback files are preserved unchanged. Gemini's recommendations are review input, not maintainer approval.

## Existing catalog edges — complete 52-edge inventory

All 52 current edges are recorded below. Existing type is `required_prerequisite` for every row.

| Edge ID | Dependent work | Referenced work | Existing type | Proposed disposition | Status | Basis / next action |
|---|---|---|---|---|---|---|
| E180-001 | Words of Radiance | The Way of Kings | required_prerequisite | required_prerequisite | Approved | Whole-number Stormlight installment 2 follows installment 1. |
| E180-002 | Words of Radiance | Warbreaker | required_prerequisite | recommended_context | Approved | Explicit optional cross-series context decision. |
| E180-003 | The Well of Ascension | Mistborn: The Final Empire | required_prerequisite | required_prerequisite | Approved | Whole-number Mistborn Era 1 installment 2 follows installment 1. |
| E180-004 | The Hero of Ages | The Well of Ascension | required_prerequisite | required_prerequisite | Approved | Whole-number Mistborn Era 1 installment 3 follows installment 2. |
| E180-005 | Mistborn: Secret History | The Hero of Ages | required_prerequisite | required_prerequisite | Approved | Explicit maintainer decision: Era 1 must be completed before Secret History. |
| E180-006 | The Eleventh Metal | The Final Empire | required_prerequisite | recommended_context | Needs review | Karissa's row-level review says recommended context; not repeated in the decision synthesis. Confirm before implementation. |
| E180-007 | The Scadrian System Essay | The Hero of Ages | required_prerequisite | unresolved | Needs review | Karissa's row-level review says required; Gemini says recommended. Reconcile the strict cross-series necessity threshold and essay purpose. |
| E180-008 | The Hope of Elantris | Elantris | required_prerequisite | required_prerequisite | Needs review | Karissa's row-level review says required; confirm this remains the intended access rule in the consolidated decision record. |
| E180-009 | The Selish System Essay | Elantris | required_prerequisite | required_prerequisite | Needs review | Karissa's row-level review says required; confirm this remains the intended access rule in the consolidated decision record. |
| E180-010 | The Rosharan System Essay | Words of Radiance | required_prerequisite | related_work | Approved | Explicit row-level disposition from Karissa; informational association only. |
| E180-011 | Elsecaller & King Lopen the First of Alethkar | Words of Radiance | required_prerequisite | required_prerequisite | Approved | Fractional Stormlight installment 2.1 requires whole-number installment 2. |
| E180-012 | Edgedancer | Words of Radiance | required_prerequisite | required_prerequisite | Approved | Fractional Stormlight installment 2.5 requires whole-number installment 2. |
| E180-013 | Oathbringer | Words of Radiance | required_prerequisite | required_prerequisite | Approved | Whole-number Stormlight installment 3 requires installment 2. |
| E180-014 | Oathbringer | Edgedancer | required_prerequisite | recommended_context | Approved | Explicit downgrade; fractional installment 2.5 must not gate whole-number installment 3. |
| E180-015 | Oathbringer | Warbreaker | required_prerequisite | recommended_context | Approved | Explicit optional cross-series context decision. |
| E180-016 | Dawnshard | Oathbringer | required_prerequisite | required_prerequisite | Approved | Fractional Stormlight installment 3.5 requires whole-number installment 3. |
| E180-017 | Rhythm of War | Oathbringer | required_prerequisite | required_prerequisite | Approved | Whole-number Stormlight installment 4 requires installment 3. |
| E180-018 | Rhythm of War | Dawnshard | required_prerequisite | recommended_context | Approved | Fractional installment 3.5 does not gate whole-number installment 4; optional context retained. |
| E180-019 | Rhythm of War | Mistborn: Secret History | required_prerequisite | recommended_context | Approved | Explicit optional cross-series context decision. |
| E180-020 | Rhythm of War | Elantris | required_prerequisite | recommended_context | Approved | Explicit optional context decision from Karissa's review. |
| E180-021 | Rhythm of War | Shadows for Silence in the Forests of Hell | required_prerequisite | recommended_context | Approved | Explicit optional context decision from Karissa's review. |
| E180-022 | Wind and Truth | Rhythm of War | required_prerequisite | required_prerequisite | Approved | Whole-number Stormlight installment 5 requires installment 4. |
| E180-023 | The Alloy of Law | The Hero of Ages | required_prerequisite | required_prerequisite | Approved | Explicit maintainer rule: Mistborn Era 2 requires completion of Era 1. |
| E180-024 | Allomancer Jak and the Pits of Eltania | The Alloy of Law | required_prerequisite | required_prerequisite | Needs review | Karissa's row-level review says required; Gemini classifies as related. Confirm whether the short story itself needs this gate. |
| E180-025 | Shadows of Self | The Alloy of Law | required_prerequisite | required_prerequisite | Approved | Whole-number Mistborn Era 2 installment 2 follows installment 1. |
| E180-026 | The Bands of Mourning | Shadows of Self | required_prerequisite | required_prerequisite | Approved | Whole-number Mistborn Era 2 installment 3 follows installment 2. |
| E180-027 | The Bands of Mourning | Mistborn: Secret History | required_prerequisite | recommended_context | Approved | Explicit optional companion-context decision. |
| E180-028 | The Lost Metal | The Bands of Mourning | required_prerequisite | required_prerequisite | Approved | Whole-number Mistborn Era 2 installment 4 follows installment 3. |
| E180-029 | The Lost Metal | The Emperor's Soul | required_prerequisite | required_prerequisite | Needs review | Karissa's row-level review says required; Gemini says recommended. Confirm the strict narrative-dependency basis before retaining a cross-series gate. |
| E180-030 | The Lost Metal | Elantris | required_prerequisite | unresolved | Needs review | Karissa's row-level review says required; Gemini says related work. Decision synthesis does not settle it; review against issue #180's cross-series threshold. |
| E180-031 | The Lost Metal | Wind and Truth | required_prerequisite | remove | Approved | Explicit maintainer agreement: Wind and Truth must not feed into The Lost Metal. |
| E180-032 | The Lost Metal | Mistborn: Secret History | required_prerequisite | required_prerequisite | Approved | Explicit maintainer decision recorded in the project decision log. |
| E180-033 | Tress of the Emerald Sea | Elantris | required_prerequisite | recommended_context | Approved | Explicit recommendation; keep Tress approachable and do not gate it. |
| E180-034 | Tress of the Emerald Sea | Mistborn: Secret History | required_prerequisite | unresolved | Needs review | Karissa's row-level review says related work; the decision synthesis does not affirm this edge. Confirm whether it adds meaningful reader value. |
| E180-035 | Tress of the Emerald Sea | The Bands of Mourning | required_prerequisite | unresolved | Unresolved | Karissa marked unsure/discuss; Gemini's related-work suggestion is not approval. |
| E180-036 | Tress of the Emerald Sea | The Lost Metal | required_prerequisite | unresolved | Unresolved | Karissa marked unsure/discuss; Gemini's related-work suggestion is not approval. |
| E180-037 | Tress of the Emerald Sea | Rhythm of War | required_prerequisite | unresolved | Unresolved | Karissa marked unsure/discuss; Gemini's related-work suggestion is not approval. |
| E180-038 | Tress of the Emerald Sea | Wind and Truth | required_prerequisite | unresolved | Unresolved | Karissa marked unsure/discuss; Gemini proposed removal. Await maintainer disposition. |
| E180-039 | Yumi and the Nightmare Painter | Oathbringer | required_prerequisite | required_prerequisite | Approved | Explicit decision: required groundwork for the intended earlier character familiarity. |
| E180-040 | Yumi and the Nightmare Painter | Rhythm of War | required_prerequisite | recommended_context | Approved | Explicit optional additional context decision. |
| E180-041 | Yumi and the Nightmare Painter | Wind and Truth | required_prerequisite | unresolved | Unresolved | Karissa marked unsure/discuss; Gemini proposed removal. Await maintainer disposition. |
| E180-042 | Yumi and the Nightmare Painter | Shadows for Silence in the Forests of Hell | required_prerequisite | remove | Approved | Explicit row-level instruction to remove this relationship. |
| E180-043 | Fires of December | Wind and Truth | required_prerequisite | remove | Approved | Gemini-only suggestion; no Karissa recommendation or maintainer-approved basis. Do not carry it forward. |
| E180-044 | Fires of December | Tress of the Emerald Sea | required_prerequisite | remove | Approved | Gemini-only suggestion; no Karissa recommendation or maintainer-approved basis. Do not carry it forward. |
| E180-045 | Fires of December | Yumi and the Nightmare Painter | required_prerequisite | remove | Approved | Gemini-only suggestion; no Karissa recommendation or maintainer-approved basis. Do not carry it forward. |
| E180-046 | The Sunlit Man | Wind and Truth | required_prerequisite | recommended_context | Approved | Explicit decision: recommended context, not required; preserves the maintainer's preferred reading order. |
| E180-047 | The Sunlit Man | Dawnshard | required_prerequisite | recommended_context | Approved | Explicit decision: useful optional context, not required. |
| E180-048 | The Sunlit Man | Rhythm of War | required_prerequisite | required_prerequisite | Approved | Explicit decision to retain as required groundwork. |
| E180-049 | The Sunlit Man | Shadows for Silence in the Forests of Hell | required_prerequisite | recommended_context | Approved | Explicit decision: optional context, not required. |
| E180-050 | Isles of the Emberdark | Wind and Truth | required_prerequisite | recommended_context | Approved | Explicit optional far-future Cosmere context decision. |
| E180-051 | Isles of the Emberdark | The Lost Metal | required_prerequisite | required_prerequisite | Approved | Explicit decision to retain as required groundwork. |
| E180-052 | Isles of the Emberdark | The Sunlit Man | required_prerequisite | recommended_context | Approved | Explicit optional far-future Cosmere context decision. |

## Approved relationship additions not present in the 52-edge snapshot

These decisions call for edges that are not currently present in `works.json`. They are recorded separately so the current-edge inventory remains exactly 52 rows.

| Addition ID | Dependent work | Referenced work | Proposed type | Status | Basis |
|---|---|---|---|---|---|
| ADD-180-001 | Yumi and the Nightmare Painter | Edgedancer | recommended_context | Approved | Karissa's decision synthesis: optional earlier familiarity; Oathbringer remains the required groundwork. |
| ADD-180-002 | Isles of the Emberdark | Dawnshard | required_prerequisite | Approved | Latest maintainer clarification: Dawnshard is the required Sleepless groundwork for Isles. This supersedes the earlier suggestion that Edgedancer fill this role. |
| ADD-180-003 | Isles of the Emberdark | Tress of the Emerald Sea | recommended_context | Approved | Explicit optional context decision. |
| ADD-180-004 | Isles of the Emberdark | Shadows for Silence in the Forests of Hell | recommended_context | Approved | Explicit optional context decision. |
| ADD-180-005 | Isles of the Emberdark | Mistborn: Secret History | recommended_context | Approved | Explicit direct recommendation; retain even if another path makes it feel redundant. |
| ADD-180-006 | Isles of the Emberdark | Edgedancer | recommended_context | Approved | Explicit optional earlier touchpoint; not the required Sleepless groundwork. |
| ADD-180-007 | Isles of the Emberdark | The Sunlit Man | recommended_context | Approved | Explicit optional far-future context decision. |
| ADD-180-008 | Isles of the Emberdark | Wind and Truth | recommended_context | Approved | Explicit optional far-future context decision. |

## Secret Project series treatment

- The Secret Projects are **not a required numbered reading sequence**. Readers do not need to read them in a 1–5 order.
- Do not create prerequisite edges between Secret Projects solely from series numbering, publication order, or placement in the collection.
- Apply only the individual required-prerequisite and recommended-context relationships explicitly recorded in Karissa's decisions and later maintainer clarifications.
- Do not carry forward Gemini-only Secret Project relationship suggestions as unresolved candidates or approved recommendations without separate maintainer direction.

This replaces the earlier mechanical sequence proposals. There are no pending approvals for a blanket Secret Project reading order.

## Special handling: Sixth of the Dusk

- Retain the work in the catalog and clearly identify it as part of **Arcanum Unbounded**.
- It has zero prerequisites and is independently readable for readers who choose it.
- Do not recommend it as context for Isles of the Emberdark or for any other work.
- Do not make it a required prerequisite or recommended context for any work.
- Do not include it in CosMap's recommended reading paths.

This is an explicit catalog/editorial decision, not a pending relationship proposal.

## Rules applied to this ledger

1. Whole-number installments require the immediately preceding whole-number installment in the same numbered series.
2. Fractional installments require the preceding whole-number installment at their integer position; they do not gate the next whole-number installment or create chains between fractional entries.
3. Mistborn Era 2 requires Mistborn Era 1 through the approved Era 2 entry prerequisite.
4. A Short Story or Essay must never be the **referenced/target work** of a `required_prerequisite` edge. Short-form works may themselves require eligible prior works.
5. Outside approved series rules, a required cross-series edge needs a genuine narrative dependency. Shared world, cameo, chronology, publication order, or enrichment alone is insufficient.
6. Optional context and related-work edges never gate readiness. Unresolved legacy edges must be removed from the live required-prerequisite graph until a type is approved.
7. Secret Project numbering does not establish reading order; only individually approved requirements and recommendations apply.

## Source reconciliation and limitations

Reviewed inputs:

- Issue #180 acceptance criteria and approved relationship rules.
- `docs/audits/2026-12-21-issue-180-rule-1-series-prerequisite-inventory.md` — mechanical numbered-series baseline, including the separate Mistborn Era 2 exception and unapproved Secret Project sequence proposals.
- `docs/audits/issue-180/world-reviews/karissa-feedback.md` — original row-level review and discussion, preserved unchanged.
- `docs/audits/issue-180/world-reviews/karissa-decisions.md` — current actionable synthesis of maintainer-confirmed decisions.
- `docs/audits/issue-180/world-reviews/gemini-feedback.txt` — independent review input; not treated as approval.
- `docs/agents/DECISIONS.md` — durable maintainer decisions, including the Mistborn: Secret History prerequisite for The Lost Metal.
- `docs/agents/ARCHITECTURE.md` and `docs/agents/DATA_GUIDELINES.md` — relationship semantics and data-review constraints.
- `docs/audits/2026-12-09-issue-25-canonical-catalog-reconciliation.md` — confirms that the legacy aggregate prerequisite evidence does not establish an edge-level disposition for all 52 relationships.

The earlier #25 evidence register is an aggregate field-level source, not edge-specific proof. This ledger therefore does not claim that each candidate has been independently source-verified. The unresolved and needs-review rows remain visible for maintainer decision rather than being silently inferred from legacy types or Gemini's suggestions.

## Handoff checklist

- [x] Enumerate all 52 current catalog edges individually with stable neutral IDs.
- [x] Separate catalog direction (dependent work → referenced work) from prerequisite-first prose direction.
- [x] Reconcile explicit maintainer decisions and the approved series-numbering baseline.
- [x] Record approved additions separately from existing edges.
- [x] Confirm Secret Projects do not require a 1–5 reading order; retain only individually approved Karissa/maintainer relationships.
- [x] Record Sixth of the Dusk's no-prerequisite/no-recommendation treatment.
- [ ] Resolve all **Needs review** and **Unresolved** rows with the maintainer.
- [ ] Reconcile any edge-specific evidence from prior #66/#107 artifacts if available; do not treat #25's aggregate `prereqs` row as edge-level evidence.
- [ ] Apply approved dispositions to `src/data/works.json` only after review.
- [ ] Add/verify regression coverage and run `npm test` and `npm run build`.

**Implementation boundary:** This file is a review artifact only. No catalog relationship values have been changed by creating it.
