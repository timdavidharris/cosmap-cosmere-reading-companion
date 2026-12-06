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


## Addendum — prerequisite semantics and standalone works

**Follow-up review date:** 2026-12-06  
**Implementation status:** recommendation only; no catalog values changed.

### What the current implementation means

The current `prereqs` array is not merely descriptive metadata. `getStatus()` uses it to decide whether a work is locked; `getMissingPrereqs()` feeds the lock UI; and the same locked state prevents adding the work to the reading and up-next shelves. This makes every edge an access-control decision.

That is too strong for edges that mean “this will make the experience richer,” “this helps avoid an earlier-book spoiler,” or “this is the suggested publication/series order.” A valid dependency graph does not make those edges true prerequisites.

### Recommended vocabulary

Treat these as separate concepts:

1. **Story independence** — whether the main narrative can be followed without reading another Cosmere work first.
2. **Required sequence** — a true continuity dependency where a prior work is necessary to follow the main narrative.
3. **Recommended context** — prior works that enrich the experience, explain background, provide continuity, or reduce the chance of encountering a spoiler.

Suggested story-independence values:

- `standalone`: a self-contained main narrative; can be read without another catalog work.
- `series-entry`: the opening or intended entry point of a continuing sequence.
- `series-continuation`: continues an existing narrative sequence.
- `companion`: a side story or companion work whose value/meaning assumes familiarity with another work.
- `reference`: an essay or guide whose primary purpose is reference rather than a standalone narrative.

If a record cannot be classified confidently, omit the value or use an explicit `unknown`; do not infer it from marketing copy alone. “Standalone” should describe narrative independence, not absence of Cosmere connections, and not a promise that the book contains no spoilers for other works.

### Recommended data shape

Keep hard prerequisites small and unambiguous, and move optional reading advice into a separate relationship:

```json
{
  "storyIndependence": "standalone",
  "requiredPrereqs": [],
  "recommendedContext": [
    {
      "bookId": "example-prior-work",
      "reason": "worldbuilding",
      "strength": "helpful",
      "spoilerSafeNote": "Provides useful background for recurring Cosmere concepts."
    }
  ]
}
```

Suggested `reason` values:

- `continuity` — follows an ongoing character or story thread.
- `worldbuilding` — establishes setting or concepts that enrich the reading.
- `cross-reference` — makes a connection or reference easier to recognize.
- `spoiler-avoidance` — reading the earlier work first reduces spoiler exposure.
- `thematic` — adds context that deepens themes or interpretation.

Suggested `strength` values: `helpful` and `strongly-recommended`. Reserve `requiredPrereqs` for actual narrative dependencies. A separate optional `publicationOrder` or series-order field can be considered if the UI needs to explain a recommended sequence that is not a prerequisite.

The note must be written for a reader who has not read either work. It should explain the benefit at a high level without naming the protected reveal, character identity, or connection itself. Do not place plot explanations in this metadata.

### How the current edges should be treated

This is a semantics triage, not a canon/lore verification. “Retain as required” means the relationship is a strong candidate based on ordinary series sequencing; each edge still needs evidence and spoiler-safe review before it is committed as a hard gate.

