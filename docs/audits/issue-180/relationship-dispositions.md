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
| E180-006 | The Eleventh Metal | The Final Empire | required_prerequisite | recommended_context | Approved | Karissa's explicit row-level disposition; the later conversation does not reverse it. |
| E180-007 | The Scadrian System Essay | The Hero of Ages | required_prerequisite | required_prerequisite | Approved | Karissa explicitly marked this required. The essay is the dependent work; the novel is the target, so the short-form target restriction is not implicated. |
| E180-008 | The Hope of Elantris | Elantris | required_prerequisite | required_prerequisite | Approved | Karissa explicitly marked this required; the short story is the dependent work, not the prerequisite target. |
| E180-009 | The Selish System Essay | Elantris | required_prerequisite | required_prerequisite | Approved | Karissa explicitly marked this required; the essay is the dependent work, not the prerequisite target. |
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
| E180-024 | Allomancer Jak and the Pits of Eltania | The Alloy of Law | required_prerequisite | required_prerequisite | Approved | Karissa explicitly marked this required; the short story is the dependent work, not the prerequisite target. |
| E180-025 | Shadows of Self | The Alloy of Law | required_prerequisite | required_prerequisite | Approved | Whole-number Mistborn Era 2 installment 2 follows installment 1. |
| E180-026 | The Bands of Mourning | Shadows of Self | required_prerequisite | required_prerequisite | Approved | Whole-number Mistborn Era 2 installment 3 follows installment 2. |
| E180-027 | The Bands of Mourning | Mistborn: Secret History | required_prerequisite | recommended_context | Approved | Explicit optional companion-context decision. |
| E180-028 | The Lost Metal | The Bands of Mourning | required_prerequisite | required_prerequisite | Approved | Whole-number Mistborn Era 2 installment 4 follows installment 3. |
| E180-029 | The Lost Metal | The Emperor's Soul | required_prerequisite | required_prerequisite | Approved | Karissa explicitly marked this required in her review; no later statement reverses the disposition. |
| E180-030 | The Lost Metal | Elantris | required_prerequisite | required_prerequisite | Approved | Karissa explicitly marked this required in her review; no later statement reverses the disposition. |
| E180-031 | The Lost Metal | Wind and Truth | required_prerequisite | remove | Approved | Explicit maintainer agreement: Wind and Truth must not feed into The Lost Metal. |
| E180-032 | The Lost Metal | Mistborn: Secret History | required_prerequisite | required_prerequisite | Approved | Explicit maintainer decision recorded in the project decision log. |
| E180-033 | Tress of the Emerald Sea | Elantris | required_prerequisite | recommended_context | Approved | Explicit recommendation; keep Tress approachable and do not gate it. |
| E180-034 | Tress of the Emerald Sea | Mistborn: Secret History | required_prerequisite | recommended_context | Approved | Karissa's explicit row-level disposition is recommended context; her later accessibility guidance rejects making this a prerequisite, not the optional recommendation. |
| E180-035 | Tress of the Emerald Sea | The Bands of Mourning | required_prerequisite | related_work | Approved | Karissa agreed with the follow-up recommendation to classify this as related work, not a prerequisite. |
| E180-036 | Tress of the Emerald Sea | The Lost Metal | required_prerequisite | related_work | Approved | Karissa agreed with the follow-up recommendation to classify this as related work, not a prerequisite. |
| E180-037 | Tress of the Emerald Sea | Rhythm of War | required_prerequisite | related_work | Approved | Karissa agreed with the follow-up recommendation to classify this as related work, not a prerequisite. |
| E180-038 | Tress of the Emerald Sea | Wind and Truth | required_prerequisite | remove | Approved | Karissa agreed with the follow-up recommendation to remove this relationship. |
| E180-039 | Yumi and the Nightmare Painter | Oathbringer | required_prerequisite | required_prerequisite | Approved | Explicit decision: required groundwork for the intended earlier character familiarity. |
| E180-040 | Yumi and the Nightmare Painter | Rhythm of War | required_prerequisite | recommended_context | Approved | Explicit optional additional context decision. |
| E180-041 | Yumi and the Nightmare Painter | Wind and Truth | required_prerequisite | remove | Approved | Karissa agreed with the follow-up recommendation to remove this relationship. |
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

## Historical evidence reconciliation (#66, #107, and #25)

The earlier #66, #107, and #25 artifacts provide historical evidence inputs for this reconciliation. Their authority and coverage are narrower than the Issue #180 editorial disposition ledger.

### #66 — structural inventory only

