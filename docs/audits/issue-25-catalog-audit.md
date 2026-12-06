# Issue #25 — Cosmere catalog audit

Audit date: 2026-12-06  
Branch: `audit/25-catalog-source-validation`  
Scope: `src/data/books.json` (35 records)  
Catalog changes: none.

## Executive assessment

The catalog is structurally consistent, but it is not yet source-auditable at the individual-claim level. No record or field stores its source URL or evidence note. Several fields also combine canonical facts with editorial recommendations.

The highest-impact risk is the use of one `prereqs` field for multiple relationships: within-series sequence, spoiler-avoidance advice, optional crossover context, and deeper-lore recommendations. These should not all behave as hard prerequisites.

## Confirmed and supported publication findings

| Record | Status | Finding |
|---|---|---|
| `elsecaller-lopen` | Verified conflict | The official *State of the Sanderson 2025* says the Elsecaller / King Lopen double book was released in 2025. The current 2026-07-21 date conflicts with that statement. Use year-only precision unless an official source confirms a month/day. The official Stormlight page lists the two constituent short works separately, while Dragonsteel sells a combined double-book volume; decide which entity CosMap models. |
| `fires-of-december` | Verified; clarify meaning | Macmillan lists the audiobook on sale 2026-10-06 and the print edition on sale 2026-12-08. The current date is valid for the audio edition, but the generic `Book / Audiobook` format makes the date ambiguous. |
| `isles-of-emberdark` | Supported | The current date represents the 2025 backer release. The official 2024 State of the Sanderson planned backer release in 2025 and general release in early 2026; Macmillan lists the retail edition on sale 2026-02-03. Document which edition the date represents. |
| `white-sand` | Needs review | One record combines three graphic-novel volumes and an omnibus. A single date is meaningful only if explicitly defined as the first installment's first publication. |
| Month-precision records | Editorial encoding | A date stored as `YYYY-MM-01` with precision `month` uses day 01 as a placeholder, not a verified day. UI and exports must respect the precision field. |
| Other records | Needs source verification | The catalog contains no per-record source URLs. Valid ISO date syntax does not establish that an exact day is correct. |

## Prerequisites and reading paths

Status: **Editorial / Needs review**.

The prerequisite graph is structurally valid: 52 references, no missing IDs, duplicates, self-references, or cycles. This does not prove that each edge is a genuine reader-facing requirement.

Macmillan describes the Hoid's Travails novels as standalone tales that can be read in any order, while `fires-of-december` currently has three prerequisites. Those edges may express preferred Cosmere context, but should not be hard gates without a separate, documented rationale. Apply the same distinction to all cross-series dependencies.

**Recommendation:** separate `requiredPrereqs` (only works needed to understand the main work) from `recommendedAfter` (editorial order intended to reduce spoilers or enrich context). Until then, treat the current `prereqs` as conservative editorial guidance, not canon.

## Chronology

Status: **Editorial / Needs review**.

- Six reference-essay records share `chronoOrder: 24`. This appears to be an intentional shared reference grouping, not necessarily a data error.
- Seven records use fractional values. These can represent interstitial placement, but exact placement is editorial unless supported by an authoritative chronology.
- The catalog does not record whether an order is a point, a range, or a recommended reading position.

Retain the numeric field as a UI sort key, but document it as an editorial sequence unless and until confidence/source metadata supports a canonical claim. Do not change the tie or fractional values solely to remove duplicates.

## Classification and field semantics

| Field | Assessment |
|---|---|
| `world` | Needs review: values may mix planet, system, and broad grouping. Define the intended level. |
| `series` | Editorial / Needs review: values mix formal series, anthology placement, standalone grouping, and product grouping. |
| `era` | Editorial: define the categories and do not imply author-confirmed eras without a source. |
| `format` | Needs review: “Book / Audiobook” conflates work type with available editions. Separate novel/novella/story/essay/graphic novel from print/ebook/audio. |
| `keyCharacters` | Needs review: the field contains more than character-like entities. Consider `keyFigures` or a typed entity model. |
| `crossovers`, `unlockHints` | Needs review: editorial copy, not bibliographic fact. Each claim needs evidence and spoiler classification. |
| `recommendationGroup`, `startingPathOrder` | Editorial: present as CosMap recommendations, not canonical order. |
| `hours`, `length` | Needs source verification: duration varies by edition; store the source/edition basis. |

## Structural validation

| Check | Result |
|---|---:|
| Records / distinct IDs | 35 / 35 |
| Duplicate IDs | 0 |
| Prerequisite references | 52 |
| Missing prerequisite IDs | 0 |
| Duplicate prerequisite refs within a record | 0 |
| Self-references / cycles | 0 / 0 |
| Invalid ISO publication-date strings | 0 |
| Records with precision marker / without | 5 / 30 |
| Duplicate `browseOrder` values | 0 |
| Fractional `chronoOrder` values | 7 |
| Shared chronology group | 6 records at order 24 |

Structural checks do not establish factual correctness.

## Record-level coverage

Every record was inspected across identity/classification, publication metadata, world/series/era, chronology, prerequisites, crossover/entity metadata, and reading-duration fields. Unless noted above, the current disposition for its factual claims is **Needs source verification**: the data has no per-record source URL or evidence note, and this pass did not independently match every claim to an authoritative source.