| Current relationship | Recommended meaning |
|---|---|
| `final-empire` → `well-of-ascension` → `hero-of-ages` | Required series sequence. |
| `way-of-kings` → `words-of-radiance` → `oathbringer` → `rhythm-of-war` → `wind-and-truth` | Required main-series sequence. |
| `alloy-of-law` → `shadows-of-self` → `bands-of-mourning` → `lost-metal` | Required series sequence. |
| `elantris` → `hope-of-elantris` | Companion ordering; recommend after the main work, but do not automatically hard-lock without a specific narrative requirement. |
| `words-of-radiance` → `edgedancer` | Strongly recommended companion placement before the next main Stormlight installment; not a main-series hard prerequisite by default. |
| `oathbringer` → `dawnshard` | Companion/continuity recommendation before the next main installment; whether it is required should be decided separately from spoiler context. |
| `final-empire` → `eleventh-metal` | Helpful context / companion placement, not a hard prerequisite. |
| `hero-of-ages` → `secret-history` | Spoiler-avoidance recommendation; not a narrative prerequisite. Preserve the recommended placement prominently. |
| `hero-of-ages` → `scadrial-essay` | Spoiler-aware reference recommendation; not a hard prerequisite. |
| `elantris` → `selish-essay` | Helpful reference context; not a hard prerequisite. |
| `words-of-radiance` → `rosharan-essay` | Spoiler-aware reference recommendation; not a hard prerequisite. |
| `way-of-kings` / `warbreaker` → `words-of-radiance` | Keep the Stormlight sequence edge as required; treat the cross-series edge as optional context. |
| `warbreaker` → `oathbringer` | Optional cross-series context, not a hard prerequisite. |
| `secret-history`, `elantris`, `shadows-for-silence` → `rhythm-of-war` | Optional cross-series context unless a narrowly defined spoiler-protection rule justifies a separate warning. Do not block access by default. |
| `hero-of-ages` → `alloy-of-law` | Strongly recommended background for the era transition; decide whether the product wants this as a reading recommendation or a hard gate. It is not the same kind of edge as a direct sequel. |
| `alloy-of-law` → `allomancer-jak` | Helpful setting context; not a hard prerequisite. |
| `secret-history` → `bands-of-mourning` | Spoiler-avoidance recommendation; keep the recommended placement, but do not conflate it with narrative sequence. |
| `emperors-soul`, `elantris`, `wind-and-truth` → `lost-metal` | Optional cross-series context; not hard prerequisites by default. |
| Existing cross-series edges into `tress`, `yumi`, `sunlit-man`, and `isles-of-emberdark` | Treat as candidate recommended-context edges, not hard gates. For each one, record the reader benefit and confidence without exposing the underlying reveal. |
| `wind-and-truth`, `tress`, `yumi` → `fires-of-december` | Remove from hard prerequisites. Publisher describes the Hoid's Travails books as standalone and readable in any order; if earlier works add context, represent that as optional recommendations. |

### Initial standalone classification candidates

These are candidates for a future explicit `storyIndependence` field, not yet source-verified final values:

- **Strong standalone candidates:** `warbreaker`, `white-sand`, `elantris`, `emperors-soul`, `shadows-for-silence`, `tress`, `yumi`, `fires-of-december`, `sunlit-man`.
- **Series entry / continuation candidates:** the opening works in the main Mistborn and Stormlight sequences; their later installments should be marked as continuations rather than standalone.
- **Companion candidates:** `hope-of-elantris`, `eleventh-metal`, `edgedancer`, `dawnshard`, `allomancer-jak`.
- **Reference candidates:** the system essays.
- **Needs focused review:** `secret-history`, `elsecaller-lopen`, and `isles-of-emberdark`, where the best label depends on the exact work/edition relationship and the intended meaning of “standalone.”

A work can be `standalone` and still have several `recommendedContext` entries. That is the central distinction this model should preserve.

### UI implications

- Do not show optional context as “Requires Groundwork From” or use it to lock the work.
- Present it as “Recommended background” or “You may enjoy this more after,” with a concise reason such as “Adds useful worldbuilding context” or “Helps avoid spoilers from an earlier story.”
- Keep truly required sequence dependencies separate and explain them plainly.
- Keep spoiler-safe recommendation notes visible before the user has read the target work; protect detailed crossover/entity metadata as today.
- Allow readers to mark a work as reading/up next when only optional context remains incomplete.
- Consider a deliberate “I understand this may contain spoilers” override only for true spoiler-sensitive recommendations, not for every optional recommendation. The app already has a deliberate completion override for locked items; the model should make that exception rare and explicit.

### One additional distinction: reading access vs spoiler-detail access

Removing optional context from hard prerequisites must not accidentally expose every crossover detail as soon as a standalone work becomes readable. The current implementation uses one status for both reading access and metadata visibility. Those should become separate decisions.

A future model should distinguish:
- `requiredPrereqs`: controls whether the work is considered in sequence / eligible for normal reading-status actions.
- `recommendedContext`: advice only; never blocks reading or shelf actions.
- `spoilerPrereqs` (or an equivalent per-detail spoiler threshold): controls when protected connection/entity explanations may be shown. It does not prevent the reader from opening or reading the work.

This allows a standalone book to be marked ready immediately while CosMap continues to hide particular cross-work details until the reader has completed the relevant earlier material. Prefer per-connection spoiler thresholds where possible rather than one broad threshold for the entire book. The user should see a safe explanation that some connection details are still hidden, without learning what those details are.

### Decision

Adopt an explicit story-independence classification and separate required sequence from recommended context. Do not simply rename `prereqs`: the data model and UI semantics need to change together. The current graph should be migrated edge-by-edge with a recorded reason, confidence, and spoiler-safe note. This requires a separate implementation scope after maintainer approval.