- The #66 source manifest (`docs/audits/2026-12-09-issue-66-source-baseline-manifest.md`) and structural reconciliation (`docs/audits/2026-12-09-issue-66-structural-evidence-reconciliation.md`) establish the historical 35-work / 52-edge snapshot and stable traversal-order references.
- The #66 disposition ledger (`docs/audits/2026-12-10-issue-66-disposition-ledger.md`) deliberately deferred all 52 edges; it did not approve semantic relationship types.
- #66's completion and candidate-baseline work did not authorize catalog cutover or replace later editorial decisions.

### #107 — retired without a completed standalone audit

- The original #107 issue proposed edge-by-edge factual/semantic evidence work, but it was administratively closed during the 2026-12-11 backlog reset. That administrative closure does not establish that the proposed audit was completed.
- No separate completed #107 audit artifact was found in the retained audit directory. The actual edge-level evidence work is preserved under #25, especially PRs #96, #97, and #98.

### #25 — retained edge-level evidence

- The structured register `docs/audits/2026-12-09-issue-25-relationship-evidence.json` contains a 52-edge snapshot. The reconciliation narrative (`docs/audits/2026-12-10-issue-25-relationship-evidence-reconciliation.md`) documents the research method and staged review; the follow-up (`docs/audits/2026-12-10-issue-25-relationship-evidence-followup.md`) records the final research checkpoint.
- The register's final structured state is: 42 factual claims verified, 8 needing verification, 2 disputed; 15 proposed recommended-context classifications, 24 proposed related-work classifications, 2 proposed required-prerequisite classifications, and 11 unresolved semantic classifications. All 52 spoiler-review statuses remain `not_reviewed`.
- These are historical research statuses and proposals, not maintainer approvals. The later decisions recorded in this Issue #180 ledger and Karissa's decision synthesis govern editorial classification where they explicitly decide a relationship. The evidence register remains relevant for factual confidence and unresolved research gaps; it must not silently override a later maintainer decision or be described as if it had approved one.
- The older evidence checkpoint's aggregate counts differ slightly from the final JSON register and PR summaries. Use the final structured JSON values above for machine-readable status, and retain the narrative follow-up's explicit unresolved cases rather than inferring classifications from aggregate counts.

### Edge identity reconciliation

The evidence register's edge references were assigned to the earlier catalog snapshot in traversal order. The current catalog still has 52 edges, but one relationship was added after that snapshot and one older relationship is no longer present. Therefore, positional E180/edge-NNN mapping is no longer safe after the insertion point.

- **51 current edges** match historical evidence entries by exact dependent-work ID plus referenced-work ID.
- **One current edge** (`lost-metal` → `secret-history`) was added after the evidence snapshot and has no edge-specific record in that register. Its required status is separately supported by the maintainer decision log; do not claim it was verified by #25's edge evidence.
- **One historical edge** (`isles-of-emberdark` → `drominad-essay`) is absent from the current catalog snapshot and must not be carried forward.
- The current E180 row IDs after the added Lost Metal relationship do not correspond positionally to the older #25 `edge-NNN` IDs. Reconcile those records by the exact work-ID pair, not by row number.

### Consequence for Issue #180

The historical research is now reconciled as far as its retained evidence permits. It does not create additional unresolved editorial decisions: the current Issue #180 dispositions remain the maintainer-approved editorial record. However, the newly added Lost Metal → Secret History edge has no matching #25 evidence record, and several other historical evidence entries remain factually uncertain or semantically proposed/unresolved. Preserve that distinction in any implementation notes and do not label the entire 52-edge set as independently source-verified.

## Handoff checklist

- [x] Enumerate all 52 current catalog edges individually with stable neutral IDs.
- [x] Separate catalog direction (dependent work → referenced work) from prerequisite-first prose direction.
- [x] Reconcile explicit maintainer decisions and the approved series-numbering baseline.
- [x] Record approved additions separately from existing edges.
- [x] Confirm Secret Projects do not require a 1–5 reading order; retain only individually approved Karissa/maintainer relationships.
- [x] Record Sixth of the Dusk's no-prerequisite/no-recommendation treatment.
- [x] Resolve all **Needs review** and **Unresolved** rows by cross-referencing Karissa's complete conversation and applying her latest explicit clarifications.
- [x] Reconcile retained #66/#107 history and #25 edge-level evidence; map historical records by exact work-ID pairs, not stale traversal-order IDs. Record the one post-snapshot edge without an edge-specific #25 evidence record and preserve factual uncertainty separately from editorial approval.
- [ ] Apply approved dispositions to `src/data/works.json` only after review.
- [ ] Add/verify regression coverage and run `npm test` and `npm run build`.

**Implementation boundary:** This file is a review artifact only. No catalog relationship values have been changed by creating it.