| Record ID | Disposition |
|---|---|
| `warbreaker` | Needs source verification; standalone grouping is editorial. |
| `way-of-kings` | Needs source verification. |
| `words-of-radiance` | Needs source verification; assess cross-series edges as optional context unless justified as required. |
| `final-empire` | Needs source verification. |
| `well-of-ascension` | Needs source verification; within-series sequence is editorially reasonable. |
| `hero-of-ages` | Needs source verification; within-series sequence is editorially reasonable. |
| `secret-history` | Needs source verification; spoiler-sensitive placement is editorial. |
| `eleventh-metal` | Needs source verification; distinguish first publication from collection date. |
| `scadrial-essay` | Needs source verification; reference grouping is editorial. |
| `taldain-essay` | Needs source verification; reference grouping is editorial. |
| `white-sand` | Needs review of multi-volume and omnibus identity/date basis. |
| `elantris` | Needs source verification. |
| `hope-of-elantris` | Needs source verification; date precision should not imply an exact day. |
| `selish-essay` | Needs source verification; reference grouping is editorial. |
| `emperors-soul` | Needs source verification. |
| `threnodite-essay` | Needs source verification; reference grouping is editorial. |
| `shadows-for-silence` | Needs source verification; distinguish first publication from collection date. |
| `rosharan-essay` | Needs source verification; assess prerequisite as optional context. |
| `elsecaller-lopen` | Verified year conflict; review combined volume vs constituent-story modeling. |
| `edgedancer` | Needs source verification; distinguish first publication from standalone edition. |
| `oathbringer` | Needs source verification; separate series sequence from crossover advice. |
| `dawnshard` | Needs source verification; within-series sequence is editorial. |
| `rhythm-of-war` | Needs source verification; assess cross-series prerequisites as optional context. |
| `wind-and-truth` | Needs source verification; within-series sequence is editorial. |
| `alloy-of-law` | Needs source verification; distinguish chronology from prerequisite. |
| `allomancer-jak` | Needs source verification; distinguish first publication from collection date. |
| `shadows-of-self` | Needs source verification; within-series sequence is editorial. |
| `bands-of-mourning` | Needs source verification; spoiler-sensitive placement needs review. |
| `lost-metal` | Needs source verification; cross-series prerequisites mix context and reading order. |
| `tress` | Needs source verification; publisher's any-order statement means cross-series edges should not be hard gates without rationale. |
| `yumi` | Needs source verification; same Hoid's Travails distinction applies. |
| `fires-of-december` | Verified edition-date distinction; same Hoid's Travails distinction applies. |
| `sunlit-man` | Needs source verification; separate essential sequence from crossover context. |
| `drominad-essay` | Needs source verification; reference grouping is editorial. |
| `isles-of-emberdark` | Supported as a 2025 backer first release; retail edition is listed for 2026-02-03. |

## Sources checked (2026-12-06)

Official sources:
- [Brandon Sanderson — Books and Art](https://www.brandonsanderson.com/pages/books-and-art)
- [Brandon Sanderson — The Stormlight Archive series page](https://www.brandonsanderson.com/pages/the-stormlight-archive-series)
- [Brandon Sanderson — State of the Sanderson 2025](https://www.brandonsanderson.com/blogs/blog/state-of-the-sanderson-2025)
- [Dragonsteel — Elsecaller / King Lopen Story Deck Double Book](https://www.dragonsteelbooks.com/products/elsecaller-king-lopen-story-deck-double-book)
- [Macmillan — The Fires of December audiobook](https://us.macmillan.com/books/9781250505897/thefiresofdecember/)
- [Macmillan — The Fires of December print edition](https://us.macmillan.com/books/9781250462657/thefiresofdecember/)
- [Brandon Sanderson — State of the Sanderson 2024](https://www.brandonsanderson.com/blogs/blog/state-of-the-sanderson-2024)
- [Macmillan — Isles of the Emberdark](https://us.macmillan.com/books/9781250415394/islesoftheemberdark/)
- [Brandon Sanderson — White Sand Omnibus update](https://www.brandonsanderson.com/blogs/blog/white-sand-omnibus-news-weekly-update)
- [Brandon Sanderson — State of the Sanderson 2022](https://www.brandonsanderson.com/blogs/blog/state-of-the-sanderson-2022)
- [Brandon Sanderson — First Look at Secret Project #1](https://www.brandonsanderson.com/blogs/blog/first-look-at-secret-project-1)

Secondary corroboration:
- [Coppermind — Bibliography](https://coppermind.net/wiki/Bibliography)
- [Coppermind — Isles of the Emberdark](https://coppermind.net/wiki/Isles_of_the_Emberdark)

## Recommended next steps

1. Correct the `elsecaller-lopen` year conflict after deciding how to represent year-only precision and combined-volume identity.
2. Define publication-date semantics before changing multi-edition records.
3. Separate required prerequisites from recommended reading; this is the highest-impact product correctness issue because hard gating can block standalone works.
4. Add evidence metadata per record/claim: source URL, source type, verification date, confidence/status, and spoiler classification.
5. Continue targeted source checks for the remaining dates, durations, classifications, and spoiler-sensitive entity/crossover claims.

No catalog values were changed. Proposed corrections require a separate maintainer-approved implementation scope.
