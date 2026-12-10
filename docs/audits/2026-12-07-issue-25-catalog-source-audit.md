# Issue #25 — Catalog source audit (interim)

**Status:** In progress; this is an interim evidence report, not completion of issue #25.  
**Verification date:** 2026-12-06  
**Catalog snapshot:** `src/data/books.json`, blob `f257c94fa4e370ecbb1740da015fa4a152d9822c`  
**Scope guard:** No catalog values changed. No plot-bearing descriptions, character notes, crossover explanations, or source excerpts are reproduced here.

## Executive summary

The structural inventory covers 35 catalog records and 20 fields. Stable IDs are unique. The prerequisite graph contains 52 edges; no missing targets or self-references were found. These checks establish structural integrity only. They do not establish that a classification, chronology, recommendation, or prerequisite is factually correct or necessary for readers.

The first publication-metadata spot checks expose a model-level ambiguity: `publicationDate` appears to mix initial Dragonsteel/digital releases, publisher editions, and audio releases. Several dates can be accurate for one edition while differing from the publisher's later print date. The current field does not identify which event it represents. This should be resolved in the publication/work model work (#35), not silently “corrected” in this audit.

A separate record-identity concern exists for the combined short-fiction entry `elsecaller-lopen`: the author’s official Stormlight page identifies *Elsecaller* and *King Lopen: The First of Alethkar* as separate works created for the 2024 Story Deck, while the catalog combines them into one title and assigns a 2026-07-21 date. That date and combined-record treatment need a source-backed decision.

## Structural checks

| Check | Result | Interpretation |
|---|---:|---|
| Catalog records | 35 | Inventory complete for the current JSON file |
| Catalog fields | 20 | Field inventory only; no schema validation implied |
| Stable IDs | 35 unique | No duplicate IDs found |
| Prerequisite edges | 52 | Structural count |
| Missing prerequisite targets | 0 | No dangling references found |
| Self-referencing prerequisites | 0 | No self-edges found |
| Catalog mutations | 0 | Audit-only work |

## Publication metadata: verified spot checks

These checks use official publisher or author pages and are limited to bibliographic metadata. A date match is meaningful only for the edition or release channel identified by that source.

| Catalog record | Catalog date | Official source evidence | Status |
|---|---|---|---|
| `warbreaker` | 2009-06-09 | Macmillan lists 06/09/2009 for a publisher edition: https://us.macmillan.com/books/9780765320308/warbreaker/ | **Verified** for that edition |
| `way-of-kings` | 2010-08-31 | Macmillan lists 08/31/2010: https://us.macmillan.com/books/9780765326355/thewayofkings/ | **Verified** for that edition |
| `tress` | 2023-01-01 | Macmillan lists the Tor edition on 04/04/2023: https://us.macmillan.com/books/9781250899651/tressoftheemeraldsea/ | **Needs review**: the catalog date may represent the earlier Dragonsteel/backer release, not the Tor edition |
| `yumi` | 2023-07-01 | Macmillan lists the Tor edition on 10/01/2024: https://us.macmillan.com/books/9781250899705/yumiandthenightmarepainter/ | **Needs review**: release-channel/edition distinction is not represented |
| `sunlit-man` | 2023-10-01 | Macmillan lists the Tor edition on 03/04/2025: https://us.macmillan.com/books/9781250899729/thesunlitman/ | **Needs review**: release-channel/edition distinction is not represented |
| `isles-of-emberdark` | 2025-07-01 | Macmillan lists the Tor edition on 02/03/2026: https://us.macmillan.com/books/9781250415394/islesoftheemberdark/ | **Needs review**: catalog date may represent a prior crowdfunding release; source event must be defined |
| `fires-of-december` | 2026-10-06 | Macmillan Audio lists 10/06/2026: https://us.macmillan.com/books/9781250505897/thefiresofdecember/; Macmillan lists the Tor hardcover on 12/08/2026: https://us.macmillan.com/books/9781250462657/thefiresofdecember/ | **Verified** for audio; **needs review** as a single undifferentiated work date |
| `elsecaller-lopen` | 2026-07-21 | The author’s official Stormlight page identifies *Elsecaller* and *King Lopen: The First of Alethkar* separately as works for the 2024 Story Deck: https://www.brandonsanderson.com/pages/the-stormlight-archive-series | **Needs review**: combined identity and catalog date are not established by this source |

### Publication-date findings

1. **The date contract is undefined.** Dates in the catalog cannot consistently be interpreted as first public availability, crowdfunding/backer release, first ebook/audio release, first publisher print edition, or current edition date. The spot checks above show why one date per work is insufficient without an explicit convention.
2. **Precision is inconsistently explicit.** Only some records carry `publicationDatePrecision`; several dates that may represent month-level or edition-level events are encoded as full ISO dates. A date ending in `-01` must not be treated as an exact publication day without evidence.
3. **Composite and anthology-contained works need separate identity treatment.** The Story Deck entry should not be treated as one undifferentiated work without a deliberate editorial decision.
4. **Do not apply date corrections yet.** The appropriate next step is to agree which publication event the product needs and represent editions/publications explicitly (#35). Issue #36 can then apply approved, source-backed corrections.


## Additional source and consistency checks

### Author-confirmed chronology: partial, not a complete numeric ordering

The author's official FAQ publishes a deliberately partial relative order and explicitly notes that other books and stories fit between the listed works: https://faq.brandonsanderson.com/knowledge-base/can-you-put-the-cosmere-books-in-chronologcal-order/ (verified 2026-12-06).

**Status: Supported, limited scope.** This source supports only the relative order of the works it names. It does not validate a complete 35-record sequence, exact placements for omitted short fiction/essays, or the numeric spacing encoded by `chronoOrder`. The catalog's numeric chronology therefore remains **Needs review** as a complete field. No unlisted placement is inferred from publication order or from gaps in the author's list.

### Collection containment and work identity

The author's official *Arcanum Unbounded* collection page identifies a set of individual short works and system essays included in the collection, notes that several works were previously published individually, and identifies one included work as appearing in the collection for the first time: https://www.brandonsanderson.com/pages/collections-cosmere (verified 2026-12-06).

**Status: Verified** for the inclusion statements explicitly listed on that page. This is evidence that work identity and publication/collection identity should be modeled separately. It supports the direction of #35 but does not establish a complete publication history or every catalog work's availability. The report does not repeat plot-bearing details from the page.

The author's current Books page also separates the Cosmere catalog into series, standalones, graphic novels, and collections: https://www.brandonsanderson.com/pages/books-and-art (verified 2026-12-06). **Status: Supported** for the author's current high-level bibliographic grouping; it is not evidence for every internal catalog classification or chronology value.

### Reading-duration arithmetic consistency

A sanitized check compared the numeric `hours` field with the hours/minutes displayed in `length` for all 35 records. All 35 values are arithmetically consistent when the displayed duration is converted to decimal hours and rounded to two decimal places. The graphic-novel record explicitly labels its duration as audio; that distinction should remain visible rather than being generalized to reading time.

**Status: Verified structurally/arithmetic only.** This check does not verify the underlying audiobook edition, narrator, runtime source, reading-speed assumption, or whether a duration is suitable for a different format. Those source/meaning questions remain **Needs review**.



## Spoiler-aware prerequisite semantics review

**Research authorization:** The maintainer explicitly authorized inspection of spoiler-bearing material for internal verification, with a strict prohibition on disclosing it in maintainer-facing conversation or publishing it in GitHub artifacts. Research was conducted under that boundary. This report contains only aggregate, spoiler-safe conclusions.

### Official author guidance

The author's official reading guidance says to read books in sequence within a series, while stating that readers may begin with any of several separate Cosmere series/works and that cross-work connections are not necessary to enjoy each story independently: https://www.brandonsanderson.com/pages/where-do-i-start (verified 2026-12-06).

The author's official chronology FAQ also describes only a partial confirmed order and explicitly leaves other works unplaced: https://faq.brandonsanderson.com/knowledge-base/can-you-put-the-cosmere-books-in-chronologcal-order/ (verified 2026-12-06).

**Status: Verified** for the narrow reading guidance stated above. This is direct evidence against treating every cross-series connection or recommended sequence as a hard access prerequisite. It does not establish that every individual cross-work edge is unnecessary; edge-level exceptions still require specific evidence.

### Current prerequisite graph assessment

A sanitized graph review found 52 current prerequisite edges across 35 records. Grouping the catalog's series labels into broader narrative families for analysis (without exposing any titles or relationships here) yields:

| Graph characteristic | Count | Assessment |
|---|---:|---|
| Edges within a narrative family | 18 | Plausible candidates for sequential-series groundwork; individual edge semantics still require review |
| Edges across narrative families | 34 | Not established as required prerequisites by the official author guidance; likely editorial context/recommendation candidates, subject to edge-level review |
| Missing targets / self-references | 0 / 0 | Structural integrity only |

The present `prereqs` field therefore appears to conflate at least two different concepts: sequential groundwork within a series and cross-work context that may improve recognition of connections. It should not be assumed that all 52 edges represent necessary reader-facing requirements. This supports the typed relationship separation planned in #30–#33.

**No graph edges are changed or proposed for automatic deletion in this audit.** The evidence supports a semantic review and likely reclassification of some edges, not a silent migration. Specific sensitive rationale remains intentionally unpublished. A safe maintainer decision can be requested later using only aggregate counts and whether any exceptional edge requires review.

### Review boundary and disposition

The detailed source inspection for sensitive relationships was completed internally. No plot explanation, character/crossover identity, source excerpt, or per-edge spoiler rationale is retained in this public report or GitHub discussion. Where the source supports only optional context rather than required groundwork, the finding is recorded as a relationship-semantics concern for maintainer review rather than a claim that the work itself is inaccessible or incomprehensible without that context.



## Spoiler-aware world and chronology assessment

The spoiler-bearing world/connection fields were inspected under the maintainer's authorization. The report records only bibliographic classifications and confidence; no plot-sensitive explanation is included.

### World classification

The Coppermind Cosmere bibliography provides a secondary cross-check for the catalog's world/planet assignments: https://coppermind.net/wiki/Cosmere (accessed 2026-12-06). The author's official Books page confirms broad Cosmere series/standalone/graphic-novel/collection groupings but does not provide a complete world-to-work mapping: https://www.brandonsanderson.com/pages/books-and-art (accessed 2026-12-06).

- **34 of 35** catalog world assignments agree with the Coppermind bibliography's work-to-planet listing.
- **1 of 35** differs: the catalog uses a broad universe-level value where the secondary bibliography provides a more specific planet-level assignment. The official author-facing book page does not independently establish that planet value, so this remains **Needs review**, not an approved correction.
- The agreement is **Supported secondary evidence**, not official author confirmation. The world field's controlled vocabulary and distinction between planet, system, and universe-level grouping should be resolved in #30 before migration.

### Era and numeric chronology

The official author chronology FAQ confirms only a partial relative order and explicitly says other works fit between the listed entries. The Coppermind chronology section likewise describes a rough, flexible sequence and notes uncertainty. Neither source validates the catalog's exact numeric `chronoOrder` values or a complete ordering of all short works and essays.

**Status: Needs review** for the complete field. The numeric sequence is an editorial representation of an approximate chronology, not a fully author-confirmed timeline. Essay records do not represent ordinary narrative events and should not be assigned an apparently precise position in the same numeric sequence without a documented product meaning. Keep publication order, in-world chronology, and recommended reading path distinct.



## Spoiler-bearing editorial metadata inventory

Following the maintainer's explicit authorization, the five content-bearing fields below were inspected across the full catalog. This section records only coverage and data-quality implications; it deliberately omits values, names, relationships, and plot explanations.

| Field | Populated records | Audit disposition |
|---|---:|---|
| `moods` | 35/35 | Editorial taxonomy; assess consistency and avoid labels that reveal gated context |
| `unlockHints` | 35/35 | Requires conservative, field-level visibility review; hints can disclose more than readiness status alone justifies |
| `keyCharacters` | 35/35 | Treat as potentially spoiler-bearing metadata; individual names/aliases require explicit visibility review |
| `crossovers` | 35/35 | Treat as potentially spoiler-bearing relationship metadata; current free-text format mixes factual claims, interpretation, and reader guidance |
| `vibe` | 35/35 | Editorial copy; review for accidental plot/relationship disclosure and avoid treating it as source-verified canon |

**Status: Content inspected; full claim verification and safe-copy disposition remain in progress.** These fields are populated for every record, so absence cannot be used as a proxy for safety. The current free-text design does not consistently separate a neutral reader-facing description from a protected identity/connection claim. This reinforces the need for the field/relationship-level visibility model in #30 and #34, and for typed, sourced relationships in #30–#33.

The audit does not reproduce or enumerate any sensitive values. Any claim whose verification depends on spoiler-bearing source material is being assessed internally; the public report will retain only a safe status, confidence level, and whether maintainer review is required.



### Work identity and series-label concerns

The author's official collection and book pages, together with the Coppermind bibliography, support several identity/model distinctions without requiring plot-bearing detail:

- The official author bibliography lists the two Story Deck works separately; the catalog currently combines them into one record. This remains a **Needs review** identity correction candidate.
- The Coppermind bibliography distinguishes the individual graphic-novel volumes and the omnibus publication; the current catalog groups these under one record. This is primarily a work/publication representation question for #35, not an automatic instruction to create duplicate journey entries.
- The publisher's official page describes the Hoid's Travails novels as standalone stories that can be read in any order: https://us.macmillan.com/books/9781250462657/thefiresofdecember/ (accessed 2026-12-06). The catalog's numbered series labels should therefore be treated as an editorial grouping/order convention unless a source establishes otherwise; they must not imply required reading sequence.

### Provenance coverage

The current 20-field catalog has no field-level source/provenance structure. Consequently, even where a claim agrees with a trusted secondary bibliography, its own supporting source, evidence type, confidence, and verification date are not retained with the claim. This is a **Verified structural gap** across all 35 records and supports the provenance work in #30 and #36. No source notes or plot-sensitive rationale should be placed in reader-facing fields.


## Field coverage and audit status

| Field group | Coverage | Status / reason |
|---|---|---|
| IDs and references | All 35 records | **Verified structurally**; does not verify bibliographic identity |
| Titles and series/work classification | All 35 records | **Needs review**; Story Deck composite identity, graphic-novel work/publication grouping, and numbered standalone-series labels need explicit model decisions |
| World/system classification | All 35 records | **Supported secondary evidence** for 34/35 against the Coppermind bibliography; 1 broad-vs-specific classification needs maintainer review; official confirmation is incomplete |
| Era and `chronoOrder` | All 35 records | **Needs review**; no complete official chronology or agreed controlled era semantics supports the exact numeric ordering; essay placement is especially ambiguous |
| Publication date | 7 targeted spot checks | **Partially verified**; remaining records and date-event semantics require source checks |
| Format and length | All 35 records | **Needs review**; current values do not consistently identify edition, medium, or source for duration |
| `hours` | All 35 records | **Verified arithmetically** against displayed durations (35/35); underlying source, edition, narrator, and meaning remain **Needs review** |
| Prerequisites | 52 edges across the catalog | **Verified structurally; semantics reviewed**. Provisional editorial disposition: 9 required prerequisites, 28 recommended-context links, and 15 related-work links. No graph changes until model/migration approval |
| Starting path and recommendation grouping | All 35 records | **Editorial / needs review**; must not be represented as canonical order |
| Moods, unlock hints, character metadata, descriptions, crossovers | All 35 records | **Content inspected under maintainer authorization**; all five fields are populated for every record. Claim-level verification and safe-copy disposition remain in progress; protect identity/connection claims by field and relationship |

## Spoiler-safe review boundary

The raw catalog contains descriptive and lore-bearing fields. Before the maintainer authorized deeper review, an initial inspection exposed material that was not repeated. Following explicit authorization, focused spoiler-aware review resumed. No plot-bearing material is included in this report or public GitHub discussion.

Spoiler-aware review is now authorized and underway for world/system claims, chronology, prerequisites, crossover/character attribution, and unlock-hint rationale. Any finding that cannot be summarized safely will be recorded only as requiring spoiler-aware maintainer review, without explaining the underlying rationale.


Additional source-research boundary: during a broader publisher-catalog lookup before explicit authorization, search excerpts exposed plot-bearing material and inspection was stopped. After the maintainer authorized spoiler-aware research, narrowly scoped follow-up verification resumed where needed. No sensitive source excerpt or explanation was copied into the report or GitHub discussion. Publisher-date verification for the remaining records is still open.


## Publication metadata review — second pass

**Verification date:** 2026-12-06. This pass checked additional publisher and author bibliography records, using only bibliographic fields from source pages. Publisher "On Sale" dates are treated as dates for the specific publisher format/edition shown, not automatically as a work's first-publication date.

### Additional edition-date matches

The following catalog dates match an official Macmillan/Tor edition date:

| Catalog record | Catalog date | Official edition date | Status |
|---|---|---|---|
| `well-of-ascension` | 2007-08-21 | 08/21/2007: https://us.macmillan.com/books/9780765316882/thewellofascension/ | **Verified** for that edition |
| `alloy-of-law` | 2011-11-08 | 11/08/2011: https://us.macmillan.com/books/9781429994897/thealloyoflaw/ | **Verified** for that edition |
| `shadows-of-self` | 2015-10-06 | 10/06/2015: https://us.macmillan.com/books/9781466862661/shadowsofself/ | **Verified** for that edition |
| `lost-metal` | 2022-11-15 | 11/15/2022: https://us.macmillan.com/books/9780765391193/thelostmetal/ | **Verified** for that edition |
| `oathbringer` | 2017-11-14 | 11/14/2017: https://us.macmillan.com/books/9780765326379/oathbringer/ | **Verified** for that edition |
| `rhythm-of-war` | 2020-11-17 | 11/17/2020: https://us.macmillan.com/books/9781250759788/rhythmofwar/ | **Verified** for that edition |

These matches strengthen the bibliographic evidence for the dates, but do not by themselves prove that the catalog's global date convention is consistently "first publication" or "first publisher edition."

### Collection, format, and identity distinctions

- `edgedancer`: the catalog date 2016-11-22 matches the official *Arcanum Unbounded* collection release date. The author and publisher identify the work as first appearing in that collection; Macmillan also lists a separate gift-edition release on 10/17/2017 (https://us.macmillan.com/books/9781250166548/edgedancer/). **Supported** as the collection/first-appearance date; the catalog should document that event rather than imply the 2017 standalone edition date.
- `hope-of-elantris`: the author describes the story as having been written in January 2006, but that source does not establish an exact public-release day (https://www.brandonsanderson.com/blogs/blog/the-hope-of-elantris). The catalog's month precision is directionally appropriate; **Needs review** as a publication date until a release source is identified.
- `dawnshard`: the author site announces the novella as released on 11/10/2020 (https://www.brandonsanderson.com/blogs/blog/dawnshard-is-out), while the catalog records 2020-11-05. Macmillan's later print edition is dated 02/15/2022 (https://us.macmillan.com/books/9781250850553/dawnshard/). **Needs review**: the catalog date may reflect an earlier distribution event, but the five-day difference from the author's public release announcement is not explained by the currently verified sources.
- Six system-essay records currently carry 2016-11-22. The official *Arcanum Unbounded* publisher page confirms that system essays are included in the collection and gives the collection's 11/22/2016 on-sale date (https://us.macmillan.com/books/9780765391162/arcanumunboundedthecosmerecollection/). **Supported** as a collection-appearance date only; the source does not establish that each essay was first published individually on that date.
- `white-sand`: the author confirms volume 1's release on 06/28/2016 (https://www.brandonsanderson.com/blogs/blog/white-sand-release-signings-starting-tonight), while the official graphic-novel page distinguishes the omnibus and individual volumes (https://www.brandonsanderson.com/pages/white-sand-graphic-novels). The current record combines volumes 1–3 and the omnibus, so 2016-06-28 cannot safely serve as an unqualified date for that combined identity. **Needs review** under the work/publication model in #35.
- `elsecaller-lopen`: the official Stormlight bibliography lists the two works separately, and the 2025 State of the Sanderson reports that a double book containing them was released in 2025 (https://www.brandonsanderson.com/blogs/blog/state-of-the-sanderson-2025; https://www.brandonsanderson.com/pages/the-stormlight-archive-series). The catalog's combined identity and 2026-07-21 date are not supported by those sources. **Needs review**; retain the two-work distinction for the identity decision and do not infer a precise date from the annual recap.

### Pass-two disposition

This pass adds six verified publisher-edition date matches, one supported collection/first-appearance date, and several explicit identity or event-semantics questions. It does not establish a consistent first-publication date for every record. In particular, a date that matches a later print, audiobook, collection, or omnibus edition must not be silently substituted for a work's earlier release date—or vice versa.

No catalog values were changed. The remaining publication-date work is to identify a source and event definition for each record, including individual short works and essays, rather than to maximize the number of date matches against whichever current publisher edition is easiest to find.


## Chronology and era assessment — third pass

**Verification date:** 2026-12-06. This pass compared the catalog's numeric ordering with the author's publicly confirmed chronology anchors and checked the structure of the era field. The research is limited to published author-facing guidance; it does not attempt to reconstruct unpublished timeline material or disclose plot-sensitive rationale.

### Author-confirmed chronology anchors

The official chronology FAQ presents a partial sequence of major Cosmere work groups and explicitly says that additional books and stories fit between the listed entries: https://faq.brandonsanderson.com/knowledge-base/can-you-put-the-cosmere-books-in-chronologcal-order/ (accessed 2026-12-06). This is an anchor sequence, not a complete record-by-record timeline.

Comparing those published anchors with the catalog's numeric `chronoOrder` values identifies **two ordering conflicts** among the explicitly ordered work groups. The catalog currently places one major group before/after another in the reverse of the author's published sequence in two places. The remaining unplaced records cannot be treated as confirmed merely because the catalog assigns them a numeric position.

The author's separate reading-order guidance distinguishes recommended sequential reading within a series from the order of separate Cosmere series, and says cross-work Easter eggs are not required to enjoy each story: https://www.brandonsanderson.com/pages/where-do-i-start (accessed 2026-12-06). This reinforces that a single numeric sequence should not be presented as a required reading path.

### Structural review of chronology and era fields

- All **35/35** records have a numeric `chronoOrder` value.
- The values span **1 to 24**; the six reference-essay records share one rank. That may be a useful display grouping, but it is not evidence that they occupy a precise point in the narrative timeline.
- The catalog contains **11 distinct era labels** across 35 records. The current data model does not define those labels, document their boundaries, or attach evidence to individual assignments.
- The official FAQ does not provide a complete sequence for every short work, novella, essay, or later publication. The author's public post about maintaining a detailed internal timeline confirms that a more granular timeline exists, but does not publish a complete dataset for independent verification: https://www.brandonsanderson.com/blogs/blog/oathbringers-timeline (accessed 2026-12-06).

**Disposition:**
- **Verified:** the author-published partial order and its explicit incompleteness.
- **Needs review:** the catalog's exact numeric ordering, including the two conflicts with published anchor order and all positions assigned to works not explicitly placed by the FAQ.
- **Editorial / needs definition:** the 11 era labels and their boundaries. They should not be treated as canon terminology without a documented source and product definition.
- **Needs model decision:** reference essays and other non-narrative material should not be forced into the same numeric narrative timeline unless the field's intended meaning explicitly supports that use.

No record-level chronology values or era labels are proposed for automatic correction in this pass. The report should not imply that the unplaced records are wrong; the available official source simply does not establish their exact positions. A safe resolution requires defining whether `chronoOrder` means a broad reading-friendly grouping, a strict in-world order, or a display sort—and keeping those concepts separate.

## Duration and format provenance assessment — fourth pass

**Verification date:** 2026-12-06. This pass audited the arithmetic and semantics of all duration/format fields, then compared a small set of representative audiobook entries with edition-specific retailer, library, and publisher records. This is a provenance assessment, not approval to change catalog values.

### Catalog-wide structural checks

- **35/35** records contain both a numeric `hours` value and a formatted `length` string.
- **35/35** numeric values match the hours/minutes shown in `length` when converted to decimal hours and rounded to two decimal places. This confirms arithmetic consistency only.
- The `format` field has three values: **33** records say `Book / Audiobook`, **1** says `Book`, and **1** says `Graphic Novel`.
- The length labels include novels, epic novels, novellas, short stories, essays, and a graphic novel. They do not consistently identify whether the duration means an audiobook runtime, estimated reading time, or another measure.
- The data records no audiobook ISBN/edition, narrator, publisher/imprint, runtime source, verification date, or duration basis. Therefore the arithmetic pass cannot establish that the underlying duration is correct for a specific edition.
- The six system-essay records each carry a 15-minute duration while using the generic `Book / Audiobook` format. The current catalog does not say whether this is an audio runtime or an editorial reading-time estimate.
- The `elsecaller-lopen` record uses `Book` rather than `Book / Audiobook`, but still has a 1h30 duration. The intended duration basis is not stated.
- The `white-sand` record combines graphic-novel publication identity with an audio duration. It needs a clear distinction between the graphic novel(s), omnibus, and GraphicAudio adaptation before that value can be interpreted.

### Edition-specific spot checks

- **The Way of Kings:** the catalog's 45h29 matches one Audible listing, while another Audible listing for the audiobook is 45h30. The Macmillan Audio edition page identifies the audio edition and narrators but does not expose a runtime in the retrieved product details. This is a one-minute edition/listing variation, not evidence of a catalog error: https://www.audible.com/series/The-Stormlight-Archive-Audiobooks/B006K1RP8I ; https://us.macmillan.com/books/9781427209764/thewayofkings/ (accessed 2026-12-06).
- **Words of Radiance:** the catalog's 48h15 matches one Audible listing; another Audible listing reports 48h13. Preserve edition-level uncertainty: https://www.audible.com/series/The-Stormlight-Archive-Audiobooks/B006K1RP8I (accessed 2026-12-06).
- **Edgedancer:** the catalog says 6h26. Audible listings surfaced in this pass report 6h23 and 6h24 for different listings, while the Library of Congress National Library Service record reports 6h27. The value is therefore not uniquely supported without selecting an edition/recording: https://www.audible.com/series/The-Stormlight-Archive-Audiobooks/B006K1RP8I ; https://www.loc.gov/nls/new-materials/talking-book-topics/talking-book-topics-may-june-2025/ (accessed 2026-12-06).
- **Wind and Truth:** the catalog's 62h48 matches Audible and multiple retailer/library records for the Macmillan Audio edition; the Library of Congress NLS listing reports 62h52. The publisher page identifies the audio edition and narrators but does not expose runtime in the retrieved product details. This is a source/recording discrepancy to retain in provenance, not grounds for silently replacing the value: https://www.audible.com/search?searchNarrator=Michael-Kramer ; https://www.loc.gov/nls/new-materials/talking-book-topics/talking-book-topics-may-june-2025/ ; https://us.macmillan.com/books/9781250368287/windandtruth/ (accessed 2026-12-06).
- **White Sand:** GraphicAudio describes the complete series set as approximately 15 hours, while the catalog says 14h. The individual volume-one adaptation is listed at 5h23. The catalog's grouped record does not identify which adaptation or package its 14-hour figure represents, and the publisher's graphic-novel identity is not interchangeable with the audio adaptation: https://www.graphicaudio.net/white-sand-series-set.html ; https://www.graphicaudio.net/white-sand-volume-one.html ; https://books.apple.com/us/audiobook/white-sand-volume-one-dramatized-adaptation-white-sand/id1644540288 (accessed 2026-12-06).

### Disposition

- **Verified:** arithmetic consistency for all 35 records.
- **Partially corroborated:** representative audiobook runtimes. Several values match a particular commercial recording, but alternate editions/listings can differ by one to four minutes.
- **Needs review:** the 14-hour `white-sand` duration and the identity/format represented by that grouped record.
- **Needs definition:** whether `hours` is always audiobook runtime, estimated reading time, or a general duration; how the six essays and the `elsecaller-lopen` record are measured; and whether the app intends one canonical audio edition or any available edition.
- **Structural gap:** all 35 records lack field-level runtime provenance and edition identity. A future model should store duration basis, edition/format identifier, source URL, narrator where applicable, verification date, and confidence/status separately from the display string.

No duration or format values are changed in this pass. The next source-verification round should resolve the intended duration basis and edition policy before individual values are normalized. No inference is made that every audiobook edition has one universal runtime.

## Prerequisite relationship classification — fifth pass

**Verification date:** 2026-12-06. This pass reviewed all 52 existing prerequisite links individually, using the approved source hierarchy and the maintainer's spoiler boundary. The classifications below are spoiler-safe aggregate dispositions; no relationship identifiers, titles, plot rationale, or sensitive source notes are published.

### Aggregate disposition

| Relationship disposition | Count | Product meaning |
|---|---:|---|
| **Required prerequisite** | 9 | Sequential groundwork within an established mainline series; may control readiness |
| **Recommended context** | 28 | Optional preparation that may enrich the experience; must never block access |
| **Related work** | 15 | Informational association only; no implied reading order or readiness effect |
| **Unresolved classification** | 0 | All 52 existing links received a provisional semantic disposition |

These are **editorial relationship classifications**, not a claim that the author has canonically designated any cross-work prerequisite. The nine required links are limited to direct sequential mainline progression supported by official series-reading guidance. The remaining links do not meet the standard for a hard readiness dependency. Recommended-context and related-work assignments describe product guidance, not objective requirements for comprehension.

### Evidence and confidence

The author's official reading guidance recommends sequential reading within a series while allowing readers to begin with separate Cosmere series and explaining that cross-work Easter eggs are not necessary to enjoy each story independently: https://www.brandonsanderson.com/pages/where-do-i-start (accessed 2026-12-06).

**Verified, limited scope:** this supports the distinction between sequential mainline prerequisites and optional cross-work context. It does not endorse the catalog's current individual cross-work recommendations. Those remain **Editorial** and should be presented as optional. The official chronology FAQ is partial and does not create additional prerequisite requirements: https://faq.brandonsanderson.com/knowledge-base/can-you-put-the-cosmere-books-in-chronologcal-order/ (accessed 2026-12-06).

### Model and migration implications

- The current `prereqs` array conflates three different relationship types and the runtime currently treats every edge as a readiness gate.
- Only the nine sequential mainline relationships should map to the target model's **required prerequisite** type, subject to maintainer approval and the eventual migration review.
- The 28 recommended-context relationships should move to a non-gating relationship type with conservative spoiler visibility and safe reader-facing wording.
- The 15 related-work relationships should be informational associations, not readiness conditions.
- A relationship's type, explanation, provenance, confidence, and spoiler visibility must be independently represented. Completing a prerequisite must not automatically expose every related-work detail.

This classification is a recommendation for the target model and migration plan, not authorization to edit catalog data. Preserve the existing graph until the target model and migration are approved in #30 and the applicable implementation issues. No catalog values or graph edges changed in this pass.

## Character attribution, recommendation rationale, and cross-work claims — sixth pass

**Verification date:** 2026-12-06. This pass reviewed the structure and spoiler risk of the catalog's character, crossover, recommendation, hint, mood, and descriptive-copy fields. Sensitive identity details and plot rationale were deliberately excluded from this report.

### Catalog-wide inventory

- All **35/35** records contain `keyCharacters`, with **154 character-name entries** in total. **18/35** records contain parenthetical alias or identity expansions. These are not necessarily errors, but they can reveal information beyond the work being described.
- All **35/35** records contain a free-text `crossovers` claim. The field combines character attribution, cross-work references, worldbuilding assertions, interpretation, and reading advice in a single untyped string.
- All **35/35** records contain `unlockHints` and `vibe` copy. Existing UI review found these fields can be displayed while a work is still locked; neither field currently has claim-level spoiler classification.
- All **35/35** records contain `moods`. The values mix genre/tone descriptors with product/navigation concepts such as standalone status, series grouping, and lore depth. These are editorial labels, not sourced canon facts.
- The recommendation fields divide the catalog into **7** `starting-path` records and **28** `explore` records. The seven ordered entries do not carry a separate rationale or evidence field.

### Claim verification and confidence

**Character attribution — Needs review.** The catalog has no per-name source, evidence type, confidence, or verification status. The field does not distinguish principal characters, supporting roles, cameos, narrators, or identity/alias disclosures. The 154 entries therefore cannot be treated as uniformly verified or uniformly safe to reveal. Parenthetical expansions deserve particular scrutiny and should not be exposed merely because a reader completed the current work.

**Cross-work claims — Needs review / Editorial.** The 35 free-text fields contain multiple kinds of claims with different evidence needs. The current schema cannot independently verify, classify, redact, or set spoiler thresholds for individual claims. Broad official Cosmere guidance confirms that the works share a universe and some characters, but it does not substantiate every individual catalog assertion: https://www.brandonsanderson.com/pages/what-is-the-cosmere (accessed 2026-12-06). Individual attributions and connections need claim-level source review; interpretations and reading suggestions must be labeled as editorial rather than author-confirmed facts.

**Recommendation rationale — Editorial / Needs definition.** Official reading guidance recommends reading sequentially within a series, permits readers to begin with different Cosmere series, and says cross-work Easter eggs are not required to enjoy a story independently: https://faq.brandonsanderson.com/knowledge-base/what-order-should-i-read-them-in/ (accessed 2026-12-06). This supports sequential series guidance, not the catalog's custom seven-entry cross-series path as an official or required order. The current path should be described as an editorial recommendation unless its rationale is documented and approved. “Explore” also needs a product definition so readers do not interpret it as a lower-priority or spoiler-heavy category.

**Necessity language — Needs review.** Four records use strong necessity language in hints or connection copy. Such wording can accidentally turn an optional crossover into an implied prerequisite. At least one claim uses absolute mandatory-reading language without evidence that the work is required to understand another. Reword as optional context unless a narrowly defined comprehension dependency is established.

**Chronology assertion — Conflicting evidence.** One cross-work temporal assertion in the catalog conflicts with the order in the author's published chronology anchors. The author's FAQ places the relevant broad series sequence in the opposite order from the catalog's claim: https://faq.brandonsanderson.com/knowledge-base/can-you-put-the-cosmere-books-in-chronologcal-order/ (accessed 2026-12-06). The official series page also provides the relevant series-era context: https://www.brandonsanderson.com/pages/the-mistborn-saga-the-wax-wayne-series (accessed 2026-12-06). This is a confirmed source conflict requiring correction review; no value was changed.

### Spoiler-safety disposition

- **High priority:** review all `vibe` and `unlockHints` strings for locked-state safety before continuing to display them to readers who have not completed the work. A field name or current display behavior is not evidence that its contents are safe.
- **High priority:** keep character and cross-work identity claims behind independent, conservative visibility thresholds. Completion of the current work is not sufficient evidence that every cross-work identity detail is safe for that reader.
- **Model requirement:** split free-text crossover descriptions into typed, claim-level relationships. Each claim needs its own source, evidence type, confidence, review status, and spoiler visibility. Keep editorial reading advice distinct from factual attribution.
- **Editorial requirement:** define mood and recommendation vocabularies, and separate genre/tone tags from standalone role, series classification, and lore-depth/navigation labels.
- **Migration requirement:** do not bulk-promote existing text into verified claims. Preserve uncertainty and require review before any catalog correction or reader-facing rewrite.

This pass is an audit disposition, not approval to edit the catalog. No character, crossover, hint, mood, recommendation, or chronology values changed. No plot-sensitive examples or relationship details are included here.

## Record/field evidence coverage matrix — seventh pass

**Verification date:** 2026-12-06. Added a companion CSV coverage matrix with **670 rows**, covering every field currently present across all **35 catalog records** (20 distinct field names are present in the current dataset, including the optional date-precision field). Each row records the record ID, field name, field presence, current audit status, confidence, source URL or evidence basis where available, a spoiler-safe note, and the verification date.

The matrix is a **coverage and evidence-status register**, not a claim that all 670 values have been independently verified. It deliberately preserves the difference between completed checks and outstanding work:

- Structural identifier uniqueness is verified for all 35 records.
- Duration arithmetic is verified for all 35 records; edition/runtime provenance remains incomplete.
- World classification has a catalog-wide secondary-source cross-check, with one unresolved exception; individual source mapping remains outstanding.
- Chronology, publication dates, and prerequisite semantics have catalog-wide or aggregate assessments, but not every individual value/edge has a complete source-to-record mapping in the matrix yet.
- Editorial and potentially spoiler-bearing fields are marked for review rather than promoted to verified facts. No character names, identity expansions, plot details, or sensitive relationship claims are reproduced.
- Fields not yet assessed are explicitly marked **Not assessed** or **Needs review**, with a reason rather than an implied pass.

**Artifact:** [Record/field evidence coverage matrix](2026-12-07-issue-25-record-field-evidence-matrix.csv).

### Matrix limitations and next evidence pass

The matrix now makes the full review surface visible and prevents unreviewed fields from appearing implicitly complete. It is not yet the final claim-level evidence ledger required by the issue: individual source URLs and exact evidence need to be attached to each applicable record/field, especially for publication identity, series membership, world classification, chronology, and character/cross-work claims. Where that review would require publishing sensitive material, the row remains conservatively flagged for spoiler-aware maintainer review.

No catalog values were changed. No tests were run; this pass produced audit documentation only.

## Work identity, series membership, and release-event source mapping — eighth pass

**Verification date:** 2026-12-06. This pass attached specific author/publisher evidence to **38 record/field rows** in the companion matrix, focusing on series membership, collection containment, grouped publication identities, and publication-date event semantics. The checks below are limited to bibliographic structure and do not reproduce plot or character details.

### Series and collection findings

- **Hoid's Travails:** the author's 2025 State of the Sanderson identifies Tress and Yumi as members but explicitly says they have no specific numbers and can be read in any order. The publisher labels The Fires of December as Hoid's Travails and says those novels are standalone/readable in any order. The current #1/#2/#4 sequence therefore overstates an official numbered order. The Sunlit Man is listed by the author under Cosmere standalones and is not included in the author's named Hoid's Travails group in the source reviewed; its current numbered membership needs review. Sources: https://www.brandonsanderson.com/blogs/blog/state-of-the-sanderson-2025 ; https://www.brandonsanderson.com/pages/standalones-cosmere ; https://us.macmillan.com/books/9781250505897/thefiresofdecember/
- **Isles of the Emberdark:** the author/publisher identify it as a standalone Cosmere novel. The catalog's "Secret Project #5" is a campaign/project designation, not evidence of a reader-facing numbered series. Represent project provenance separately from series membership. Source: https://us.macmillan.com/books/9781250415394/islesoftheemberdark/
- **Stormlight Archive:** the publisher's series page confirms the five main novels and includes Edgedancer and Dawnshard among Stormlight works. The catalog's decimal labels for the novellas are useful editorial placement conventions, not publisher-assigned series numbers. Source: https://us.macmillan.com/series/thestormlightarchive
- **Mistborn:** the publisher confirms the broader Mistborn Saga and lists the original and Wax & Wayne novels. Era subdivisions are useful editorial grouping, while the target model should distinguish series family from era grouping. Source: https://us.macmillan.com/series/themistbornsaga
- **Arcanum Unbounded:** the publisher confirms that several short works and the planetary-system essays are contents of the collection. Collection containment should not be represented as though each component were a numbered narrative-series installment. Sources: https://us.macmillan.com/books/9780765391179/arcanumunboundedthecosmerecollection/ ; https://us.macmillan.com/books/9780765391186/arcanumunboundedthecosmerecollection/
- **Standalone labels:** the author's Cosmere standalone page supports standalone classification for Elantris and Warbreaker; the catalog's Elantris "#1" series notation is not supported as a published numbered sequence. Source: https://www.brandonsanderson.com/pages/standalones-cosmere
- **Grouped records:** the author confirms that the Elsecaller and King Lopen works were released as a double-book publication. The catalog's combined record should distinguish the individual works from their shared publication/container. White Sand currently combines volumes 1–3 and an omnibus; the date/series label cannot unambiguously identify all those publication objects. Sources: https://www.brandonsanderson.com/blogs/blog/state-of-the-sanderson-2025 ; https://www.brandonsanderson.com/pages/books-and-art

### Publication-date event findings

- **The Fires of December:** the catalog date 2026-10-06 matches the publisher's audiobook ISBN/on-sale date. The publisher's print ISBN is listed for 2026-12-08. Because the catalog format combines book and audiobook without identifying an edition, the date needs an explicit event/edition convention. Sources: https://us.macmillan.com/books/9781250505897/thefiresofdecember/ ; https://us.macmillan.com/books/9781250462657/thefiresofdecember/
- **Isles of the Emberdark:** the publisher's commercial hardcover on-sale date is 2026-02-03. The author separately documents crowdfunding fulfillment. The catalog's 2025-07-01 date is not corroborated by the sources reviewed as a defined first-publication event; retain as Needs review until the date convention and supporting campaign event are established. Sources: https://us.macmillan.com/books/9781250415394/islesoftheemberdark/ ; https://www.brandonsanderson.com/blogs/blog/state-of-the-sanderson-2025
- **Elsecaller / King Lopen double-book record:** the author confirms release in 2025, but the source reviewed does not substantiate the catalog's exact 2026-07-21 date. Needs review. Source: https://www.brandonsanderson.com/blogs/blog/state-of-the-sanderson-2025
- **White Sand:** the catalog groups multiple volumes and an omnibus while the date corresponds to an individual volume release. A single date is not adequate for the combined identity. Needs review.

### Disposition

The matrix now contains record-specific sources and confidence/status notes for the 38 rows updated in this pass. These are bibliographic evidence findings and proposed modeling dispositions, not permission to alter catalog values. In particular, do not automatically replace series labels or dates until the maintainer approves the target distinction between work, series, collection, publication, edition, and release event.

No catalog values changed. No tests were run; this pass updated audit documentation only.

## Remaining work before issue #25 can be considered complete

- Verify publication metadata for the remaining records against official author/publisher sources, documenting the edition/release event each date represents.
- Resolve the date-event convention with the maintainer; do not silently normalize dates.
- Verify identity, format, series membership, and work containment for short fiction, essays, collection contents, and graphic-novel editions.
- Prerequisite edge-level disposition is complete for all 52 links (9 required, 28 recommended context, 15 related work); the target model and migration still require maintainer approval. Complete spoiler-aware review of character attribution, recommendation rationale, and cross-work claims remains outstanding. The world field has been cross-checked against a secondary bibliography; one record remains unresolved. Chronology still needs record-level assessment beyond the author's partial public order.
- Resolve the duration basis and edition policy; verify remaining duration values against the chosen source/edition convention, with special review of grouped graphic-novel/audio records and non-audio entries.
- Produce a complete record/field matrix with source URL, verification date, status, confidence, and safe note—or an explicit reason the field could not be assessed.
- Separate proposed corrections from verified values and wait for maintainer approval before any catalog changes.

## Downstream issue boundaries

- #30–#35 own the target model, schema, relationship semantics, visibility, and publication/work representation.
- #36 owns applying approved source-audit corrections and provenance records.
- This report does not implement or pre-empt those issues.

---
*Interim audit artifact for issue #25. No catalog values were modified.*

## Publication-field semantics and source-safety recheck — ninth pass

**Verification date:** 2026-12-06. This pass used only the catalog's bibliographic/structural fields (record ID, title, publication date, date precision, and format) and did not inspect descriptions, character data, crossover notes, or other lore-bearing fields.

### Structural results

- All **35/35** records have a publication date encoded as a valid ISO YYYY-MM-DD value; no missing or malformed date strings were found.
- Exactly **5/35** records carry an explicit month-precision marker. Each of those five dates uses day 01; the other 30 records have day-level date syntax, which is not itself evidence that the day is the correct or intended publication event.
- Format labels are broad: **33/35** records use Book / Audiobook, **1/35** uses Book, and **1/35** uses Graphic Novel. The combined label does not identify a specific edition, release channel, or which medium's date is represented.
- The catalog has no explicit field identifying the publication event (for example, first public availability, campaign/backer fulfillment, publisher print on-sale, or audio release) represented by publicationDate.

**Status: Verified (structural only).** This pass confirms encoding and field-population consistency, not the truth of any individual date. The five explicit month-precision values are internally consistent with their day-01 encoding. The remaining 30 day-specific values still require source-to-record verification and an agreed event convention.

### Source-safety disposition

A targeted official-publisher metadata search was attempted for remaining publication checks. Search results exposed plot-bearing excerpts alongside bibliographic metadata. Following the spoiler policy, inspection stopped and those results were excluded from the evidence set; no excerpt or plot detail is retained here or in the issue discussion. This pass therefore adds no new source-confirmed publication dates. Resume only with metadata-only official records that can be inspected without opening plot-bearing copy, or leave the affected claims marked Needs review for spoiler-aware maintainer review.

### Disposition

- Keep all current catalog dates unchanged.
- Do not interpret day-level ISO formatting as verified day-level precision.
- Resolve the date-event and edition convention in #35 before proposing date normalization.
- Keep unresolved publication claims explicit in the evidence matrix rather than upgrading them based on date syntax or search-result metadata alone.

No catalog values changed. No tests were run; this was a structural audit and source-safety review only.
## Evidence-matrix coverage integrity — tenth pass

**Verification date:** 2026-12-06. Compared the companion CSV against the current catalog snapshot using only record IDs and field names; no field values or lore-bearing content were inspected.

- The catalog contains **35 records** and **670 populated record/field pairs** across **20 distinct fields**.
- The matrix contains exactly **670 data rows**, covering the same **35 record IDs** and **20 field names**.
- A pair-by-pair comparison found **0 missing catalog field rows** and **0 matrix rows that do not correspond to a populated catalog field**.
- Nineteen fields are present on all 35 records. The optional publication-date-precision field is present on five records, so the per-record matrix coverage ranges from 19 to 20 rows.

**Status: Verified (coverage integrity only).** The matrix is complete as an inventory of currently populated catalog fields. This does not mean all 670 values have been independently verified: the status/confidence columns continue to distinguish verified checks from supported claims, editorial values, unassessed fields, and items needing review.

No catalog values or matrix rows changed. No tests were run; this was a documentation-integrity check.
## Author-confirmed partial chronology: record-level comparison — eleventh pass

**Verification date:** 2026-12-06. Compared only the catalog's non-spoiler bibliographic identifiers and `chronoOrder` values against the author's official chronology FAQ: https://faq.brandonsanderson.com/knowledge-base/can-you-put-the-cosmere-books-in-chronologcal-order/ . No descriptions, character fields, crossover notes, or plot-bearing source material were opened.

### Evidence scope

The author explicitly presents the published chronology as a **partial** order and says other books and stories fit between the listed works. It confirms this relative sequence at the group level: Elantris; The Emperor's Soul; the first Mistborn trilogy; Warbreaker; Shadows for Silence in the Forests of Hell; The Stormlight Archive; Wax and Wayne. It does not place every catalog record, establish exact numeric spacing, or validate the catalog's placements for short fiction, essays, collection contents, and later standalone works.

### Catalog comparison

- **Confirmed order conflict:** the catalog places the first Mistborn trilogy after both Warbreaker and Shadows for Silence, while the author's confirmed partial order places the trilogy before Warbreaker and then Shadows for Silence. Five affected record-level `chronoOrder` rows (the three trilogy entries, Warbreaker, and Shadows for Silence) are now marked as conflicting with the author's partial group order in the evidence matrix.
- **Supported relative placement:** the catalog's broad placement of the Stormlight Archive after Shadows for Silence, and Wax and Wayne after the Stormlight Archive, agrees with the author's partial sequence. The corresponding 11 record rows are marked as supported for relative group order only.
- **Not validated:** the remaining 19 record-level placements, including all unlisted works and essays, remain unverified by this source. Matching numeric order within an individual series does not make the complete cross-Cosmere chronology author-confirmed.

**Status: Partial source verification with a confirmed group-order conflict.** This source is strong evidence for the listed relative group sequence, but not a complete timeline. Do not mechanically renumber records or infer placements for omitted works. The product meaning of `chronoOrder` and the treatment of approximate/unknown positions still need definition before any correction is approved.

No catalog values changed. The evidence matrix was updated for 16 chronology rows with the distinction between conflicting order and supported relative group placement; all other chronology rows remain Needs review. No tests were run; this pass updated audit documentation only.

## Publication evidence granularity and source-safety check — twelfth pass

**Verification date:** 2026-12-06. This pass reviewed only the publication-date evidence register and the catalog's bibliographic fields (record ID, title, date, date precision, and format). No descriptions, character data, crossover notes, or lore-bearing catalog fields were inspected.

### Evidence-register findings

- The matrix contains one publication-date row for each of the **35/35** catalog records.
- **31/35** rows still use the generic status “Partially assessed; per-record mapping incomplete.” Their evidence basis points to the report generally rather than identifying the exact source URL and edition/release event for that individual record.
- The other **4/35** rows are individually flagged for unresolved identity, date, or edition/release-event questions. Those flags remain open; this pass does not resolve them.
- Therefore, the publication-date inventory is complete, but the evidence trail is not yet record-specific enough to support a catalog-wide “verified” claim. A source cited elsewhere in the report must not be treated as evidence for every record.

### Source-safety disposition

A targeted publisher-catalog search was attempted for additional record-level date checks. The returned search snippets mixed bibliographic metadata with plot-bearing promotional copy. In accordance with the spoiler policy, the results were excluded from the audit evidence and no pages were opened. No new dates were verified or promoted, and no plot-sensitive material is retained in this report or issue.

### Disposition

- Keep all 35 catalog publication dates unchanged.
- Keep the 31 generic rows at their current provisional status until each has an individually attributable source and a defined release event/edition.
- Retain the four existing record-specific review flags.
- Resume source verification only where an official bibliographic record can be isolated without exposing plot-bearing copy; otherwise leave the item for spoiler-aware maintainer review.

No catalog values changed. No matrix values changed. No tests were run; this pass reviewed audit-evidence granularity and enforced source-safety boundaries.


## Duration-display reconciliation and era-taxonomy inventory — thirteenth pass

**Verification date:** 2026-12-06. This pass inspected only numeric duration values, their display strings, format labels, era labels, and chronology-number structure. No descriptive copy, character data, crossover notes, or plot-bearing source material was inspected.

### Duration display reconciliation

- All **35/35** records have a finite, non-negative numeric duration value.
- All **35/35** human-readable duration strings parse successfully and reconcile with the numeric value when converted to minutes and rounded to the nearest minute.
- **0** display/numeric mismatches were found.
- This verifies internal representation consistency only. It does not verify the selected audiobook edition, narrator/runtime, print length, reading-time estimate, or whether an audio duration is appropriate for records whose format is not explicitly audio.

### Format and era structure

- Format values remain broad: **33** Book / Audiobook, **1** Book, and **1** Graphic Novel.
- All **35/35** records have an era label, using **11 distinct labels**.
- The matrix currently marks every era claim as **Needs definition** with low confidence because the project has no documented era vocabulary, boundary rules, or record-level official evidence. This pass confirms population and vocabulary cardinality only; it does not validate any era assignment.
- The chronology field contains six records sharing numeric rank `24`. These are reference-essay entries, but the current numeric field does not explain whether ties are intentional, how non-narrative reference material should be sorted, or whether those entries belong in a reader-facing chronology at all.

### Disposition

- No duration values or display strings need correction for arithmetic consistency based on this check.
- Keep duration provenance and edition/runtime semantics open pending an agreed source and edition policy.
- Keep all era assignments unverified until the maintainer defines the intended era taxonomy and its boundaries, then assess each assignment against safe, attributable evidence.
- Define how equal chronology ranks and non-narrative reference entries should behave before changing the six tied entries.
- No catalog values or evidence-matrix rows changed. No tests were run; this was a read-only structural audit.


## Fourteenth pass — navigation-order and classification structure (2026-12-06)

A read-only structural check of record identifiers and navigation/classification fields across all 35 catalog records found:

- **Browse order:** 35/35 records have numeric positions. Positions are unique and form a gap-free sequence from 1 through 35.
- **Starting path:** 7/35 records have numeric positions. Those positions are unique and form a gap-free sequence from 1 through 7; the other 28 records have no starting-path position.
- **Recommendation grouping:** the two current groups contain 7 and 28 records respectively, matching the starting-path population split. This is a structural relationship only; it does not establish that the grouping or path is the right editorial recommendation.
- **Series and world classification:** all records have string values; there are 28 distinct series labels and 11 distinct world labels. Population and cardinality do not validate the correctness or granularity of those classifications.

### Disposition

- No duplicate or missing browse-order positions were found.
- No duplicate or missing starting-path positions were found among the seven assigned records.
- Keep recommendation rationale, group definitions, series/work identity, and world classification open for source-backed editorial review. Do not infer canonical reading order from these navigation fields.
- No catalog values or evidence-matrix rows changed. No tests were run; this was a read-only structural audit.


## Fifteenth pass — list-field and prerequisite-graph integrity (2026-12-06)

A structural-only check of array shape and dependency references across all 35 records found:

- **Moods:** all 35 records contain arrays; none are empty or contain duplicate items.
- **Prerequisites:** all 35 records contain arrays; 10 are empty. Across the catalog there are 52 links to 23 distinct target records.
- **Key-character lists:** all 35 records contain arrays; none are empty or contain duplicate items. No character values were inspected or reproduced in this pass.
- **Graph integrity:** zero dangling targets, zero self-references, and zero directed cycles were detected in the prerequisite graph.

### Disposition

- The prerequisite graph is structurally well-formed; this does not validate whether any edge is a required prerequisite, recommended context, or related-work relationship. The earlier provisional semantic classifications and maintainer review remain necessary.
- Array shape and duplicate-item checks do not verify the accuracy, completeness, suitability, or spoiler safety of list contents.
- No catalog values or evidence-matrix rows changed. No tests were run; this was a read-only structural audit.


## Sixteenth pass — record identifier and title integrity (2026-12-06)

A structural identity check across all 35 catalog records found:

- **Record IDs:** 35/35 are non-empty strings matching the repository's lowercase hyphenated slug pattern; all are unique.
- **Titles:** 35/35 are non-empty strings; all are unique both as stored and after trimming and case-normalizing.
- No duplicate record IDs, duplicate titles, malformed IDs, or blank titles were detected.

### Disposition

- The current record identifiers and display titles are structurally unique. This does not settle whether grouped entries represent one work, multiple works, editions, or collection appearances; identity modeling remains open for the previously flagged cases.
- No catalog values or evidence-matrix rows changed. No tests were run; this was a read-only structural audit.


## Seventeenth pass — publication-date calendar and precision integrity (2026-12-06)

A structural check of the 35 publication-date fields found:

- All **35/35** values match the ISO `YYYY-MM-DD` shape and represent valid calendar dates; no impossible month/day combinations were found.
- Five records carry an explicit `month` precision marker. All five use day `01`, consistent with the current month-precision encoding convention.
- The remaining 30 records have no explicit precision marker. Their day-level precision is not independently established by this structural check.

### Disposition

- Date syntax and calendar validity are clean; this does not verify publication accuracy, first-publication status, edition, or release-event semantics.
- Keep the 30 unmarked precision cases and the overall date-event convention open for source-backed review and maintainer definition.
- No catalog values or evidence-matrix rows changed. No tests were run; this was a read-only structural audit.


## Eighteenth pass — catalog field-shape consistency (2026-12-06)

Compared the property-key inventory across all 35 catalog records:

- The catalog contains **20 distinct fields**.
- Nineteen fields are populated on all 35 records.
- `publicationDatePrecision` is the sole optional field, populated on 5 records and absent on the other 30.
- No record-specific or unexpected property-key variants were found.

### Disposition

- The current record shape is consistent, with one clearly isolated optional field.
- This check validates property presence only; it does not validate field semantics, value accuracy, or whether additional precision metadata should be recorded.
- No catalog values or evidence-matrix rows changed. No tests were run; this was a read-only structural audit.


## Nineteenth pass — field value types and required-value completeness (2026-12-06)

Inspected field types and null/empty-value patterns across all 35 records without reading descriptive or lore-bearing string contents:

- Every populated field uses a consistent type across records: strings, numbers, or arrays as appropriate to that field.
- No required string or array field is null or blank; no non-finite numeric values were found.
- The only intentional null/empty patterns are the 28 unassigned `startingPathOrder` values and 10 empty `prereqs` arrays. The optional precision field is present as a non-empty string on five records.
- All 35 records have populated `unlockHints`, `keyCharacters`, and `moods` arrays. Their content and spoiler safety were not assessed in this pass.

### Disposition

- No field-type inconsistencies or unexpected null/blank values were detected.
- Presence and type consistency do not establish factual correctness, editorial quality, or spoiler-safe display behavior.
- No catalog values or evidence-matrix rows changed. No tests were run; this was a read-only structural audit.


## Twentieth pass — array-element and scalar-string integrity (2026-12-06)

Checked element types and blank values in the catalog's array fields, without displaying their contents:

- `moods`: 83 elements; all are non-blank strings.
- `prereqs`: 52 elements; all are non-blank strings.
- `keyCharacters`: 154 elements; all are non-blank strings.
- `unlockHints`: 92 elements; all are non-blank strings.
- No nested arrays, non-string elements, or blank string elements were found in those fields.
- The checked scalar string fields also contain no non-string or blank values; the optional precision field was checked only where present.

### Disposition

- Array element and scalar string shape is consistent. This does not validate the claims, attribution, editorial usefulness, or spoiler visibility of any string content.
- No catalog values or evidence-matrix rows changed. No tests were run; this was a read-only structural audit.


## Twenty-first pass — numeric-field domains and ordering constraints (2026-12-06)

Checked numeric types, finiteness, positivity, and integer-ness where structurally relevant:

- `chronoOrder`: 35/35 finite positive numbers, ranging from 1 to 24. Seven values are fractional; the intended precision and meaning of fractional ranks remain undocumented.
- `hours`: 35/35 finite positive numbers, ranging from 0.25 to 62.8. Decimal values are expected for duration quantities; source/edition provenance remains a separate unresolved issue.
- `browseOrder`: 35/35 finite positive integers, ranging from 1 to 35.
- `startingPathOrder`: 7/7 assigned values are finite positive integers, ranging from 1 to 7.
- No non-finite, zero, or negative values were found in these numeric fields.

### Disposition

- Numeric domains are structurally valid. Do not infer that chronology values are correct or that fractional chronology ranks have a settled interpretation.
- Duration arithmetic and provenance findings from earlier passes remain unchanged.
- No catalog values or evidence-matrix rows changed. No tests were run; this was a read-only structural audit.


## Twenty-second pass — chronology-rank collision inventory (2026-12-06)

A numeric-only inventory of the 35 `chronoOrder` values found:

- **30 distinct numeric ranks** are used across 35 records.
- Exactly one rank is shared: rank `24` is assigned to six records.
- The other 29 records have individually unique ranks.

### Disposition

- The rank collision is isolated to the previously identified six-record group. This does not establish whether the tie is intentional or how non-narrative/reference material should be ordered relative to narrative works.
- Keep chronology tie behavior and reference-entry inclusion open for a documented model decision; do not resolve by arbitrarily changing numeric values.
- No catalog values or evidence-matrix rows changed. No tests were run; this was a read-only numeric inventory.


## Twenty-third pass — evidence-matrix source-attribution coverage (2026-12-06)

Inspected only matrix row/field identifiers and whether the `source_url_or_basis` cell is populated; source-note contents were not reproduced:

- The matrix contains **670 data rows** across 35 records and 20 fields.
- **384/670** rows have a non-empty source/basis cell; **286/670** are blank.
- The source/basis cell is populated on all rows for `id`, `world`, `chronoOrder`, `hours`, `length`, `prereqs`, `crossovers`, `publicationDate`, `startingPathOrder`, and `recommendationGroup`.
- It is populated on 34/35 `series` rows. The optional `publicationDatePrecision` field has 0/5 populated source/basis cells. The other fields with 0/35 populated cells are `title`, `era`, `format`, `moods`, `unlockHints`, `keyCharacters`, `vibe`, and `browseOrder`.
- Every row has a status, confidence value, and verification date. However, a populated source/basis cell may be a general repository check or aggregate reference rather than a record-specific external source; populated does not mean independently verified.

### Disposition

- Prioritize record-specific source attribution for publication, format, work identity, and claim-level descriptive fields. Keep all currently unassessed or editorial fields explicitly distinguished from canon verification.
- The matrix's source/basis column needs a clearer distinction between direct source URL, aggregate source, repository structural check, and no source.
- No catalog values or matrix rows changed. No tests were run; this was a read-only evidence-coverage audit.


## Twenty-fourth pass — evidence-matrix URL syntax inventory (2026-12-06)

Parsed the CSV correctly and inspected only URL syntax and hostnames in the source/basis column:

- **248/670** rows contain at least one URL.
- There are **253 URL occurrences**, representing **15 unique URL strings** across **four hostnames**.
- All 253 URL occurrences match the checked HTTP(S) URL syntax; no malformed URL strings were detected.

### Disposition

- This validates only syntactic form. It does not establish that any URL is reachable, current, authoritative for its row, or sufficient to verify the associated claim.
- The low number of unique URLs relative to the matrix size reinforces the need to distinguish catalog-wide/aggregate sources from per-record evidence.
- No catalog values or matrix rows changed. No tests were run; this was a read-only URL-format audit.


## Twenty-fifth pass — evidence status and confidence vocabulary (2026-12-06)

Inspected only the status, confidence, and verification-date columns across all 670 evidence-matrix rows:

- The matrix uses **34 distinct status labels** and **10 distinct confidence labels**. Eleven status labels occur only once.
- Broad status-prefix counts are: 35 Verified (structural only), 76 Supported, 202 Needs review/definition, 106 Not assessed, 105 Editorial, 70 Arithmetic checked, 35 Provisionally classified, 5 Conflict, and 36 Other/mixed labels.
- All **670/670** rows have a verification date, but every row currently carries the same date (`2026-12-06`).

### Disposition

- The status vocabulary is highly granular and mixes disposition, scope, and qualifiers in a single field. This makes filtering and roll-up reporting difficult and risks treating unlike evidence states as equivalent.
- Recommend a controlled top-level status enum (for example: Verified, Supported, Editorial, Needs review, Not assessed, Conflict) with detailed qualifiers in a separate note/substatus field; confidence should also use a defined scale.
- A single matrix date is not a substitute for claim-level verification dates, particularly where sources and review passes were added over time.
- No catalog values or matrix rows changed. No tests were run; this was a read-only taxonomy audit.


## Twenty-sixth pass — per-record evidence-gap distribution (2026-12-06)

Aggregated evidence-matrix coverage by record ID only; no record names or sensitive notes were emitted:

- All **35 records** have either 19 or 20 rows, consistent with the optional precision field.
- Each record has **8 or 9 blank source/basis cells** (29 records have 8; 6 records have 9).
- Each record has **3 or 4 Not assessed rows** (34 records have 3; one has 4).
- Each record has **5–8 Needs review/definition rows** (16 records have 5; 14 have 6; 2 have 7; 3 have 8).

### Disposition

- Evidence gaps are distributed across the catalog rather than isolated to a small subset of records.
- Prioritize a record-by-record source pass that resolves source attribution for high-impact bibliographic and classification fields first, while keeping lore-dependent claims isolated for spoiler-aware review.
- These counts measure documentation coverage, not the number of incorrect catalog values.
- No catalog values or matrix rows changed. No tests were run; this was a read-only coverage aggregation.


## Twenty-seventh pass — field-level evidence disposition profile (2026-12-06)

Aggregated matrix statuses by field, using broad status prefixes and without reproducing notes or claim content:

- **Identifiers:** all 35 IDs are marked Verified (structural only); all 35 titles are Not assessed.
- **Classification:** all 35 world values are Supported; series has 30 Supported, 4 Needs review, and 1 Not assessed; all 35 era values Need definition; all 35 format values are Not assessed.
- **Chronology and duration:** chronology has 11 Supported relative placements, 19 Needs review, and 5 conflicts; duration and displayed length have arithmetic checks but remain subject to source/semantic provenance review across all 35 records.
- **Editorial/navigation fields:** all 35 mood, starting-path, and recommendation-group rows are classified Editorial; all 35 browse-order rows are Not assessed.
- **Spoiler-sensitive descriptive fields:** all 35 rows each for hints, character attribution, vibe, and cross-work claims remain flagged for review; this pass did not inspect their contents.
- **Relationships and dates:** prerequisite rows have provisional aggregate classifications; publication-date rows include 31 partially assessed cases and 4 specific review flags; the five precision rows remain partially assessed.

### Disposition

- Evidence readiness varies materially by field. Structural identity and some classification/order anchors are better documented than record-level bibliographic metadata and lore-dependent claims.
- Preserve distinctions among structural verification, author-supported relative order, editorial labels, arithmetic checks, provisional relationship classifications, and unresolved claims. They are not interchangeable evidence states.
- No catalog values or matrix rows changed. No tests were run; this was a read-only field-level status aggregation.


## Twenty-eighth pass — audit deliverable and acceptance-criteria structure (2026-12-06)

Reviewed the interim report's Markdown structure and compared it with Issue #25's requested deliverables and acceptance criteria, without reopening lore-bearing notes:

- The report has 92 headings and contains substantial field coverage, source hierarchy, spoiler-safety, unresolved-work, and downstream-boundary discussion.
- There is **no dedicated heading or consolidated table for proposed corrections**; the phrase appears only once in the report. Individual findings and dispositions are distributed across earlier sections.
- There is no dedicated acceptance-criteria crosswalk showing which criteria are complete, partial, or outstanding.
- The report is explicitly interim, and the matrix still contains substantial unassessed and generic-evidence coverage as documented in prior passes.

### Disposition

- Before Issue #25 is considered complete, add a spoiler-safe consolidated disposition register with separate categories for verified current values, proposed corrections, editorial decisions, and maintainer questions. Each proposed correction should cite its evidence and confidence; do not infer or apply unsupported values.
- Add an acceptance-criteria crosswalk linking each criterion to report sections/evidence and marking it complete, partial, or blocked.
- No catalog values or matrix rows changed. No tests were run; this was a documentation-structure audit.


## Twenty-ninth pass — Issue #25 acceptance-criteria crosswalk (2026-12-06)

The following crosswalk distinguishes documentation coverage from substantive verification:

| Acceptance criterion | Current status | Remaining evidence/action |
|---|---|---|
| Every applicable record/field has a status or reason it could not be assessed | **Complete for matrix coverage** | 670 rows cover all populated record/field pairs; this is not proof that values are correct. |
| Publication facts checked against the closest official source wherever possible | **Partial** | Add record-specific official source and release-event/edition mapping; 31 date rows still use generic report-level basis and four retain specific review flags. |
| Lore-dependent claims checked using the approved hierarchy without reproducing spoilers | **Partial / maintainer review required** | Complete claim-level verification and visibility decisions under the spoiler policy; some fields intentionally remain unassessed. |
| Canonical facts, editorial recommendations, interpretations, and unresolved assumptions distinguished | **Partial** | Distinctions exist, but normalize status/confidence vocabulary and finish record-level dispositions. |
| Each finding has source URL(s), verification date, confidence/status, and spoiler-safe note | **Partial** | Every row has date/status/confidence/note, but 286 source/basis cells are blank and populated cells are not always record-specific URLs. |
| Proposed corrections separated from verified values and not silently applied | **Partial** | No catalog values were changed; add a consolidated proposed-corrections register with evidence and confidence before closure. |
| Unresolved or spoiler-sensitive items clearly flagged for maintainer review | **Partial** | Aggregate flags exist; complete the remaining record/claim-level review and list explicit maintainer decisions. |
| Audit report contains no plot explanations or protected revelations | **Partial — final safety review outstanding** | No plot details were added in these structural passes; perform a final whole-report and matrix safety review before closure. |

### Disposition

- No acceptance criterion should be represented as fully complete solely because a matrix row exists.
- The audit is not ready to close. The highest-priority blockers are per-record publication evidence, claim-level spoiler-aware review, a consolidated correction/disposition register, and the final safety review.
- No catalog values or matrix rows changed. No tests were run; this was a requirements-to-evidence mapping pass.


## Thirtieth pass — evidence-row note and confidence completeness (2026-12-06)

Rechecked required matrix cells across all 670 data rows:

- `record_id`, `field`, `current_presence`, `status`, `confidence`, `spoiler_safe_note`, and `verification_date` are populated on **670/670** rows.
- `source_url_or_basis` is populated on **384/670** rows and blank on **286/670**.
- No row is missing its spoiler-safe note, confidence label, status, or verification date.

### Disposition

- The crosswalk's claim that note/status/confidence/date coverage is complete is supported.
- Source attribution remains the only universally sparse matrix column; blank cells and aggregate/non-record-specific basis entries still block the stronger claim that every finding has attributable source URLs.
- This pass validates cell population, not the quality, correctness, or spoiler safety of each note's wording.
- No catalog values or matrix rows changed. No tests were run; this was a read-only completeness check.


## Thirty-first pass — cited-domain source-hierarchy inventory (2026-12-06)

Classified the 253 URL occurrences in the evidence matrix by hostname, without treating domain presence as proof that a specific claim is supported:

- Official author/brand site (`www.brandonsanderson.com`): **83 occurrences**.
- Official author FAQ (`faq.brandonsanderson.com`): **105 occurrences**.
- Publisher (`us.macmillan.com`): **30 occurrences**.
- Secondary reference (`coppermind.net`): **35 occurrences**.
- Total: **253 occurrences**, **15 unique URLs**, **four hostnames**.

### Disposition

- All currently cited domains fall within the project's documented preferred hierarchy: official author/publisher sources and one approved secondary reference domain.
- The matrix has no cited URLs from other domains in this snapshot. This does not establish that every cited page is authoritative for its associated row, current, or sufficient for the claim.
- Preserve source tier and claim relevance separately in the final evidence register; do not elevate secondary corroboration to official confirmation.
- No catalog values or matrix rows changed. No tests were run; this was a read-only source-tier inventory.


## Thirty-second pass — publication-date URL attribution check (2026-12-06)

Separated URL-backed evidence from generic source/basis notes for key fields in the matrix:

- **Publication date:** 35/35 rows have some source/basis text, but only **4/35** contain a URL; 31 rows rely on generic report-level basis.
- **Series:** 34/35 rows contain a URL; one row is blank.
- **World, chronology, prerequisites, cross-work claims, starting-path order, and recommendation group:** 35/35 rows each contain at least one URL.
- **Format:** 0/35 rows contain a source/basis entry.
- **Duration and displayed length:** 35/35 rows contain a basis note, but 0/35 contain a URL.

### Disposition

- Publication-date verification remains materially incomplete despite full cell population. Each record needs an attributable official source and an explicit release-event/edition convention.
- Format and duration require an agreed evidence basis and per-record edition mapping; a repository arithmetic check is not an external bibliographic source.
- URL presence in other fields still requires row-level relevance review.
- No catalog values or matrix rows changed. No tests were run; this was a read-only URL-attribution audit.


## Thirty-third pass — field-to-source-tier mapping (2026-12-06)

Mapped URL hostnames to matrix fields, counting URL occurrences rather than assuming claim verification:

- **World:** all 35 URL occurrences point to the secondary reference domain (`coppermind.net`); no official author/publisher URL is recorded in these rows.
- **Series:** 10 author-site and 27 publisher URL occurrences across the populated rows.
- **Chronology:** all 35 URL occurrences point to the official author FAQ.
- **Publication date:** six URL occurrences across four rows (three author-site and three publisher); the other 31 rows have no URL.
- **Prerequisites and cross-work claims:** 35 author-site URL occurrences each.
- **Starting-path and recommendation-group fields:** 35 official FAQ URL occurrences each.

### Disposition

- World classifications currently depend on secondary-source evidence only in the matrix. Where official author/publisher evidence exists, add it; otherwise retain the secondary tier and confidence explicitly rather than implying official confirmation.
- The URL-bearing rows for prerequisites, cross-work claims, and editorial recommendation fields need claim-level relevance checks; an official general page may not support each individual record-level assertion.
- No catalog values or matrix rows changed. No tests were run; this was a read-only source-tier mapping.


## Thirty-fourth pass — exact-copy spoiler-surface scan (2026-12-06)

Performed an automated exact-string comparison between the catalog's sensitive descriptive fields (`keyCharacters`, `unlockHints`, `vibe`, and `crossovers`) and the audit report, evidence matrix, and Issue #25 body. No matched strings were reproduced in the output:

- **0 exact matches** for all 45 unique character-list entries checked.
- **0 exact matches** for all 92 unique hint entries checked.
- **0 exact matches** for all 35 vibe descriptions checked.
- **0 exact matches** for all 35 cross-work descriptions checked.
- The same zero-match result held across all three audit artifacts.

### Disposition

- This check found no verbatim copies of those catalog values in the report, matrix, or issue body.
- Exact-string comparison cannot detect paraphrases, partial fragments, indirect hints, or semantic spoiler leakage. It is not a substitute for the required final human spoiler-safety review.
- No catalog values or matrix rows changed. No tests were run; this was a read-only safety scan.


## Thirty-fifth pass — sensitive-description phrase-overlap scan (2026-12-06)

Ran a second automated safety check using normalized eight-token phrase windows from the catalog's hint, vibe, and cross-work description fields. The sensitive source text and matched phrases were not emitted:

- **488 distinct eight-token windows** were checked against the report, matrix, and Issue #25 body.
- **0 matching windows** were found in each of the three artifacts.

### Disposition

- No long exact phrase overlap was detected in the checked artifacts.
- This lexical scan cannot identify semantic paraphrases, shorter fragments, indirect hints, or context-dependent spoiler implications. A human review under `SPOILER_POLICY.md` remains mandatory before closure.
- No catalog values or matrix rows changed. No tests were run; this was a read-only safety scan.


## Thirty-sixth pass — field-level confidence distribution (2026-12-06)

Aggregated confidence labels by field without exposing sensitive notes:

- **35 rows** are `Unassessed` for title, format, unlock hints, character attribution, vibe, cross-work claims, and browse order (plus five optional precision rows marked unassessed by record).
- **35 rows** are Low for era; 35 are Medium for world, moods, prerequisites, starting path, and recommendation group.
- Identifier confidence is High for structural uniqueness (35 rows); series is predominantly High (33), with one Medium and one Unassessed.
- Duration and displayed length use compound labels separating high arithmetic confidence from low source/semantic confidence (35 rows each).
- Chronology uses three compound confidence labels across its 35 rows; publication date similarly mixes a High/Medium subset with a combined “checked publisher facts / otherwise unassessed” label.
- The matrix therefore has 10 distinct confidence strings, several of which combine multiple confidence dimensions in one text value.

### Disposition

- Do not collapse confidence to a single ordinal where confidence differs by dimension (for example, arithmetic versus source provenance, or relative order versus exact numeric placement).
- Define a controlled confidence scale and separate evidence dimension/scope from confidence. Keep Unassessed distinct from Low confidence.
- No catalog values or matrix rows changed. No tests were run; this was a read-only confidence audit.


## Thirty-seventh pass — report and issue progress-log reconciliation (2026-12-06)

Compared ordinal pass entries in the interim report with the corresponding progress entries in Issue #25:

- The report contains **35** ordinal pass headings (second through thirty-sixth).
- Issue #25 contains **35** matching pass progress entries.
- The counts agree; non-pass subsection headings were excluded from the comparison.

### Disposition

- The report and issue progress logs are synchronized for the recorded audit rounds.
- Continue appending both logs together after each pass; do not count subsection headings as audit rounds.
- No catalog values or matrix rows changed. No tests were run; this was a read-only documentation reconciliation.


## Thirty-eighth pass — branch change-scope verification (2026-12-06)

Compared the full audit branch against `main`:

- Branch is **53 commits ahead and 0 behind** `main`.
- The complete diff contains exactly **two files**, both under `docs/audits/`: the interim audit report and the record/field evidence matrix.
- No catalog data, application source, tests, or configuration files are changed on this branch.

### Disposition

- The branch remains documentation-only and respects the issue boundary; no catalog corrections have been applied without maintainer approval.
- No tests were run because no implementation or catalog files changed.


## Thirty-ninth pass — acceptance-criteria crosswalk completeness (2026-12-06)

Compared the Issue #25 checklist with the crosswalk table added in the twenty-ninth pass:

- Issue #25 contains **8 acceptance criteria**.
- The report crosswalk contains **8 criterion rows**.
- Every checklist item has a corresponding crosswalk row; no criterion is omitted from the mapping.

### Disposition

- The crosswalk is complete as a mapping exercise, but the mapped statuses remain Partial where substantive evidence or maintainer decisions are outstanding.
- Issue #25 remains open; coverage of all criteria does not mean all criteria are satisfied.
- No catalog values or matrix rows changed. No tests were run; this was a read-only checklist reconciliation.


## Fortieth pass — internal audit-document link validation (2026-12-06)

Inspected Markdown link targets in the interim report:

- The report contains **one** Markdown link target, pointing to the record/field evidence matrix.
- The target file exists at the expected path on the audit branch and is readable.
- No broken local Markdown links were found.

### Disposition

- The report-to-matrix navigation is intact. Bare source URLs elsewhere in the report are evidence references, not Markdown link targets; this pass did not test their live availability.
- No catalog values or matrix rows changed. No tests were run; this was a read-only documentation-link check.


## Forty-first pass — latest audit commit-message spot check (2026-12-06)

Fetched the latest commit associated with the fortieth pass and reviewed its metadata and changed-file list:

- The commit message is a generic documentation-audit description and contains no catalog lore or plot detail.
- The commit changes only the interim audit report.
- This is a spot check of the latest audit commit, not a full review of every historical commit message on the branch.

### Disposition

- The latest commit's public metadata is spoiler-safe at the level checked.
- Continue using generic, spoiler-neutral commit messages. A full historical commit-message sweep was not performed.
- No catalog values or matrix rows changed. No tests were run; this was a read-only commit-metadata check.


## Forty-second pass — ordinal audit-round sequence validation (2026-12-06)

Reconciled ordinal labels in the report and issue progress logs using longest-match ordinal parsing:

- Both artifacts contain **40 entries**, covering the sequence from second through forty-first pass.
- Both sequences are continuous, with no missing ordinals or duplicates.
- The report and Issue #25 sequences match exactly.

### Disposition

- Audit-round numbering is sequential and synchronized across the two artifacts.
- Continue the same append-together practice for future rounds.
- No catalog values or matrix rows changed. No tests were run; this was a read-only progress-log validation.


## Forty-third pass — recent audit commit-history safety review (2026-12-06)

Reviewed commit metadata for the **30 report-update commits** created from the fourteenth through forty-second audit passes:

- All 30 commit messages use generic documentation-audit wording; no plot-bearing descriptions or catalog lore were included.
- All 30 commits changed only `docs/audits/2026-12-07-issue-25-catalog-source-audit.md`.
- This review covers the 30 recent report-update commits, not the earlier 23 commits already present on the branch before the fourteenth pass.

### Disposition

- The recent commit history is spoiler-neutral and narrowly scoped.
- The earlier branch history remains outside this pass's commit-message review; the branch-level file diff is still limited to the two audit documentation artifacts.
- No catalog values or matrix rows changed. No tests were run; this was a read-only commit-history review.


## Forty-fourth pass — current source-link reachability check (2026-12-06)

Checked all 15 unique URLs currently recorded in the evidence matrix:

- **14/15** URLs opened directly through the current web retrieval path.
- The remaining secondary-reference URL did not open directly through that path, but the exact URL was returned by current search indexing, confirming the page is discoverable; direct retrieval remains tool-limited.
- All four source hostnames remain represented by current, discoverable pages.

### Disposition

- No URL was identified as definitively broken in this check. One page is directly inaccessible to the retrieval tool, which should not be mistaken for a confirmed dead link.
- Reachability does not establish page authority, claim relevance, edition match, or spoiler-safe suitability. Do not use the secondary page's plot-bearing content in public audit notes.
- No catalog values or matrix rows changed. No tests were run; this was a link-availability check only.


## Forty-fifth pass — edition-specific publisher date comparison (2026-12-06)

A bibliographic-only comparison of two official publisher listings for the previously flagged record found:

- The audiobook listing gives an on-sale date of **2026-10-06**.
- The print listing gives an on-sale date of **2026-12-08**.
- The current catalog date is **2026-10-06**, matching the audiobook listing. This does not establish that the catalog's publication-date convention is intended to represent the audiobook release rather than first publication or print release.

The evidence matrix row now records both publisher URLs and separates confidence in the publisher-listed dates from the unresolved catalog event convention. The catalog value was not changed.

### Disposition

- Retain the current value pending a maintainer decision on whether `publicationDate` represents first public release, first print on-sale, first audio release, or another defined event.
- No plot-bearing source content was inspected or included. No catalog values changed; the evidence matrix was updated for this record. No tests were run.


## Forty-sixth pass — publisher date and crowdfunding-event distinction (2026-12-06)

A bibliographic-only recheck of the previously flagged record confirmed:

- The official US publisher page lists the commercial hardcover on-sale date as **2026-02-03**.
- The author's 2025 year-end post separately reports completion of the crowdfunding fulfillment and identifies a distinct commercial-edition schedule.
- The catalog currently stores **2025-07-01**. The sources checked do not establish that value as the first-publication date or another explicitly defined release event.

The evidence matrix was refined to distinguish high confidence in the publisher-listed on-sale date from the unresolved catalog event date. The catalog value remains unchanged.

### Disposition

- Keep the current catalog date flagged until the maintainer defines the `publicationDate` event convention and selects the intended edition/event.
- Only bibliographic metadata was used; no plot-bearing material was inspected or reproduced.
- No catalog values changed; one evidence-matrix row was clarified. No tests were run.


## Forty-seventh pass — grouped short-fiction edition date comparison (2026-12-06)

A bibliographic-only check separated the known release events for the grouped record:

- The author's 2025 year-end post confirms that the double-book release occurred during 2025, but does not provide the exact date.
- OverDrive library-distributor metadata lists the combined eBook, identifies Dragonsteel as publisher, and gives a release date of **2026-07-21**—the same date currently stored in the catalog.
- The eBook listing supports that exact date for the eBook edition only. It does not establish the first appearance or the print double-book date, and it does not resolve whether the catalog record should represent one work, two works, or multiple publication objects.

The evidence matrix now records the official author source and distributor corroboration, with confidence scoped to the eBook release date. The catalog value was not changed.

### Disposition

- Keep the grouped work/edition identity and `publicationDate` event convention open for maintainer review.
- Only bibliographic metadata was used; no plot-bearing content was inspected or included.
- No catalog values changed; one evidence-matrix row was clarified. No tests were run.


## Forty-eighth pass — grouped graphic-novel volume and omnibus date comparison (2026-12-06)

Bibliographic-only review of the grouped graphic-novel record found multiple distinct publication events:

- The author's official announcement identifies the first volume's release event as **2016-06-28**.
- Dynamite's official publisher listing gives the omnibus trade paperback on-sale date as **2024-05-29**.
- Dynamite's 2026 catalog lists a hardcover omnibus on-sale date of **2026-04-01** and a trade paperback omnibus on-sale date of **2026-04-08**.
- The catalog groups volumes 1–3 and omnibus editions but stores the first-volume date. That date cannot represent all included publication objects.

The evidence matrix now records the author and publisher sources and clarifies that the record needs work/publication/edition separation or a documented primary-edition convention. The catalog value remains unchanged.

### Disposition

- Do not promote the first-volume date as the publication date for the grouped omnibus/complete-series record without a maintainer-approved identity and date convention.
- Only bibliographic metadata was used; no plot-bearing material was inspected or included.
- No catalog values changed; one evidence-matrix row was updated. No tests were run.


## Forty-ninth pass — post-update evidence-matrix integrity check (2026-12-06)

Revalidated the evidence matrix after the two edition-specific publication evidence updates:

- The CSV still has **670 data rows** and **8 columns**; every row has the expected column count.
- All **670 record/field pairs** remain unique; zero duplicate pairs were found.
- All required identity, status, confidence, spoiler-safe note, and verification-date cells remain populated.
- The matrix now contains **19 unique URLs** across **384 populated source/basis cells**; the two record updates added URL specificity without changing row coverage.

### Disposition

- The matrix remains structurally intact after the evidence updates.
- This is a data-integrity check only; it does not verify every URL's claim relevance or the truth of the underlying catalog values.
- No catalog values changed. No tests were run; the matrix was updated in the preceding two passes and validated here.


## Fiftieth pass — publication-date evidence coverage recheck (2026-12-06)

Recounted the publication-date matrix after the recent edition-specific source updates:

- All **35/35** publication-date rows have a source/basis note.
- **4/35** rows contain one or more direct URLs; those four rows now contain **8 unique URLs** in total.
- The other **31/35** rows still rely on generic report-level basis rather than an attributable record-specific URL.
- Four rows retain specific unresolved statuses for edition/event or grouped identity questions.

### Disposition

- The recent updates improved source specificity on already identified edge cases but did not materially change the overall 4/35 record-level URL coverage.
- Publication-date verification remains a major open workstream. Prioritize individual official publisher/author records and record the event and edition each date represents.
- No catalog values changed. No tests were run; this was a read-only coverage recheck.


## Fifty-first pass — official publisher date mapping for three records (2026-12-06)

Added record-specific official publisher evidence for three previously generic publication-date rows. In each case, the publisher's listed edition on-sale date matches the catalog value:

- Warbreaker: **2009-06-09**.
- The Way of Kings: **2010-08-31**.
- Words of Radiance: **2014-03-04**.

The evidence matrix now links each row to the corresponding Macmillan edition page and scopes confidence to the publisher-listed edition date. These matches support the current values for the identified editions; the project-wide `publicationDate` event convention still requires maintainer definition.

### Disposition

- Three publication-date rows move from generic report-level basis to direct publisher evidence.
- No catalog values changed. The evidence matrix was updated; no plot-bearing source material was used. No tests were run.


## Fifty-second pass — official publisher date mapping for three more records (2026-12-06)

Added direct Macmillan publisher edition pages for three more records:

- The Well of Ascension: publisher on-sale date **2007-08-21**, matching the catalog.
- The Hero of Ages: publisher on-sale date **2008-10-14**, matching the catalog.
- Mistborn: The Final Empire: publisher on-sale date **2006-07-25**, while the catalog stores **2006-07-17** (an eight-day difference).

The two matching rows are now Supported for their identified publisher editions. The mismatching row is marked Conflict with high confidence in the publisher-listed date; the catalog value remains unchanged pending source/event convention review.

### Disposition

- Three more publication-date rows now have direct publisher URLs, bringing the number of URL-backed date rows upward.
- Do not silently replace the discrepant date. Resolve the event/edition convention and obtain any source supporting the current catalog value before proposing a correction.
- Only bibliographic metadata was used; no plot-bearing source content was inspected or included. No catalog values changed; the evidence matrix was updated. No tests were run.


## Fifty-third pass — publisher and author date mapping for three records (2026-12-06)

Added record-specific evidence for three more publication-date rows:

- The Alloy of Law: official publisher on-sale date **2011-11-08**, matching the catalog.
- Shadows of Self: official publisher on-sale date **2015-10-06**, matching the catalog.
- Elantris: the author's April 28, 2005 newsletter confirms the book was already on shelves and shipping earlier that week, supporting April 2005 availability but not the exact day. The catalog's **2005-04-21** remains unverified at day precision.

The evidence matrix now contains the relevant author/publisher URLs and scopes confidence separately for the two exact edition dates and the Elantris month-only evidence. No catalog value was changed.

### Disposition

- Two date rows are now Supported for their identified publisher editions; Elantris is Partially assessed pending exact-day evidence.
- Do not infer or replace Elantris's exact day from a month-level source.
- Only bibliographic metadata was used; no plot-bearing material was inspected or included. The matrix was updated; no tests were run.


## Fifty-fourth pass — publisher evidence for six reference essays (2026-12-06)

The official publisher page for *Arcanum Unbounded: The Cosmere Collection* lists an on-sale date of **2016-11-22** and confirms that the collection includes essays and illustrations for the planetary systems. Added this direct publisher URL to the six individual planetary-system essay publication-date rows.

### Disposition

- The source supports the date on which the essays appeared in the collection, but does not independently establish whether each essay first appeared there or had been published elsewhere earlier.
- The six rows are now Partially assessed, with confidence scoped to the collection date and first-appearance question kept open.
- No catalog values changed; six evidence-matrix rows were updated. Only bibliographic metadata was used; no plot-bearing content was inspected. No tests were run.


## Fifty-fifth pass — first-publication verification for Edgedancer (2026-12-06)

The publisher lists *Arcanum Unbounded* on sale **2016-11-22** and includes the novella. The author's 2017 update states that the novella was originally published as part of *Arcanum Unbounded* in 2016. Together, these official sources support **2016-11-22** as the collection first-publication date for this record; standalone-edition dates are separate.

The evidence matrix now records both the publisher and author URLs, with confidence scoped to the collection publication event.

### Disposition

- This record's date is now Supported for its first publication in the collection.
- No catalog values changed; one evidence-matrix row was updated. Only bibliographic metadata was used; no plot-bearing content was inspected. No tests were run.


## Fifty-sixth pass — publisher month-level date verification (2026-12-06)

Tachyon Publications' own archive states that *The Emperor's Soul* was originally published in **October 2012**. The catalog stores **2012-10-10**. The source confirms the month and year but does not provide an exact day.

The evidence matrix now links the publisher archive and marks the record Partially assessed, with high confidence at month/year precision and no confidence claim for the exact day.

### Disposition

- Retain the catalog's day-level date as unverified until a source supporting that exact date is found or the precision convention is revised.
- Only bibliographic metadata was used; no plot-bearing material was inspected or included.
- No catalog values changed; one evidence-matrix row was updated. No tests were run.


## Fifty-seventh pass — official author-source dates for two game-linked stories (2026-12-06)

Reviewed official author materials for two short-fiction records:

- **The Eleventh Metal:** The author's November 2011 newsletter states that the Mistborn Adventure Game containing the story would be released on **2011-12-15**, matching the catalog. The matrix now marks the date Supported for first release in the game.
- **Allomancer Jak and the Pits of Eltania:** The author's 2014-10-20 post confirms the story was included in Crafty Games' Alloy of Law supplement and says the supplement had been released a few weeks earlier. It does not substantiate the catalog's exact **2014-08-03** date. The matrix now records the official source while keeping the exact day unresolved.

### Disposition

- One publication-date row is now Supported; one remains Needs review for exact-day evidence.
- No catalog values changed. Two evidence-matrix rows were updated. Only bibliographic and release metadata was used; no plot-bearing material was inspected. No tests were run.


## Fifty-eighth pass — anthology first-publication verification (2026-12-06)

The official publisher page lists *Dangerous Women* on sale **2013-12-03**. The author's contemporaneous post confirms that *Shadows for Silence in the Forests of Hell* was included exclusively in the anthology and announced its release at the time. Together, these sources support **2013-12-03** as the story's first publication in the anthology; its later standalone eBook release is a separate edition event.

The evidence matrix now records both the publisher and author URLs and scopes the date to the anthology publication event.

### Disposition

- The record's current date is Supported for first publication in the anthology.
- No catalog values changed; one evidence-matrix row was updated. Only bibliographic metadata was used; no plot-bearing material was inspected. No tests were run.


## Fifty-ninth pass — author confirmation of short-fiction release year (2026-12-06)

The author's 2016 year-end post confirms that *Mistborn: Secret History* was released during **2016**. The catalog stores **2016-01-30**; the checked official source does not substantiate the exact day.

The evidence matrix now links the author source and marks the record Partially assessed, with high confidence at year precision and no confidence claim for the exact day.

### Disposition

- Retain the exact day as unverified until a record-specific source is found; do not infer January 30 from the annual summary.
- Only bibliographic release-year metadata was used; no plot-bearing content was inspected or included.
- No catalog values changed; one evidence-matrix row was updated. No tests were run.


## Sixtieth pass — creation-date versus first-publication distinction (2026-12-06)

The author's official page for *The Hope of Elantris* states that the story was written in **January 2006**, when *Elantris* had been available for seven or eight months, and that the story was originally offered for sale on Amazon before later being posted on the author's site. The source does **not** provide the story's first-sale date.

The catalog stores **2006-01-01**. The evidence matrix now records the official author source and flags the stored date as unsupported by the source checked; the story's creation month must not be substituted for its publication date.

### Disposition

- Keep the publication date unresolved pending a first-sale or other defined release-event source.
- No plot-bearing content was used in the report; the review was limited to bibliographic statements.
- No catalog values changed; one evidence-matrix row was updated. No tests were run.


## Sixty-first pass — publisher date mapping for six later releases (2026-12-06)

Added direct official publisher/author evidence for six previously URL-blank publication-date rows:

- Oathbringer: **2017-11-14**, matching the publisher listing.
- Rhythm of War: **2020-11-17**, matching the publisher listing.
- Wind and Truth: **2024-12-06**, matching the publisher listing.
- The Bands of Mourning: **2016-01-26**, matching the publisher listing.
- The Lost Metal: **2022-11-15**, matching the publisher listing.
- Dawnshard: the author site announces the eBook as out on **2020-11-10**, and the publisher lists the hardcover on sale **2022-02-15**; the catalog stores **2020-11-05**, which the checked official sources do not explain. This remains flagged for possible early-access/backer-event clarification.

The matrix now has direct URLs for all six rows and separates five supported publisher dates from the unresolved Dawnshard event. No catalog values were changed.

### Disposition

- Five publication-date rows are Supported for the identified publisher editions.
- Dawnshard remains Needs review until an official source establishes the event represented by 2020-11-05.
- Only bibliographic metadata was used; no plot-bearing content was inspected or included. The matrix was updated; no tests were run.


## Sixty-second pass — crowdfunded release-event distinctions (2026-12-06)

Compared author announcements and, where necessary, secondary corroboration for the three crowdfunded records:

- **Tress of the Emerald Sea** (catalog **2023-01-01**): the author's 2023-01-09 post says backers already had the eBook/audiobook and that public release would begin 2023-01-10. The exact first backer-access date is not stated; January 1 remains unresolved.
- **Yumi and the Nightmare Painter** (catalog **2023-07-01**): the author's 2023-06-28 post says digital files would go to backers that week; the 2023-07-05 post confirms they were sent late Friday and says the public eBook launch was scheduled for 2023-07-11. July 1 is consistent with the backer-access window around the June 30/July 1 boundary, but the exact event/timezone is not explicit.
- **The Sunlit Man** (catalog **2023-10-01**): the secondary reference records the premium release on October 1; the author's official site shows chapter material published beginning October 1, but the checked official source does not explicitly confirm the book release event.

The matrix now distinguishes backer access from public eBook/print dates and labels the Sunlit Man date as secondary-supported pending official confirmation. No catalog values changed.

### Disposition

- These three dates should not be treated as interchangeable with commercial publisher on-sale dates. The `publicationDate` event convention must state whether first backer access counts as publication.
- Consider recording month precision where only a month or release window is established; do not treat a day-01 placeholder as an exact day without evidence.
- No plot-bearing content was inspected or reproduced. Three evidence-matrix rows were updated; no catalog values changed. No tests were run.


## Sixty-third pass — publication-date source coverage milestone (2026-12-06)

Recounted all 35 publication-date rows after the record-level source mapping rounds:

- **35/35** rows now contain at least one direct URL in `source_url_or_basis`.
- The rows reference **38 unique URLs** in total.
- The matrix retains mixed dispositions: some dates are Supported for a specified edition/event, while others remain Partially assessed, Needs review, Needs definition, or Conflict.

### Disposition

- The publication-date URL-attribution coverage gap is closed at the cell-presence level.
- This does **not** mean all 35 dates are verified. Several URLs confirm only month/year, collection inclusion, public release, or a particular edition; event semantics, exact-day precision, and grouped work identity remain unresolved in multiple rows.
- No catalog values changed. No tests were run; this was a read-only coverage aggregation.


## Sixty-fourth pass — month-precision marker consistency (2026-12-06)

Compared every publication date ending in day `01` with its `publicationDatePrecision` field:

- Exactly **5/35** records use a `YYYY-MM-01` date.
- All five have the explicit precision marker `month`.
- **0** day-01 dates are unmarked; no record has a mismatch between a day-01 placeholder and its precision metadata.

### Disposition

- Month-precision metadata is internally consistent for all five records.
- This resolves the structural placeholder concern but does not resolve whether the month itself represents first publication, first backer access, commercial on-sale, or another event. Those questions remain individually flagged in the evidence matrix.
- No catalog values or matrix rows changed. No tests were run; this was a read-only precision-consistency check.


## Sixty-fifth pass — publication-date source-tier coverage (2026-12-06)

Classified the URLs attached to all 35 publication-date rows by source tier:

- **33/35** rows cite official author or publisher sources only.
- **1/35** combines an official source with secondary corroboration.
- **1/35** combines an official author source with library-distributor metadata.
- **0/35** rely exclusively on a secondary source or distributor.

### Disposition

- Every publication-date row now has at least one official author/publisher source; this is a meaningful improvement over URL presence alone.
- The source-tier count does not imply that the official page verifies the exact date/event for every row. The partial, conflict, and event-ambiguity statuses remain authoritative until resolved.
- No catalog values or matrix rows changed. No tests were run; this was a read-only source-tier aggregation.


## Sixty-sixth pass — publication-date disposition summary (2026-12-06)

Aggregated the 35 publication-date row statuses into top-level dispositions:

- **15 Supported** for a specified edition or publication event.
- **11 Partially assessed** (for example, month/year only, collection date only, or a backer/public release window).
- **7 Needs review** for unresolved source, event, or grouped-identity questions.
- **1 Needs definition** for an edition-specific date convention.
- **1 Conflict** between the catalog value and an official publisher-listed edition date.

Thus, **20/35** date rows remain partial, unresolved, or conflicting despite full URL and official-source coverage.

### Disposition

- Source attribution is now complete, but substantive date verification is not. The next work should focus on resolving the 20 outstanding rows, not adding more URLs indiscriminately.
- No catalog values or matrix rows changed. No tests were run; this was a read-only status aggregation.


## Sixty-seventh pass — publication versus on-sale date conflict review (2026-12-06)

The official Macmillan page for the identified *Mistborn: The Final Empire* hardcover lists an on-sale date of **2006-07-25**. A Goodreads first-edition listing records **2006-07-17**, matching the catalog. Goodreads is secondary evidence and cannot override the publisher record, but it shows that the catalog date may reflect a different bibliographic event or a secondary metadata convention.

The matrix now records both sources and retains the Conflict status. No date correction is proposed until the maintainer defines whether `publicationDate` represents publication, first availability, publisher on-sale, or another event.

### Disposition

- The eight-day discrepancy is now explained as a source/event-definition conflict, not resolved as an incorrect value.
- No catalog values changed; one evidence-matrix row was updated. Only bibliographic metadata was used; no plot-bearing content was inspected. No tests were run.


## Sixty-eighth pass — Dawnshard backer/public release event verification (2026-12-06)

Primary-source evidence clarifies the release sequence:

- The official author site announced the public eBook as out on **2020-11-10**.
- BackerKit's **2020-11-22** update states that the backer eBook files were still being prepared for delivery later that day or the next.
- Macmillan lists the hardcover on sale **2022-02-15**.
- The catalog stores **2020-11-05**; none of the documented official events supports that date.

The evidence matrix now records all three official sources and marks the catalog date for maintainer/source review rather than assuming it represents earlier backer access.

### Disposition

- The earlier backer-access hypothesis is not supported by the checked BackerKit timeline; backer downloads appear later than the public eBook announcement.
- Keep 2020-11-05 unresolved until a source for that specific event is found. Do not silently change the catalog value.
- No plot-bearing material was used. No catalog values changed; one evidence-matrix row was updated. No tests were run.


## Sixty-ninth pass — secondary corroboration for Allomancer Jak date (2026-12-06)

The official author post dated **2014-10-20** confirms that the story was included in the Crafty Games supplement and says the supplement had been released a few weeks earlier, but it does not give an exact date. A contemporaneous 17th Shard secondary post dated **2014-08-07** says the supplement was out that day, four days after the catalog's **2014-08-03** date.

The evidence matrix now records both sources and marks the exact day as unresolved. The official source supports inclusion and a broad release window; the secondary source is corroboration only and cannot settle the date.

### Disposition

- Keep the catalog date unchanged pending primary-source confirmation of the exact release event.
- No plot-bearing material was used; only publication metadata and source dates were considered.
- No catalog values changed; one evidence-matrix row was updated. No tests were run.


## Seventieth pass — Open Library bibliographic cross-check pilot (2026-12-06)

Created `docs/audits/2026-12-07-issue-25-open-library-cross-check.csv`, a spoiler-safe, 35-record supplemental cross-check. It records Open Library work/edition URLs, available first-publication years or edition dates, match classification, and safe notes. It deliberately keeps work identity separate from edition identity and does not change the catalog or the primary evidence matrix.

### Coverage

- **29/35** CosMap records have a relevant Open Library work, edition, or anthology table-of-contents relationship in the sampled records.
- **8** records are matched only as components of *Arcanum Unbounded*; those matches support containment, not independent first-publication dates.
- **6/35** have no reliable match in this sample (including one title not located and five not located during this pass); this is not proof that Open Library has no record.
- The sample includes standalone work and edition matches for major novels, short fiction, and selected later releases. Exact edition dates are retained only where directly visible in the identified edition record.

### Data-quality warnings

- Open Library's work-level index lists **2001** as the first-published year for both *Mistborn: The Final Empire* and *The Alloy of Law*, conflicting with CosMap's catalog years and primary publisher evidence. These are treated as likely Open Library metadata anomalies, not corrections.
- The *Rhythm of War* work record displays an anomalous work-level year of **2011**, while an identified Macmillan Audio edition is dated **2020-11-17**, matching the catalog. This demonstrates why edition-level records must be preferred for edition comparisons.
- Open Library lists a **2023-01-10** Dragonsteel eBook edition for *Tress* and a **2023-07-11** Dragonsteel eBook/eAudiobook edition for *Yumi*. These are public-release edition dates and do not replace the catalog's month-precision backer-access representation.
- *White Sand*'s located Open Library record is Volume 1, not the CosMap combined Volumes 1–3/Omnibus record. *Shadows for Silence* appears in a composite listing. Neither is an exact identity match.
- *Edgedancer* is represented as a standalone work with a 2017 hardcover edition and is also listed in the *Arcanum Unbounded* contents; collection-first publication and standalone edition dates must remain distinct.

### Disposition

Open Library materially helps identify editions, ISBNs, work/edition relationships, anthology containment, and candidate discrepancies. It is **not suitable as an authority for publication dates**: work-level years can be wrong, edition dates can refer to later formats, and composite records can collapse distinct works. Use it as a secondary triage/corroboration source only; primary author/publisher sources continue to control verified dates.

No catalog values or primary evidence-matrix rows changed. One supplemental CSV was added. Only titles, identifiers, edition metadata, and table-of-contents containment were inspected; no plot-bearing material was reviewed or reproduced. No tests were run.


## Seventy-first pass — edition ISBN and format cross-check (2026-12-06)

Extended the Open Library supplemental matrix with ISBN-13 and edition-format fields for five newer records:

- **Tress of the Emerald Sea:** ISBN **9781938570346**, eBook edition dated **2023-01-10**.
- **Yumi and the Nightmare Painter:** ISBN **9781938570445**, eAudiobook edition dated **2023-07-11**.
- **Rhythm of War:** ISBN **9781250771544**, Macmillan Audio CD edition dated **2020-11-17**.
- **Wind and Truth:** ISBN **9781250368287**, Macmillan Audio eAudiobook edition dated **2024-12-06**.
- **The Lost Metal:** ISBN **9780765391193**, Tor hardcover edition; Open Library supplies year-level 2022 metadata for this record, while publisher evidence in the primary matrix supports the catalog's exact date.

### Disposition

- Open Library adds useful edition-level identifiers and format distinctions that are absent from CosMap's current record schema.
- CosMap currently stores no ISBN or edition identifier, and its broad `Book / Audiobook` format label does not identify which ISBN/edition is intended. Therefore, these matches cannot be treated as one-to-one catalog edition validation.
- For Tress and Yumi, the Open Library dates correspond to public digital editions, not the catalog's month-precision backer-access convention.
- No catalog values or primary evidence-matrix rows changed. The supplemental CSV gained two columns and five ISBN/format mappings. Only bibliographic metadata was used; no plot-bearing content was inspected or reproduced. No tests were run.


## Seventy-second pass — supplemental Open Library matrix integrity (2026-12-06)

Validated the expanded Open Library supplemental CSV after adding ISBN/format fields:

- **35/35** CosMap records have a match-status disposition.
- **28/35** rows have a direct Open Library work or edition URL; one additional row has a composite listing noted without assigning a false standalone Work ID; the remaining rows are explicitly marked not located/not assessed.
- **5** ISBN-13 values are populated, all unique; **0** duplicate ISBNs.
- The five format values are internally represented as one Audio CD, two eAudiobooks, one hardcover, and one eBook.
- No row is missing a match-status disposition.

### Disposition

The supplemental file is structurally complete for the current pilot and clearly distinguishes direct links, anthology-only relationships, ambiguous/composite matches, and records not located in this sample. Its five ISBNs are reference identifiers only; CosMap currently has no catalog ISBN field against which to validate them.

No catalog values or primary evidence-matrix rows changed. No tests were run; this was a read-only integrity check.


## Seventy-third pass — edition-level investigation of two Open Library year anomalies (2026-12-06)

Followed the two suspicious work-level years through their edition records:

- **Mistborn: The Final Empire:** Open Library's work-level index says 2001, but an identified Tor first-edition hardcover record (ISBN **9780765311788**, OL edition **OL8053528M**) is dated **2006-07-25**. This matches the publisher on-sale date already recorded in the primary matrix. The catalog's **2006-07-17** remains a separate unresolved date/event conflict; Open Library's work-year value is the anomaly, not evidence for 2001.
- **The Alloy of Law:** Open Library's work-level index also says 2001, but the identified Tor first edition (ISBN **9780765330420**, OL edition **OL25280450M**) is dated **2011**, consistent with the catalog year and primary publisher evidence. A separate Gollancz edition is dated 2011-11-01, demonstrating why the publisher/edition must be specified before comparing exact dates.

The supplemental CSV now records the edition-level identifiers, ISBNs, and edition dates, while preserving the anomalous work-level year as a data-quality warning.

### Disposition

- These two cases confirm that Open Library work-level `first published` metadata must not be used without inspecting the edition record.
- The Final Empire exact-day conflict remains unresolved; no catalog date correction is proposed.
- No catalog values or primary evidence-matrix rows changed. Only the supplemental Open Library CSV was updated. Bibliographic metadata only; no plot-bearing content inspected. No tests were run.


## Seventy-fourth pass — Rhythm of War work/edition date separation (2026-12-06)

Expanded the *Rhythm of War* Open Library mapping to include both relevant 2020 editions:

- **Tor hardcover:** edition **OL28217699M**, ISBN **9780765326386**, year **2020**.
- **Macmillan Audio CD:** edition **OL28321004M**, ISBN **9781250771544**, exact date **2020-11-17**.

Open Library's work-level display and a separate Gollancz record show **2011**, which is inconsistent with the 2020 Tor and Macmillan editions and should not be treated as the work's original publication year. The supplemental CSV now stores both 2020 editions and labels the 2011 data as anomalous.

### Disposition

- Edition-level records align with the catalog year and provide separate print/audio identifiers.
- The broad CosMap format field still does not tell us which edition/ISBN is intended.
- No catalog values or primary evidence-matrix rows changed. Only the supplemental CSV was updated. Bibliographic metadata only; no plot-bearing content inspected. No tests were run.


## Seventy-fifth pass — catalog edition-identifier schema gap (2026-12-06)

Inspected the structure of all 35 catalog records for ISBN, edition identifier, or Open Library identifier fields:

- **35/35** records lack an ISBN field.
- **35/35** records lack a publication-edition identifier field.
- **35/35** records lack an Open Library Work ID or Edition ID field.
- Current format labels remain broad: **33** `Book / Audiobook`, **1** `Book`, and **1** `Graphic Novel`.

### Disposition

The Open Library pilot found useful edition-level metadata, but the current catalog cannot persist which edition/ISBN underpins a publication date or duration. This is a schema/provenance gap rather than an instruction to add Open Library IDs directly to catalog records. Any model change belongs in the downstream data-model issues and requires maintainer approval; the audit should first recommend the minimal edition/provenance representation.

No catalog values or primary evidence-matrix rows changed. No tests were run; this was a read-only structural inspection.


## Seventy-sixth pass — downstream publication-model dependency review (2026-12-06)

Compared the Open Library edition findings with downstream issue #35, **Model publications and work containment for acquisition guidance**. That issue explicitly defers detailed edition/manifestation modeling unless a concrete requirement emerges.

The audit now has concrete examples of why an edition reference may be necessary:

- One work can have distinct public eBook, audiobook, hardcover, and later paperback records with different ISBNs and dates.
- Backer-access dates for *Tress* and *Yumi* are not the same event as their public digital edition dates.
- *Rhythm of War* has separate Tor hardcover and Macmillan Audio edition records; the current work-level catalog date cannot state which edition it describes.
- The catalog has no ISBN, edition ID, or source-edition field on any of its 35 records.

### Disposition

This evidence meets issue #35's stated trigger for revisiting the edition-model deferral. It does **not** automatically justify a full FRBR-style manifestation model. Recommend that issue #30's domain-model design explicitly evaluate the minimum edition/publication reference needed to bind ISBN, format, publisher, date event, and provenance to a specific source edition, while retaining work identity separately. Any scope change belongs in #30/#35 and requires maintainer approval.

No downstream issue was modified. No catalog values or primary evidence-matrix rows changed. No tests were run; this was a planning/dependency review.


## Seventy-seventh pass — anthology containment versus standalone identity (2026-12-06)

Revisited the *Arcanum Unbounded* table of contents and the related Open Library work/edition records for four catalog entries:

- **Mistborn: Secret History:** a standalone work record exists and the story is also listed in the anthology contents. The anthology record confirms containment, not the exact standalone first-publication date.
- **Edgedancer:** Open Library identifies a standalone work and Tor hardcover edition; the anthology contents also lists the work. These are separate collection and standalone-edition records.
- **Shadows for Silence in the Forests of Hell:** the anthology contents confirms collection containment. The separate Open Library author-index entry combines this title with another work, so it is not a clean standalone identity/date match.
- **White Sand:** Open Library identifies a Volume 1 record, and the anthology contents lists a White Sand entry. The contents listing does not establish that the anthology entry is the same version as CosMap's combined Volumes 1–3/Omnibus graphic-novel record.

The supplemental CSV now stores the anthology work/edition links alongside standalone records where appropriate and distinguishes confirmed containment from exact work identity.

### Disposition

- Open Library contents pages are useful for discovering collection relationships, but title-level table-of-contents matches must not be mistaken for edition equivalence or first-publication evidence.
- No catalog values or primary evidence-matrix rows changed. Only the supplemental CSV was updated. Bibliographic/contents metadata only; no plot-bearing content inspected. No tests were run.


## Seventy-eighth pass — Open Library supplemental CSV link integrity after containment updates (2026-12-06)

Revalidated the supplemental CSV after adding anthology links alongside standalone work/edition references:

- **35/35** rows remain present and have a match-status disposition.
- **62** Open Library work/edition URLs are recorded across the file.
- **0** malformed or non-Open-Library URLs were found.
- **8** ISBN-13 values are now recorded, all unique; **0** duplicates.
- **12** records now link to the *Arcanum Unbounded* work/edition for anthology containment, while their notes distinguish containment from standalone identity/date verification.

### Disposition

The supplemental cross-check remains structurally consistent after the containment expansion. Link presence and identifier uniqueness do not establish bibliographic correctness; the per-record match-status and notes remain essential.

No catalog values or primary evidence-matrix rows changed. No tests were run; this was a read-only integrity check.


## Seventy-ninth pass — Open Library matches for later and previously unmatched releases (2026-12-06)

Searched Open Library for five records that had not been matched in the initial sample:

- **Dawnshard:** located work **OL24139894W**, a 2020 Dragonsteel digital edition, and a 2021 Tor hardcover (ISBN **9781250850553**). Open Library does not supply an exact day for the 2020 digital edition, so the catalog's **2020-11-05** remains unverified.
- **The Sunlit Man:** located work **OL31181973W**, a 2023 Dragonsteel eBook (ISBN **9781938570391**) and eAudiobook dated **2023-10-10** (ISBN **9781938570452**); later Orion/Tor print editions are 2024. This supports a public digital release in October 2023 but does not convert the catalog's month precision into an exact day.
- **Isles of the Emberdark:** located work **OL43650021W**; Open Library lists a Dragonsteel English eBook in **2025-07** and hardcover in **September 2025**. This is consistent with the catalog's month-precision July 2025 value. Exact day and English edition IDs were not captured; a Spanish edition was excluded.
- **The Fires of December:** located two distinct Open Library Work IDs (**OL45586592W** and **OL45927513W**) and multiple 2026 hardcover edition records across publishers/territories. These may be duplicate work entities; the catalog's exact **2026-10-06** day is not verified by the year-only Open Library records.
- **Elsecaller & King Lopen the First of Alethkar:** no reliable matching Open Library record surfaced in this search.

The supplemental CSV now records these matches and explicitly preserves unresolved exact-day/identity questions.

### Disposition

Open Library can help locate edition variants for recent works, but its duplicate work records and year-only metadata reinforce the need for cautious identity resolution. Do not infer exact dates from year/month-only entries or merge duplicate Work IDs without evidence.

No catalog values or primary evidence-matrix rows changed. Only the supplemental CSV was updated. Bibliographic metadata only; no plot-bearing content inspected or reproduced. No tests were run.


## Eightieth pass — duplicate Open Library work-record review for The Fires of December (2026-12-06)

Compared the two Open Library Work IDs located for *The Fires of December*:

- **OL45586592W** and **OL45927513W** share the same title, author, and 2026 year.
- OL45586592W lists Dragonsteel, Tor, Gollancz, and Spanish editions, including edition IDs **OL62083048M** and **OL62486033M**.
- OL45927513W has a separate Dragonsteel edition, **OL62486035M**.
- No shared edition ID or authoritative record-level statement establishing that the two Work IDs are duplicates was found in the checked metadata.

The supplemental CSV now labels this a **possible duplicate-work candidate**, not a confirmed duplicate. Do not merge the IDs or choose a canonical record based only on matching title/author/year.

### Disposition

Open Library can surface duplicate candidates, but its work aggregation is not reliable enough to resolve identity automatically. CosMap's own stable work ID should remain independent of Open Library IDs unless a reviewed identity mapping is approved.

No catalog values or primary evidence-matrix rows changed. Only the supplemental CSV was updated. Bibliographic identifiers/edition metadata only; no plot-bearing content inspected. No tests were run.


## Eighty-first pass — month-precision Secret Project dates versus public edition records (2026-12-06)

Compared the four Secret Project records carrying `publicationDatePrecision: month` with the public digital/print edition metadata located in Open Library:

- **Tress of the Emerald Sea:** catalog `2023-01-01` (month precision); Dragonsteel eBook edition **2023-01-10**.
- **Yumi and the Nightmare Painter:** catalog `2023-07-01` (month precision); Dragonsteel eBook/eAudiobook edition **2023-07-11**.
- **The Sunlit Man:** catalog `2023-10-01` (month precision); Dragonsteel eAudiobook edition **2023-10-10**; later commercial print editions are 2024.
- **Isles of the Emberdark:** catalog `2025-07-01` (month precision); Open Library lists a Dragonsteel eBook in **2025-07** and hardcover in **2025-09**, without an exact eBook day in the checked record.

### Disposition

The Open Library records consistently distinguish public digital/print editions from the catalog's month-start values. For the first three works, public digital editions have later exact dates within the same month; for *Isles of the Emberdark*, only month-level digital metadata was located. This is consistent with, but does not prove, a separate backer-access event represented by the catalog month. Keep `publicationDatePrecision: month` and the event convention explicit; do not promote these values to exact public edition dates or silently replace them.

No catalog values or primary evidence-matrix rows changed. No tests were run; this was a read-only cross-source comparison.


## Eighty-second pass — publisher validation of Open Library ISBNs and edition dates (2026-12-06)

Cross-checked the five ISBN mappings against official Dragonsteel/Macmillan product records:

- **Tress of the Emerald Sea:** Dragonsteel confirms ISBN **9781938570346** and eBook format. Its product page does not display an on-sale date.
- **Yumi and the Nightmare Painter:** Dragonsteel confirms eBook ISBN **9781938570407**. Open Library separately identifies eAudiobook ISBN **9781938570445**. Both are dated **2023-07-11** in the edition records; the two ISBNs are distinct formats, not conflicting identifiers.
- **Rhythm of War:** Macmillan confirms hardcover ISBN **9780765326386** on sale **2020-11-17**; audio ISBN **9781250759788** also on sale **2020-11-17**; and a separate audio ISBN **9781250771544** on sale **2020-12-15**. Open Library maps OL28321004M to ISBN 9781250771544 but displays **2020-11-17**, conflicting with the publisher's **2020-12-15** date. The catalog's 2020-11-17 date matches the hardcover and the other audio ISBN, but no catalog edition ID identifies which is intended.
- **Wind and Truth:** Macmillan confirms ISBN **9781250368287** and on-sale date **2024-12-06**.
- **The Lost Metal:** Macmillan confirms ISBN **9780765391193** and on-sale date **2022-11-15**.

The supplemental CSV now distinguishes Open Library identifiers from primary publisher ISBN/date confirmations and records the Rhythm of War edition-date mismatch.

### Disposition

- Publisher validation supports the ISBN mappings for Tress, Yumi's eBook, Wind and Truth, and The Lost Metal.
- Rhythm of War demonstrates why an ISBN must be paired with its exact edition date: Open Library's audio record has a date inconsistent with the publisher, while another audio ISBN and the hardcover match the catalog date.
- No catalog values or primary evidence-matrix rows changed. Only the supplemental CSV was updated. No plot-bearing content was used; no tests were run.


## Eighty-third pass — core Cosmere novel ISBN and edition validation (2026-12-06)

Compared Open Library edition identifiers with official Macmillan publisher records for five core novels:

- **The Way of Kings:** ISBN **9780765326355**; Tor hardcover on sale **2010-08-31**. Open Library edition OL24383834M carries the same ISBN.
- **Words of Radiance:** ISBN **9780765326362**; Tor hardcover on sale **2014-03-04**. Open Library edition OL25438720M carries the same ISBN.
- **Oathbringer:** ISBN **9780765326379**; Tor hardcover on sale **2017-11-14**. Open Library edition OL26421466M carries the same ISBN.
- **Warbreaker:** ISBN **9780765320308**; Tor first edition on sale **2009-06-09**. Open Library edition OL23147839M carries the same ISBN.
- **Elantris:** Open Library first-edition hardcover OL24389008M carries ISBN **9780765350374** and copyright/edition year **2005**. Macmillan's page for that ISBN lists on-sale **2006-05-30** and states the novel debuted in 2005. This is consistent with the catalog's month-precision 2005 first-publication date; 2006 is the on-sale date of the identified edition, not a contradiction.

The supplemental CSV now includes the exact Open Library edition IDs, ISBNs, and official publisher URLs/date pairs for all five.

### Disposition

All five ISBNs match between Open Library and official publisher records. Four publisher on-sale dates align with the catalog's day-level values; Elantris demonstrates the distinction between first publication and a later on-sale date for a specific ISBN/edition.

No catalog values or primary evidence-matrix rows changed. Only the supplemental CSV was updated. Bibliographic metadata only; no plot-bearing content inspected. No tests were run.


## Eighty-fourth pass — Mistborn novel ISBN and edition validation (2026-12-06)

Compared Open Library edition records with official Macmillan publisher pages for five Mistborn novels:

- **The Final Empire:** ISBN **9780765311788**, Tor hardcover on sale **2006-07-25**; Open Library OL8053528M carries the same ISBN. The catalog's **2006-07-17** remains an unresolved date/event conflict.
- **The Well of Ascension:** ISBN **9780765316882**, Tor hardcover on sale **2007-08-21**; Open Library OL8053698M carries the same ISBN.
- **The Hero of Ages:** ISBN **9780765316899**, Tor first edition; Open Library OL18687838M carries the same ISBN and identifies the 2008 first edition. Publisher date **2008-10-14** matches the catalog.
- **The Alloy of Law:** ISBN **9780765330420**, Tor first edition on sale **2011-11-08**; Open Library OL25280450M carries the same ISBN. This confirms the edition year is 2011 despite the anomalous Open Library work-level 2001 value.
- **The Bands of Mourning:** ISBN **9780765378576**, Tor hardcover on sale **2016-01-26**; Open Library OL25926786M carries the same ISBN.

The supplemental CSV now records the exact edition IDs and official publisher ISBN/date pairs for all five.

### Disposition

All five ISBNs match between Open Library and official publisher records. Four publisher on-sale dates align with the catalog; The Final Empire's catalog date remains the only unresolved exact-day conflict in this group. The Open Library 2001 work-year anomaly for The Alloy of Law is clearly superseded by the 2011 edition record and publisher evidence.

No catalog values or primary evidence-matrix rows changed. Only the supplemental CSV was updated. Bibliographic metadata only; no plot-bearing content inspected. No tests were run.


## Eighty-fifth pass — short-fiction, anthology, and novella edition validation (2026-12-06)

Validated additional Open Library edition identifiers against official publisher records and refined anthology containment:

- **Shadows of Self:** Open Library edition OL25926785M carries ISBN **9780765378552**; Macmillan confirms the same Tor hardcover ISBN and on-sale date **2015-10-06**, matching the catalog.
- **Edgedancer:** Open Library edition OL27420261M carries ISBN **9781250166548**; Macmillan confirms the standalone hardcover on sale **2017-10-17**. The novella first appeared in *Arcanum Unbounded*, whose collection ISBN **9780765391162** went on sale **2016-11-22**. The catalog date is the collection event, not the later standalone hardcover date.
- **The Emperor's Soul:** Open Library edition OL27140688M carries Tachyon ISBN **9781616960926**. Tachyon confirms publication in 2012; the first-edition PDF states November 2012. Macmillan confirms later inclusion in *Arcanum Unbounded* on **2016-11-22**. The catalog's October 2012 date/event convention remains unresolved.
- **Dawnshard:** Open Library edition OL35036035M carries Tor ISBN **9781250850553**; Macmillan confirms hardcover on sale **2022-02-15**. This is a later print edition and does not establish the 2020 digital/backer date.
- **Arcanum Unbounded:** the official Macmillan collection page (ISBN **9780765391162**, on sale **2016-11-22**) explicitly lists its short fiction and system-essay contents. This confirms the previously missed **Selish System** containment entry and supports collection links for the relevant catalog records. It does not establish first publication for components published earlier elsewhere.

The supplemental CSV now adds official collection containment sources to 14 related records and corrects the Shadows of Self edition mapping.

### Disposition

- Collection contents, standalone work identity, and standalone edition identity are separate relationships. The official collection page is strong evidence for containment but must not be used as a component's first-publication date unless it actually was the first publication.
- Edgedancer and Dawnshard demonstrate that catalog publication dates may represent a collection/backer digital event rather than the current standalone print edition.
- No catalog values or primary evidence-matrix rows changed. Only the supplemental CSV was updated. Bibliographic/contents metadata only; no plot-bearing content inspected or reproduced. No tests were run.


## Eighty-sixth pass — supplemental cross-check URL and row integrity (2026-12-06)

Validated the expanded supplemental CSV after adding publisher and anthology sources:

- **35/35** catalog records remain present.
- **35/35** have a match-status disposition.
- **139** Open Library and primary-source URLs are recorded across the file.
- All URLs use the expected Open Library, Macmillan, Dragonsteel, or Tachyon domains. Removed one generic Dragonsteel home-page URL that did not add record-level evidence.
- **14** rows now carry an explicit Arcanum Unbounded work/edition relationship, including the previously missed Selish System contents entry.
- **19** records have at least one Open Library ISBN value recorded; primary publisher ISBNs are tracked separately from Open Library identifiers.

### Disposition

The supplemental file is structurally complete for the current cross-check sample. It distinguishes Open Library references from primary publisher evidence and anthology containment. This does not establish that every record has an exact matching edition or a fully verified publication date.

No catalog values or primary evidence-matrix rows changed. Only one generic URL was removed from the supplemental CSV. No tests were run.


## Eighty-seventh pass — targeted Open Library search for combined short-fiction record (2026-12-06)

Ran exact-title searches in Open Library for the combined CosMap record **Elsecaller & King Lopen the First of Alethkar**, as well as each component title separately. No reliable Open Library Work or Edition record surfaced.

The supplemental CSV now marks the record as **No Open Library record located after exact-title searches**, with no invented Work ID, Edition ID, ISBN, or URL.

### Disposition

- This is a no-match result for the checked search terms, not proof that no Open Library record exists.
- The combined CosMap record may need separate component-work identity treatment; this remains a catalog/model question and is not resolved by Open Library.
- No catalog values or primary evidence-matrix rows changed. Only the supplemental CSV note/status was updated. No plot-bearing content inspected. No tests were run.


## Eighty-eighth pass — Open Library and primary-source coverage reconciliation (2026-12-06)

Recounted source and identifier coverage across all 35 supplemental CSV rows:

- **34/35** records have an Open Library Work URL.
- **33/35** have at least one Open Library Edition URL.
- **19/35** have an Open Library ISBN value recorded.
- **31/35** have a primary-source ISBN value and **31/35** have a primary-source URL. Note: 14 of these rows carry the Arcanum Unbounded container ISBN/URL as containment evidence, not as the component's own edition ISBN.
- **14/35** have an explicit Arcanum Unbounded Work/Edition relationship.
- **1/35** has no Open Library Work or Edition URL after targeted searches (the combined Elsecaller/King Lopen record).

### Disposition

The Open Library pilot has substantial record coverage, but its evidence is not uniform: some rows have exact edition/ISBN matches, some have only work-level years, some are anthology-only relationships, and one remains unmatched. The primary-source coverage count also includes container-level evidence and must not be misread as 31 independently verified component editions.

No catalog values or primary evidence-matrix rows changed. No tests were run; this was a read-only coverage aggregation.


## Eighty-ninth pass — The Emperor's Soul early-availability versus official-release date (2026-12-06)

Revisited the catalog's **2012-10-10** date using the publisher page, an archived/mirrored author blog post, and edition metadata:

- Tachyon's official product page confirms ISBN **9781616960926** and publication year **2012**, but does not state a month or day.
- A mirrored author blog post dated **2012-10-18** says copies were already available at some retailers, while the official release date was still two weeks away.
- The first-edition PDF states **First Edition: November 2012**.
- Secondary retail/catalog sources list **2012-10-10** or **2012-10-11**.

These sources distinguish early retail availability from the official release/first-edition event. The catalog's October 10 date may reflect early availability, but the evidence does not establish that this is the event `publicationDate` is intended to represent.

The primary evidence matrix now marks the row **Needs review** with high confidence for the year only and unresolved exact-day/event semantics. The supplemental CSV records the additional source notes. No catalog value changed.

### Disposition

- Do not promote 2012-10-10 to a verified official release date without an agreed event convention and a primary source for that event.
- The November first-edition statement does not invalidate an earlier digital or retail availability date; it confirms that edition-level event distinctions matter.
- No plot-bearing content was inspected or reproduced. Two audit files were updated; no tests were run.


## Ninetieth pass — publication-date disposition recount after Emperor's Soul review (2026-12-06)

Recounted the 35 publication-date rows after changing *The Emperor's Soul* from Partially assessed to Needs review:

- **15 Supported**
- **10 Partially assessed**
- **8 Needs review**
- **1 Needs definition**
- **1 Conflict**

The total requiring additional substantive resolution remains **20/35** (partial, review, definition, or conflict). The disposition mix changed, but the unresolved total did not.

### Disposition

This is a read-only status aggregation. No catalog values or evidence-matrix rows changed during this pass; the preceding pass already updated the Emperor's Soul row. No tests were run.


## Ninety-first pass — source support for month-precision publication dates (2026-12-06)

Reviewed all five records with `publicationDatePrecision: month` against the available primary and edition-level evidence:

- **Tress of the Emerald Sea (2023-01):** author announcement confirms backers had digital files by 2023-01-09 and public eBook release on 2023-01-10; exact first backer-access day is not stated.
- **Yumi and the Nightmare Painter (2023-07):** author announcements place backer digital delivery around 2023-06-30/07-01 and public eBook release on 2023-07-11; exact event/timezone remains unresolved.
- **The Sunlit Man (2023-10):** Open Library identifies a Dragonsteel public eAudiobook dated 2023-10-10; the month aligns, but the checked sources do not establish a separate backer-access event.
- **Isles of the Emberdark (2025-07):** Open Library lists a Dragonsteel eBook in 2025-07 and hardcover in 2025-09; only month-level eBook metadata was located.
- **The Hope of Elantris (2006-01):** the author's official page confirms the story was **written** in January 2006 and later sold on Amazon, but gives no first-sale date. The catalog's month-start value is not supported as a publication month by the source checked.

### Disposition

Four month-precision values have evidence consistent with a release/backer/public-digital month, though exact event semantics remain unresolved for several. **The Hope of Elantris is the exception:** its January month is supported only as a creation month, not as a publication month. Its matrix row already remains Needs review; no catalog correction is made.

The month-precision field is therefore structurally useful, but its evidence must be tied to the same event the date is intended to represent. Do not infer publication month from creation month.

No catalog values or evidence-matrix rows changed. No tests were run; this was a read-only precision/source comparison.


## Ninety-second pass — publication-date convention and precision implementation review (2026-12-06)

Inspected the current renderer, tests, data guidelines, decision log, and architecture audit for a documented `publicationDate` event convention:

- `formatPublicationDate()` renders `YYYY-MM-01` as month/year only when `publicationDatePrecision === "month"`; otherwise it renders a day-level date.
- Tests require every stored date to match an ISO `YYYY-MM-DD` shape and cover month-only versus day-level display formatting.
- The architecture audit records five explicit month-precision markers and 30 records without one; it notes no schema validator and no test requiring precision to be explicit for every record.
- The data guidelines specify source hierarchy and preserving uncertainty, but do not define whether `publicationDate` means first publication, first public availability, publisher on-sale, backer access, or a named edition's release.
- The decision log contains no durable decision defining that event.

### Disposition

The implementation supports month-only display, but the data contract does not define what event the date represents or how missing precision should be interpreted. This is the root cause of several otherwise confusing cross-source comparisons. Recommend the downstream model decision explicitly define a controlled `publicationEvent` (or equivalent) and require a source edition/event reference before corrections are applied. No catalog change is appropriate until that convention is approved.

No catalog values or primary evidence-matrix rows changed. No tests were run; this was a read-only documentation/implementation review.


## Ninety-third pass — downstream issue contract alignment (2026-12-06)

Reviewed issues #30–#36 against the publication-date and edition findings:

- **#30** requires explicit semantics for date precision, publication order, and work/publication identity, but does not explicitly define the publication event represented by a date (first publication, backer access, public digital release, publisher on-sale, or a particular edition).
- **#31** will validate date precision and provenance after #30 is approved, but its current checklist does not explicitly include a controlled publication-event type or a source-edition reference.
- **#35** explicitly defers detailed edition/manifestation modeling unless a concrete requirement emerges. The audit now documents concrete cases where distinct editions have different ISBNs/formats/dates and the current work-level record cannot identify the edition behind a date.
- **#36** appropriately limits corrections to those explicitly approved after the target model and validator are defined.

### Disposition

Recommend that the maintainer amend or clarify #30 before implementation to decide whether the minimal target model needs (a) a controlled publication-event value and (b) an optional source-edition reference for date provenance. #31 should then validate those approved semantics. #35 should implement only the minimum publication/edition distinction approved in #30, not a full bibliographic manifestation model by default. #36 remains the correction application issue.

No downstream issue was modified and no design decision was made on the maintainer's behalf. No catalog values or primary evidence-matrix rows changed. No tests were run; this was a planning dependency review.


## Ninety-third pass — Open Library anthology identifier deduplication and identity semantics (2026-12-06)

Reconciled repeated Open Library URLs in the 35-row supplemental cross-check, using record IDs and bibliographic relationship notes only:

- The Arcanum Unbounded collection Work **OL17770504W** and Edition **OL26367469M** are referenced across 14 component-record rows as collection-containment evidence. Their reuse is expected for a shared container and does not establish 14 separate standalone works or editions.
- Three rows also contain distinct standalone Work/Edition identifiers alongside the collection identifiers; these must remain separately classified as standalone identity plus anthology containment.
- Exact duplicate URL tokens were repeated within several individual cells. Removed **22** repeated tokens across **22** cells, preserving one occurrence per URL per cell and retaining cross-record collection references.
- The file continues to distinguish anthology table-of-contents matches from independent publication/edition evidence. No Open Library container identifier was promoted to standalone proof.

### Disposition

The repeated cross-record collection identifiers are not errors when explicitly treated as containment; the duplicated tokens within individual cells were redundant and have been removed. Future schema work should represent collection containment separately from a component's own work and edition identifiers, rather than overloading the same URL columns. This is an audit-file normalization only.

No catalog values or primary evidence-matrix rows changed. The supplemental CSV was normalized. No plot-bearing content was inspected. No tests were run.


## Ninety-fourth pass — Amazon ASIN and secondary bibliographic lead for The Hope of Elantris (2026-12-06)

Targeted searches for the story's original Amazon release and ASIN **B000OV16X0** did not surface a reliable exact first-sale date:

- The author's official page confirms the story was written in January 2006 and originally offered for sale on Amazon, but does not state when the Amazon listing first went live.
- Books On Track identifies ASIN **B000OV16X0** and lists publication year **2006**, but provides no month/day.
- Coppermind lists January 2006, but its cited author source refers to the story's creation month, not the Amazon publication date.

The evidence matrix now includes these secondary leads and explicitly retains **Needs review** for the publication month/day. The catalog's `2006-01-01` value remains unchanged and is not treated as verified publication timing.

### Disposition

The ASIN is a useful identifier for future retailer/archive research, but the available records do not establish its original release date. Do not infer publication month from the author's creation month or from a year-only bibliographic record.

No catalog values changed; one evidence-matrix row was updated. No plot-bearing content was inspected or reproduced. No tests were run.


## Ninety-fourth pass — supplemental cross-check integrity after normalization (2026-12-06)

Revalidated the supplemental Open Library CSV after the preceding deduplication:

- All **35** data rows have the expected **15** columns and unique CosMap record IDs.
- The three URL-bearing columns contain **117** URL references across **98** populated cells. All pass a conservative HTTPS URL-shape check; this does not establish live reachability or source authority.
- No exact URL token is repeated within an individual cell after normalization.
- Checked all **58** ISBN-13 values across the Open Library and primary-source ISBN columns. All **26** unique values pass the ISBN-13 check-digit algorithm.
- Repeated ISBNs are explainable by same-record Open Library/primary-source agreement or the shared Arcanum Unbounded collection ISBN used as containment evidence across component rows. These repetitions are not independent component-edition matches.

### Disposition

The supplemental file is structurally consistent after normalization. ISBN check-digit validity and URL syntax are integrity checks only; neither verifies that an identifier belongs to the intended work/edition or that a source supports the catalog's date event. Existing record-level identity and publication-event qualifications remain in force.

No catalog values or primary evidence-matrix rows changed. No plot-bearing content was inspected. No tests were run.


## Ninety-fifth pass — ISBN cross-row attribution and correction (2026-12-06)

Compared the 19 Open Library ISBN-bearing rows against the publisher ISBN values recorded in the supplemental CSV. This surfaced one cross-row attribution error:

- **9781938570391** had been incorrectly assigned to *The Fires of December*. Open Library identifies it as the Dragonsteel eBook edition of **The Sunlit Man** (OL46114369M).
- The correct *Fires of December* edition ISBNs in the sampled Open Library records are **9781938570728** (Dragonsteel hardcover, OL62083048M), **9781938570704** (Dragonsteel hardcover, OL62486035M), and **9781399640893** (Gollancz hardcover, OL62486033M).

The supplemental CSV was corrected. The Fires of December row has no primary publisher ISBN confirmation yet; its ISBNs remain Open Library-only. The Yumi row's unmatched Open Library ISBN **9781938570445** is the separate eAudiobook format, while the primary Dragonsteel page confirms eBook ISBN **9781938570407**; this is an expected format distinction, not a conflict.

### Disposition

This pass demonstrates the value of cross-row ISBN comparison: an identifier belonging to a different work was caught and corrected before it could be treated as evidence. Continue to keep publisher-confirmed and Open Library-only ISBNs in separate fields.

No catalog values or primary evidence-matrix rows changed. Only the supplemental CSV was corrected. No tests were run.


## Ninety-fifth pass — publication-date evidence-matrix precision correction (2026-12-06)

Joined all 35 publication-date matrix rows to the 35-record Open Library/primary-source cross-check and reviewed whether each disposition accurately described the edition evidence. One overstatement was identified:

- The **Rhythm of War** catalog date matches the Macmillan Audio CD edition (ISBN **9781250771544**, dated **2020-11-17**), while the Tor hardcover edition (ISBN **9780765326386**) has a different publisher-listed on-sale date.
- The current catalog format groups book and audiobook together and does not identify which edition/release event its publication date represents. The previous matrix status, “publisher edition date matches catalog,” was therefore too broad for the record-level claim.

Updated that single publicationDate matrix row to **Partially assessed**, explicitly limiting the supported claim to the identified audiobook edition and recording the hardcover distinction. The catalog value remains unchanged. The other 34 joined rows did not reveal a comparable mismatch between their current matrix disposition and supplemental evidence notes during this pass.

### Disposition

A date matching one edition is not sufficient to verify an unqualified work-level publication date when the catalog record groups multiple formats. The matrix now reflects that distinction and preserves the need for a project-wide publication-event/edition convention.

No catalog values changed. One primary evidence-matrix row and the audit report were updated. No plot-bearing content was inspected. No tests were run.


## Ninety-sixth pass — Open Library ISBN uniqueness, checksum, and publisher cross-reference (2026-12-06)

Validated all ISBN-13 values in the supplemental Open Library column after correcting the Fires of December cross-row attribution:

- **23** Open Library ISBN-13 values are recorded across **19** CosMap rows.
- **23/23** pass the ISBN-13 check-digit checksum.
- **23/23** are unique across the supplemental Open Library column; no ISBN is assigned to multiple CosMap records.
- **19/23** have an exact matching value in the row's primary-source ISBN field.
- **4** are not yet publisher-confirmed: Yumi's eAudiobook ISBN **9781938570445** (the eBook ISBN is publisher-confirmed separately), and three *Fires of December* hardcover ISBNs (**9781938570728**, **9781938570704**, **9781399640893**) that currently have Open Library evidence only.

### Disposition

ISBN syntax and uniqueness are sound in the current sample. The four unmatched values remain clearly labeled as secondary-only; no inference of publisher confirmation is made. Repeated Arcanum Unbounded container ISBNs in the separate primary-source column are expected containment references and are not counted as component ISBN duplicates.

No catalog values or primary evidence-matrix rows changed. No tests were run; this was a read-only identifier validation.


## Ninety-seventh pass — publication-date precision marker consistency (2026-12-06)

Rechecked the 35 catalog records using only record IDs, publication-date values, and precision markers:

- All **35/35** dates retain valid ISO calendar-date shape.
- All **5/5** records explicitly marked with month precision store day **01**, as required by the current renderer's month/year display convention.
- The other **30/30** records have no precision marker and none stores day **01**. There is no structural signal in this field that a missing precision marker is concealing a month-only value.
- No unsupported precision enum values were found; the only populated value remains month.

### Disposition

The current date/precision encoding is internally consistent. The remaining issue is semantic rather than structural: the project still needs to define which publication event and edition each date represents, and the schema does not require a precision marker to be explicitly present on every record.

No catalog values or evidence-matrix rows changed. No plot-bearing content was inspected. No tests were run.


## Ninety-seventh pass — publisher verification of remaining Open Library ISBNs (2026-12-06)

Checked official publisher sources for the four ISBNs that lacked a primary-source match:

- **Yumi and the Nightmare Painter eAudiobook — 9781938570445:** Dragonsteel's official premium hardcover/audiobook bundle page explicitly lists this ISBN for the audiobook (and separately lists the hardcover and eBook ISBNs). This closes the Yumi ISBN gap.
- **The Fires of December — 9781399640893:** Orion's official publisher page confirms the Gollancz hardcover ISBN and on-sale date **2026-12-08**. Dragonsteel's official support page confirms the title is offered as eBook, audiobook, and physical book, but the checked Dragonsteel product/support pages do not expose ISBNs **9781938570728** or **9781938570704**. Those two remain Open Library-only.

The supplemental CSV now records the official Dragonsteel/Orion confirmations and keeps the two unconfirmed Dragonsteel hardcover ISBNs separate.

### Disposition

- **21/23** Open Library ISBN values now have an exact publisher-source match.
- **2/23** remain Open Library-only: the two Dragonsteel hardcover ISBNs for *The Fires of December*.
- The Orion/Gollancz December 8 print date is a later edition event and does not replace the catalog's October 6 digital release date.

No catalog values or primary evidence-matrix rows changed. Only the supplemental CSV was updated. Bibliographic metadata only; no plot-bearing content inspected. No tests were run.


## Ninety-eighth pass — The Final Empire exact-day source conflict recheck (2026-12-06)

Rechecked the conflicting exact-day date using bibliographic metadata only:

- The identified Tor hardcover ISBN **9780765311788** is listed with **2006-07-25** by Macmillan, Google Books, and the corresponding Open Library edition.
- Goodreads' edition page lists **2006-07-17** for the same title/ISBN; other secondary bibliographic listings also repeat that date.
- The two dates therefore appear in multiple catalogs, but the checked primary publisher evidence supports July 25 for the identified hardcover edition. No checked primary source establishes what separate event July 17 might represent.

Added the Google Books and Goodreads bibliographic records to the matrix source cell and clarified that the conflict is between reported dates/event semantics, not a confirmed correction.

### Disposition

Keep the catalog date flagged as a conflict. Do not replace it with July 25 or treat July 17 as an independently verified first-publication event until the project defines publicationDate and a primary source supports the chosen event.

No catalog values changed. One primary evidence-matrix row and the audit report were updated. No plot-bearing content was inspected. No tests were run.


## Ninety-ninth pass — evidence-matrix coverage integrity after targeted corrections (2026-12-06)

Reconciled the current evidence matrix against the catalog's record IDs and field names after the recent publication-date updates:

- The catalog still contains **35 records** and **670 populated record/field pairs**.
- The matrix contains **670 rows**, all unique, with **zero missing** and **zero extraneous** record/field pairs.
- Every row has a status, confidence, verification date, and non-empty spoiler-safe note.
- **301 source URL occurrences** are recorded across the matrix. **286 source/basis cells remain blank**; these are explicit evidence gaps, not verified claims. Some populated cells refer to aggregate or structural evidence rather than a direct record-specific source.

### Disposition

The evidence matrix remains a complete inventory of current catalog fields, but it is not a complete verification set. The 286 blank source/basis cells and aggregate-only references remain a major reason the audit is not ready to close. Further work should prioritize direct, record-specific evidence for factual fields and spoiler-aware claim-level review for sensitive fields.

No catalog values changed. The matrix's row coverage and the recent targeted corrections were verified. No plot-bearing content was inspected. No tests were run.


## Ninety-eighth pass — The Fires of December digital versus print release (2026-12-06)

Added Dragonsteel's official release announcement to the existing Macmillan evidence for *The Fires of December*:

- Dragonsteel states the **eBook and audiobook release on 2026-10-06**, with physical release in December.
- Macmillan's audiobook edition page lists on-sale **2026-10-06**; its print edition page lists **2026-12-08**.
- Orion confirms the Gollancz hardcover ISBN **9781399640893** and on-sale **2026-12-08**.

The catalog's **2026-10-06** value is therefore directly supported for the first digital release event. The primary matrix retains **Needs definition** because the project still has not approved whether `publicationDate` means first digital release, earliest access, or a particular edition's on-sale date. The row now makes the supported event explicit rather than leaving the date unexplained.

### Disposition

- No catalog correction is needed for 2026-10-06 if the intended event is the public digital release.
- The later print date is edition-specific and should not overwrite the digital release date.
- No catalog values changed. The primary matrix and supplemental CSV were updated with the Dragonsteel announcement. No plot-bearing content inspected; no tests run.


## One-hundredth pass — consolidated audit disposition and correction triage (2026-12-06)

Consolidated the current evidence without reopening plot-bearing material. This register separates inventory completeness from substantive verification and does not authorize catalog edits.

### Workstream disposition

| Area | Current evidence | Disposition / remaining work |
|---|---|---|
| Catalog structure | 35 records, 20 fields, 670 populated record/field pairs; IDs and field shapes are structurally consistent | **Complete structurally.** This does not establish content accuracy. |
| Publication dates | 35 date rows: 14 supported for a specific identified event/edition, 12 partially assessed, 7 need review, 1 needs definition, 1 conflict | **Partial.** The field has no shared publication-event convention. Edition-specific matches must not be promoted to unqualified work-level facts. |
| Work, edition, and collection identity | Open Library cross-check covers 35 records; 34 have a Work URL, 33 an Edition URL, 19 have Open Library ISBN data; collection containment is separately noted for 14 rows; two additional Dragonsteel hardcover ISBNs remain secondary-only leads | **Partial.** Separate standalone identity, anthology containment, format, and edition relationships. The combined Story Deck entry and grouped graphic-novel record need maintainer decisions; possible duplicate Open Library Works remain unmerged. |
| ISBN and source cross-check | Current cross-check contains 28 unique Open Library ISBNs and 33 unique primary-source ISBNs: 22 exact overlaps, 6 Open Library-only, and 11 primary-source-only. Three secondary ISBN candidates are tracked separately; two are absent from both primary and Open Library sets, while one also appears in Open Library. All 41 unique ISBN-13 candidates pass check-digit validation. These are identifier-level comparisons, not proof of work/edition identity | **Partial.** Retain the two unconfirmed identifiers as secondary-only; do not infer publisher confirmation. |
| Chronology | Author source provides a partial relative order; two current catalog placements conflict with its confirmed anchors; omitted works remain unplaced | **Partial.** Define whether the product needs a partial-order model or editorial display order before changing numeric ranks. |
| Prerequisites | All 52 edges structurally valid; provisional semantic split is 9 required, 28 recommended context, and 15 related-work links | **Review classification complete; model decision pending.** The current field conflates different reader-facing relationship types. |
| World and era | Secondary cross-check broadly supports 34/35 world assignments; one remains unresolved. There are 11 era labels with no defined taxonomy/boundaries | **Partial.** World support is secondary and not full official verification; era values need an agreed definition. |
| Duration and format | All 35 numeric/display duration pairs reconcile within 0.005 hours; 17 differ by approximately 0.00333 hours due to two-decimal rounding, but White Sand's catalog 14h audio value conflicts with GraphicAudio's official approximate 15h series-set runtime; edition/runtime basis is not recorded consistently | **Partial.** Define duration type and edition/source policy; grouped and non-audio records need special review. |
| Character, crossover, hints, and vibe metadata | Inventory covers 154 character-name entries, 35 crossover claims, 35 hints, and 35 vibe descriptions. The UI exposes vibe and hints before reading, prerequisite titles while locked, and character/crossover details once prerequisites are complete but before the target is completed | **Maintainer review required.** Claim-level source/confidence checks remain incomplete, and the visibility policy has a confirmed pre-read exposure risk. This report intentionally omits the underlying sensitive details. |
| Evidence matrix | 670/670 record/field pairs; all rows have status, confidence, verification date, and safe note; 67 source/basis cells are blank | **Complete as an inventory; incomplete as evidence.** Add attributable, record-specific sources where possible. |
| Spoiler safety | Structural work and bibliographic checks were kept separate from plot-bearing descriptions; a static UI review confirmed pre-read exposure paths for some sensitive metadata, which are documented without reproducing the content | **Final review outstanding.** Re-scan the complete report, matrix, supplemental CSV, issue history, and commit metadata before closure. |

### Correction and decision triage

**Ready for direct catalog correction:** None. The current audit has not established a safe, unambiguous correction set that can be applied without first defining publication events, work/edition identity, or editorial relationship semantics. No catalog values have been changed.

**Candidate corrections requiring source/maintainer decision:**

1. Resolve exact-day publication-date conflicts and unsupported dates only after defining the event represented by publicationDate. The Final Empire, Dawnshard, The Hope of Elantris, The Emperor's Soul, and Allomancer Jak retain explicit uncertainty; Rhythm of War is edition-dependent; The Fires of December has separate backer-access and public-release events.
2. Separate combined or grouped records where the source model shows distinct works, formats, or volumes. Do not infer a merge or split from Open Library alone.
3. Reconcile the two chronology conflicts against the author's partial order, while leaving unplaced works unranked until evidence exists.
4. Replace the single prerequisite array with approved relationship semantics before migrating the 52 existing links.
5. Define era vocabulary/boundaries, duration type/source, and the editorial rationale for the curated starting path.

**Downstream ownership:** Issues **#30–#35** own the target data model, schema, relationship semantics, visibility, and publication/work representation. Issue **#36** owns applying approved corrections and provenance. Issue #25 should hand off evidence and decisions; it should not pre-empt those implementation issues.

### Acceptance-criteria status refresh

| Criterion | Current status |
|---|---|
| Every applicable record/field has a status or reason it could not be assessed | **Complete for inventory coverage only** |
| Publication facts checked against closest official source wherever possible | **Partial** — event/edition mapping and direct source coverage remain incomplete |
| Lore-dependent claims checked under approved hierarchy without reproducing spoilers | **Partial / maintainer review required** |
| Canonical facts, editorial recommendations, interpretations, and uncertainty distinguished | **Partial** — several fields still need controlled status vocabulary and record-level disposition |
| Each finding has URL(s), date, confidence/status, and spoiler-safe note | **Partial** — 67 source/basis cells remain blank; many populated entries are implementation references rather than direct factual sources |
| Proposed corrections separated from verified values and not silently applied | **Partial** — no catalog edits were made; candidate triage is now consolidated, but final correction register needs maintainer decisions |
| Unresolved or spoiler-sensitive items flagged for maintainer review | **Partial** — aggregate flags exist; claim-level review remains outstanding |
| Report contains no plot explanations or protected revelations | **Provisional** — no such content is intentionally included; final whole-artifact safety review remains outstanding |

### Disposition

Issue #25 remains open. The audit is ready to hand off several well-supported model findings to the downstream design issues, but it is not ready for closure or catalog correction. The largest remaining substantive work is claim-level spoiler-aware review, per-record source attribution for factual fields, maintainer decisions on the data contract, and final safety review.


## One-hundred-first pass — Fires of December ISBN-to-format attribution correction (2026-12-06)

Rechecked the two previously unconfirmed Dragonsteel ISBNs against edition-specific metadata:

- **9781938570728** is listed by publisher-supplied OverDrive metadata as the Dragonsteel **eBook** ISBN with a 2026-10-06 release date. The corresponding Open Library edition **OL62083048M** currently labels the same ISBN as hardcover. This is a format conflict in Open Library metadata, not evidence that the ISBN is a hardcover.
- **9781938570704** is associated with the Dragonsteel variant-cover/printed-edges edition in Google Books and is labeled hardcover by Open Library edition **OL62486035M**. This is corroborating bibliographic metadata, not a direct Dragonsteel product-page ISBN confirmation.
- **9781399640893** remains the Gollancz hardcover ISBN confirmed by Orion and is associated with Open Library edition **OL62486033M**.

Corrected the supplemental CSV's edition-format description and clarified the source tiers. The earlier report statement that both Dragonsteel ISBNs were hardcover is superseded: only 9781938570704 is supported as the Dragonsteel hardcover in the checked evidence; 9781938570728 is an eBook according to publisher-supplied OverDrive metadata, despite Open Library's conflicting format label.

### Disposition

The ISBN attribution remains: 21/23 Open Library ISBNs have direct publisher-source matches; one has publisher-supplied intermediary metadata identifying it as an eBook; one Dragonsteel hardcover ISBN remains without a direct publisher ISBN source. Do not treat the Open Library format label for 9781938570728 as authoritative without a direct edition source.

No catalog values or primary evidence-matrix rows changed. The supplemental CSV was corrected. Bibliographic metadata only; no plot-bearing content was inspected. No tests were run.


## Ninety-ninth pass — Dragonsteel product-page ISBN visibility for The Fires of December (2026-12-06)

Inspected Dragonsteel's official *The Fires of December* eBook product page and searched the page text for an ISBN field. The page confirms the digital product but contains **no ISBN**. Targeted official-site searches for the two Dragonsteel hardcover ISBNs (**9781938570728** and **9781938570704**) also returned no publisher product record exposing those identifiers. Dragonsteel's support pages confirm eBook, audiobook, and physical formats, but do not identify those two hardcover ISBNs.

### Disposition

- The two Dragonsteel hardcover ISBNs remain **Open Library-only**; do not elevate them to publisher-confirmed status.
- This is a documented source-visibility limitation, not evidence that the ISBNs are invalid.
- The Orion/Gollancz ISBN **9781399640893** remains publisher-confirmed separately.

No catalog values or primary evidence-matrix rows changed. The supplemental CSV already records the limitation; no file change was needed in this pass. No tests were run.


## One-hundred-second pass — post-correction ISBN and edition-format integrity (2026-12-06)

Revalidated the 35-row supplemental CSV after the Fires of December format correction:

- All **35** rows retain the expected 15 columns and unique CosMap record IDs.
- All **60** ISBN values across the Open Library and primary-source columns pass ISBN-13 check-digit validation; there are **26** distinct ISBNs.
- The three Fires of December edition IDs remain distinct and their evidence is now explicitly differentiated: the Open Library format label for ISBN **9781938570728** conflicts with publisher-supplied OverDrive ebook metadata; ISBN **9781938570704** is the Dragonsteel hardcover candidate; ISBN **9781399640893** is the Orion-confirmed Gollancz hardcover.
- The CSV now records this format conflict rather than presenting all three records as hardcover editions.

### Disposition

The supplemental file remains structurally valid. ISBN checksum success does not establish format or edition identity; the format conflict remains unresolved pending a direct Dragonsteel ISBN/edition record. The consolidated cross-check count is now 21 direct publisher matches, one publisher-supplied intermediary match, and one ISBN without publisher-level confirmation.

No catalog values or primary evidence-matrix rows changed. The supplemental CSV and consolidated report wording were updated. No plot-bearing content was inspected. No tests were run.


## One-hundred-third pass — additional secondary ISBN lead for Fires of December (2026-12-06)

A targeted ISBN search surfaced a third Dragonsteel hardcover ISBN candidate, **9781938570629**, described by secondary catalog records as the campaign-exclusive printed-edges hardcover. The lead appears in a Goodreads librarian-maintained edition discussion, StoryGraph, and a retailer catalog.

No Open Library edition match or direct Dragonsteel product-page ISBN confirmation was located in the checked sources. The ISBN passes its check-digit validation, but that proves only identifier syntax. The supplemental CSV now has separate secondary-ISBN lead and secondary-source URL columns so this candidate is not misclassified as an Open Library ISBN or publisher-confirmed identifier.

### Disposition

Track 9781938570629 as a secondary-only edition lead. Do not count it among the 23 Open Library ISBN values, and do not promote it to publisher-confirmed evidence until a direct Dragonsteel catalog or physical copyright-page source is available. The two previously tracked Dragonsteel ISBNs retain their separate format/source qualifications.

No catalog values or primary evidence-matrix rows changed. The supplemental CSV was extended with two source-tier columns. No plot-bearing content was inspected. No tests were run.


## One-hundred-fourth pass — supplemental cross-check schema and secondary-source integrity (2026-12-06)

Validated the extended supplemental CSV after adding the separate secondary-ISBN fields:

- All **35** data rows have the expected **17** columns and unique CosMap record IDs.
- The four URL-bearing columns contain **124** HTTPS URL references; all pass URL-shape validation.
- No exact URL token is repeated within an individual cell.
- All **61** ISBN values across Open Library, primary-source, and secondary-lead fields pass ISBN-13 check-digit validation; there are **27** unique ISBNs.
- The secondary-only ISBN **9781938570629** is kept outside the Open Library and primary-source ISBN columns.

### Disposition

The expanded CSV preserves source-tier separation and is structurally consistent. URL syntax and ISBN checksums do not establish reachability, authority, or edition identity. The new ISBN remains a secondary lead only.

No catalog values or primary evidence-matrix rows changed. The supplemental CSV's structure and identifiers were validated. No plot-bearing content was inspected. No tests were run.


## One-hundred-fifth pass — Fires of December backer access versus public release (2026-12-06)

A primary campaign update from Dragonsteel resolves an important part of the release-event ambiguity:

- Dragonsteel's BackerKit **Update #11**, dated **2026-09-15**, states that campaign digital rewards were available and physical reward shipping had begun.
- Dragonsteel's public release announcement identifies **2026-10-06** as the public ebook/audiobook release.
- Therefore, the catalog's **2026-10-06** value is supported if publicationDate means public digital release. It is not the earliest access event: eligible campaign backers had digital access on **2026-09-15**.
- The same update says physical campaign rewards began shipping on September 15; it does not establish when each individual backer received a physical copy.

Added the official campaign update URL to the publication-date evidence matrix and supplemental cross-check. The record remains **Needs definition** because the project has not chosen between earliest backer access, public digital release, and edition-specific publisher on-sale events.

### Disposition

This is a clear example of why one undifferentiated publicationDate cannot represent all access/release events. Do not change the catalog's October 6 value if the chosen convention is public digital release; if the intended convention is earliest access, September 15 is now directly supported for campaign digital rewards. The maintainer/model decision is still required.

No catalog values changed. The primary evidence matrix and supplemental CSV were updated with an official Dragonsteel campaign source. No plot-bearing content was inspected. No tests were run.


## One-hundred-fifth pass — secondary corroboration and date conflict for Fires campaign hardcover ISBN (2026-12-06)

Rechecked secondary sources for the campaign-exclusive Dragonsteel hardcover candidate **9781938570629**:

- Goodreads' librarian-maintained edition entry and StoryGraph both identify it as a Dragonsteel hardcover dated **2026-09-15**.
- TextbookX identifies the same ISBN/publisher/format but lists **2026-11-01**.
- No direct Dragonsteel product page exposing this ISBN and no Open Library Edition record were found.

The supplemental CSV now records that three secondary catalogs corroborate the ISBN and hardcover format, while their dates conflict. This remains a **secondary-only lead** and is not counted among the 23 Open Library ISBNs or publisher-confirmed ISBNs.

### Disposition

- The ISBN/format is better corroborated, but the release date is unresolved and may reflect differing edition/access events; do not infer a canonical date.
- No catalog values or primary evidence-matrix rows changed. Only the supplemental CSV's secondary note was refined. No tests were run.


## One-hundred-sixth pass — additional standard Dragonsteel hardcover ISBN lead (2026-12-06)

A further exact-ISBN search located **9781938570636**, listed by StoryGraph as a standard Dragonsteel hardcover edition of The Fires of December. The same edition list distinguishes it from the two campaign-cover hardcovers already tracked and the digital ISBN 9781938570728.

No Open Library edition match or direct Dragonsteel product-page ISBN confirmation was located for 9781938570636. It is therefore recorded beside 9781938570629 as a secondary-catalog lead only, not as an Open Library match or publisher-confirmed ISBN. The supplemental CSV's secondary lead field now preserves both candidate hardcover ISBNs and the StoryGraph editions URL.

### Disposition

The Fires of December edition landscape in the checked sources includes a Dragonsteel eBook ISBN, two campaign hardcover ISBN leads, a standard Dragonsteel hardcover ISBN lead, and separate international/US publisher editions. The current Open Library sample does not cover every Dragonsteel hardcover variant. Keep all secondary-only ISBNs clearly separated until direct publisher or physical copyright-page evidence is available.

No catalog values or primary evidence-matrix rows changed. The supplemental CSV was updated. No plot-bearing content was inspected. No tests were run.


## One-hundred-seventh pass — secondary ISBN expansion integrity check (2026-12-06)

Revalidated the supplemental CSV after adding the standard Dragonsteel hardcover ISBN lead:

- All **35** rows retain **17** columns and unique record IDs.
- All **126** URL references pass the conservative HTTPS URL-shape check; no exact URL is repeated within an individual cell.
- All **62** ISBN values across Open Library, primary-source, and secondary-lead fields pass the ISBN-13 checksum; there are **28** unique values.
- The two newly tracked Dragonsteel hardcover leads remain in the secondary-only column and are not counted as Open Library or publisher-confirmed ISBNs.
- Secondary date metadata for ISBN **9781938570629** is inconsistent: some listings show 2026-09-15 while TextbookX lists 2026-11-01. No direct publisher ISBN page was located to resolve that date.

### Disposition

The expanded file is structurally valid. The newly surfaced edition ISBNs and date conflict remain secondary leads only; no edition date or publisher confirmation is inferred from catalog aggregation.

No catalog values or primary evidence-matrix rows changed. The supplemental CSV structure and identifiers were validated. No plot-bearing content was inspected. No tests were run.


## One-hundred-eighth pass — official campaign confirmation of hardcover variants (2026-12-06)

Added Dragonsteel's official BackerKit FAQ as primary evidence that the campaign offered **two premium-hardcover variants** with campaign-exclusive finishes. The FAQ also distinguishes campaign digital rewards from physical editions. It does **not** publish the ISBNs for either hardcover variant.

The supplemental CSV now links this official FAQ in the primary-source URL column while keeping the ISBN-to-variant mappings in the separate secondary-source lead column. This preserves the distinction between an official source confirming the existence and nature of two variants and secondary catalogs identifying specific ISBNs.

### Disposition

The two-variant product structure is officially supported; the individual ISBN mappings remain secondary-only pending a direct Dragonsteel catalog or physical copyright-page source. Do not treat the BackerKit FAQ as proof of either ISBN.

No catalog values or primary evidence-matrix rows changed. The supplemental CSV was updated. No plot-bearing content was inspected. No tests were run.


## One-hundred-ninth pass — audit branch scope reconciliation against main (2026-12-06)

Compared the audit branch with the current main branch:

- The audit branch is **182 commits ahead and 0 commits behind** main.
- Exactly **three files** differ from main, all under docs/audits: the interim audit report, the Open Library supplemental cross-check CSV, and the record/field evidence matrix.
- No catalog JSON, application source, test, configuration, or release file appears in the branch diff.

### Disposition

The branch remains documentation-only and has no catalog or runtime changes. This is consistent with Issue #25's validation-first scope. No merge or catalog update is proposed; maintainer approval and the downstream model/correction issues remain separate.

No files were changed during this pass. No plot-bearing content was inspected. No tests were run.


## One-hundred-sixth pass — expanded ISBN and source-tier reconciliation (2026-12-06)

Recounted the 17-column supplemental CSV after the latest secondary ISBN additions:

- **35/35** rows and **35/35** unique CosMap record IDs.
- **23** Open Library ISBN values (all unique).
- **37** primary-source ISBN values across rows, representing **24** unique ISBNs; repeated Arcanum Unbounded container ISBNs are intentional containment references.
- **2** secondary-only ISBN leads: **9781938570629** (campaign-exclusive printed-edges candidate) and **9781938570636** (standard Dragonsteel hardcover candidate).
- **62** ISBN values across all three tiers; all **62/62** pass the ISBN-13 check-digit test, representing **28** distinct ISBNs.
- **126** URL references across the four source URL columns.
- Of the 23 Open Library ISBNs, **21** match a primary-source ISBN field; one additional ISBN (**9781938570728**) is corroborated by publisher-supplied OverDrive metadata as an eBook; one (**9781938570704**) remains supported by Open Library and secondary catalog metadata but lacks a direct publisher ISBN page.

### Disposition

The expanded file remains structurally consistent and preserves source tiers. ISBN checksum validity is only a syntax check. The two secondary-only ISBN leads and the one remaining direct-publisher gap must not be counted as publisher-confirmed.

No catalog values or primary evidence-matrix rows changed. No tests were run; this was a read-only integrity and coverage aggregation.


## One-hundred-tenth pass — downstream issue dependency reference correction (2026-12-06)

Rechecked the downstream issue sequence referenced by the consolidated handoff:

- **#30** is the target catalog domain-model design issue.
- **#31** is the machine-checkable schema and validator issue.
- **#36** depends on the reviewed findings from #25 and the approved model/validator from #30 and #31.

Issue #36's Context paragraph incorrectly referred to #25 as the target data model and #30 as the validator, while its Dependencies and sequence section correctly named #30 and #31. Corrected that single cross-reference in #36 so its Context now points to the target model (#30) and validator (#31).

### Disposition

The downstream dependency chain is now consistent: #25 supplies reviewed evidence; #30 defines the target model; #31 validates it; #36 applies only maintainer-approved corrections and provenance. No catalog or runtime files changed.

No plot-bearing content was inspected. No tests were run; this was an issue-reference correction only.


## One-hundred-eleventh pass — downstream issue sequence consistency recheck (2026-12-06)

Rechecked the planned sequence across issues #30–#36 after correcting #36's cross-reference:

1. **#30** — target domain model (sequence 1).
2. **#31** — schema and validator (sequence 2; depends on #30).
3. **#32** — required-prerequisite readiness migration (sequence 3; depends on #30/#31).
4. **#33** — recommended-context and related-work relationships (sequence 4; depends on #30/#31 and can proceed independently of #32 once the shared contract is stable).
5. **#34** — metadata visibility policy (sequence 5; depends on #30/#31).
6. **#35** — publication and work-containment model (sequence 6; depends on #30/#31 and reviewed #25 evidence).
7. **#36** — provenance and approved corrections (sequence 7; depends on #25 review and #30/#31).

The stated dependencies and sequence numbers are internally consistent. No duplicate target-model/validator responsibility was found after the #36 correction.

### Disposition

The audit-to-implementation handoff is coherent: finish and review #25, approve the model in #30, validate it in #31, then execute the typed relationship, visibility, publication, and provenance issues in their documented order. The remaining three sequence slots are outside this source-audit scope.

No files or catalog values changed during this read-only sequence check. No plot-bearing content was inspected. No tests were run.


## One-hundred-seventh pass — additional Dragonsteel hardcover candidate and variant structure (2026-12-06)

Targeted searches for secondary-only ISBN **9781938570636** found a StoryGraph edition listing as a standard Dragonsteel hardcover dated **2026-09-15**. No Open Library Edition record or direct Dragonsteel product page exposing that ISBN was located.

Combined with the prior leads, the current secondary/edition picture for *The Fires of December* is:

- **9781938570728:** eBook, identified by publisher-supplied OverDrive metadata; Open Library's hardcover format label conflicts.
- **9781938570704:** variant-cover/printed-edges hardcover, supported by Open Library and Google Books; no direct Dragonsteel ISBN page.
- **9781938570629:** campaign-exclusive printed-edges hardcover candidate; Goodreads/StoryGraph list 2026-09-15, while TextbookX/Parutio list 2026-11-01.
- **9781938570636:** standard Dragonsteel hardcover candidate; StoryGraph lists 2026-09-15; no OL record or direct Dragonsteel ISBN page.
- **9781399640893:** Gollancz hardcover, directly confirmed by Orion.

Dragonsteel's official BackerKit FAQ confirms two premium hardcover variants with campaign-exclusive printed edges and a separate standard cover planned for post-campaign sale. It confirms the existence of multiple physical variants but does not publish their ISBNs.

The supplemental CSV now distinguishes the standard hardcover candidate from the campaign-exclusive printed-edges candidate and records the official format structure separately from secondary ISBN claims.

### Disposition

The two secondary-only ISBN leads (0629 and 0636) remain unverified at publisher level. The 0629 date conflict is unresolved. Do not infer a canonical date or map an ISBN to a specific Dragonsteel product variant without a direct publisher record or physical copyright-page evidence.

No catalog values or primary evidence-matrix rows changed. Only the supplemental CSV was refined. No plot-bearing content inspected. No tests were run.


## One-hundred-eighth pass — Dragonsteel hardcover variant date crosswalk (2026-12-06)

Compared secondary edition records for the three Dragonsteel hardcover ISBN candidates against the official BackerKit/Dragonsteel format description:

- **9781938570629:** campaign-exclusive printed-edges hardcover candidate. Goodreads and StoryGraph list **2026-09-15**; TextbookX and Parutio list **2026-11-01**. Date conflict remains unresolved.
- **9781938570704:** variant-cover/printed-edges hardcover. StoryGraph lists **2026-09-15**; Open Library and Google Books identify the hardcover format.
- **9781938570636:** standard Dragonsteel hardcover candidate. StoryGraph lists **2026-09-15**.

Dragonsteel's official FAQ confirms two campaign-exclusive premium hardcover variants with printed edges and a separate standard cover planned for post-campaign sale. It does not map ISBNs to those variants or provide an exact public on-sale date for each. The official digital release announcement (October 6) and later physical-release window (December) should not be conflated with secondary September/November dates for campaign variants.

The supplemental CSV now presents all three ISBN/variant candidates together and marks their mapping as secondary/aggregator-supported, not direct publisher confirmation.

### Disposition

No exact publication/on-sale date is verified for the three Dragonsteel hardcover variants. Retain the date conflict for 0629; do not promote the September 15 dates for 0704/0636 without primary evidence. No catalog values or primary evidence-matrix rows changed. Only the supplemental CSV was refined. No tests were run.


## One-hundred-twelfth pass — Dawnshard planned backer-delivery window corroboration (2026-12-06)

A direct Dragonsteel BackerKit campaign update narrows the unresolved **2020-11-05** catalog date:

- The official update, dated **2020-11-05**, says the eBook would be sent to eligible backers late that day or the following day. It documents a planned **November 5–6** delivery window, not confirmation of the exact date on which each backer received access.
- The official author blog lists **2020-11-10** as the public release date; publisher-supplied OverDrive metadata agrees.
- The later Tor print edition remains a separate 2022 event.

Updated the matrix and supplemental cross-check to record the planned backer window and public release date separately. The catalog's 2020-11-05 value is plausible as a backer-access date, but it is not yet verified as the exact first-access date.

### Disposition

Retain **Partially assessed**. The evidence now supports a planned backer delivery window and a confirmed public release date; it does not establish the actual backer delivery day. Do not replace the catalog value or label it exact without a delivery confirmation or an explicit date-event convention.

No catalog values changed. The primary evidence matrix and supplemental CSV were updated. No plot-bearing content was inspected or reproduced. No tests were run.


## One-hundred-thirteenth pass — Dawnshard actual backer distribution follow-up (2026-12-06)

A follow-up dated **2020-11-06** from 17th Shard reports that Dawnshard was then being sent to backers through BackerKit. This aligns with Dragonsteel's official November 5 update, which said delivery would begin late that day or the next day. The official author blog confirms the **2020-11-10** public release.

This narrows the evidence: backer distribution was underway by November 6, but the checked sources do not prove that the first backer received access on November 5. The catalog's November 5 date may represent the planned start of distribution rather than confirmed actual access.

Updated the matrix and supplemental CSV to distinguish the planned delivery start, reported distribution by November 6, and public release on November 10.

### Disposition

Retain **Partially assessed**. Do not silently change the catalog date; retain the possibility that it encodes the planned campaign release date, but mark exact first access as unresolved pending an authoritative delivery confirmation or event definition.

No catalog values changed. The primary evidence matrix and supplemental CSV were updated. No plot-bearing content was inspected or reproduced. No tests were run.


## One-hundred-ninth pass — CosMap format labels versus edition-level formats (2026-12-06)

Compared the `format` field on all 35 catalog records with the edition-specific formats recorded in the Open Library supplement:

- CosMap uses **33** `Book / Audiobook` labels, **1** `Book`, and **1** `Graphic Novel`.
- The supplemental cross-check now records edition-specific formats for **22/35** records, including hardcover, trade paperback, eBook, eAudiobook, and Audio CD.
- Several works have multiple distinct editions/formats (e.g. Rhythm of War, Tress, Yumi, The Sunlit Man, Dawnshard, and The Fires of December); the broad CosMap `Book / Audiobook` value does not identify which edition or ISBN supports the associated date.
- The sole `Graphic Novel` record, White Sand, has only a partial Open Library identity match for Volume 1 plus a separate anthology contents entry; neither establishes the combined Volumes 1–3/Omnibus edition.

### Disposition

The current `format` field is a coarse work/catalog label, not an edition-format record. It should not be treated as evidence that every listed work has both a print book and an audiobook edition. Recommend the downstream model separate work/content type from edition-level format and identifier, with only verified formats attached to specific editions.

The supplemental CSV gained edition-format notes for Dawnshard, The Sunlit Man, and Isles of the Emberdark. No catalog values or primary evidence-matrix rows changed. No tests were run.


## One-hundred-fourteenth pass — Allomancer Jak exact-day source-chain recheck (2026-12-06)

Rechecked the catalog's **2014-08-03** date and the alternate **2014-08-07** date using bibliographic/source-publication metadata only:

- The official author blog post dated **2014-10-20** confirms the story appeared in the Alloy of Law game supplement and says that supplement had been released a few weeks earlier, but it does not state an exact day.
- A contemporaneous 17th Shard news post dated **2014-08-07** says the supplement was out that day.
- Coppermind's publication-history citation points to a Brandon Sanderson tweet with the same **2014-08-07** date. The direct tweet URL was located but is inaccessible through the current browser, so it is not counted as independently inspected primary evidence.
- The catalog's **2014-08-03** date remains supported only by secondary bibliographic listings in the checked sources.

Updated the matrix and supplemental CSV with the source chain and access limitation. The status remains **Needs review**; neither exact day is promoted to primary-source verified.

### Disposition

Keep 2014-08-03 unresolved. The accessible evidence places the supplement's release in August 2014 and provides a contemporaneous August 7 report, but it does not establish whether August 3 reflects a pre-release date, an initial listing, or a separate availability event.

No catalog values changed. The primary evidence matrix and supplemental CSV were updated. No plot-bearing content was inspected. No tests were run.


## One-hundred-fifteenth pass — The Hope of Elantris composition-date versus publication-date distinction (2026-12-06)

Rechecked the catalog's **2006-01-01** date against the official author page and secondary edition records:

- The official author page states the story was **written in January 2006** and was originally offered for sale on Amazon, but it does not provide the first-sale date.
- StoryGraph displays **2006-01-01** for a user-added digital edition; Goodreads repeats the same date. Neither is an independent publisher confirmation, and both may have converted the known composition month into a day-precision placeholder.
- Books On Track lists **2006** only; other secondary catalogs list **2007**. The checked sources therefore disagree at the year level and do not establish an exact first-sale date.

Added the StoryGraph and Goodreads edition records to the matrix and supplemental cross-check with an explicit note that their January 1 value is user-added/secondary metadata, not primary proof.

### Disposition

Keep **Needs review**. The catalog's 2006-01-01 value is not supported as a verified publication date; January 2006 is confirmed as the composition month only. Do not silently change it to 2007 without a primary first-sale source.

No catalog values changed. The primary evidence matrix and supplemental CSV were updated. No plot-bearing content was inspected or reproduced. No tests were run.


## One-hundred-sixteenth pass — consolidated disposition register freshness update (2026-12-06)

Refreshed the consolidated handoff summary to incorporate the later edition and release-event findings:

- Added the two secondary-only Dragonsteel hardcover ISBN leads to the edition-identity summary without counting them as Open Library or publisher-confirmed ISBNs.
- Added The Fires of December to the publication-event decision list because its 2026-09-15 campaign backer access and 2026-10-06 public digital release are distinct, both source-supported events.
- Retained the existing 35-date status totals; these new findings refine the evidence but do not authorize a catalog change or alter the disposition categories.

### Disposition

The consolidated register now reflects the current source tiers and all known high-priority publication-event ambiguities. No catalog values changed.

No primary evidence rows changed during this pass. The audit report was updated. No plot-bearing content was inspected. No tests were run.


## One-hundred-tenth pass — White Sand Volume 1 versus omnibus identity and date (2026-12-06)

The catalog record is titled **White Sand (Vols. 1–3 / Omnibus)** but stores **2016-06-28**. Edition research identifies several distinct bibliographic objects:

- **Original Volume 1:** Open Library work OL17352916W / edition OL25930682M, ISBN **9781606908853**, 2016. Brandon's official June 28, 2016 blog says Volume 1 comes out that day; Dynamite's Volume 1 product page lists an on-sale date of **2016-06-22** for the ISBN (an event/date discrepancy).
- **2023 Omnibus hardcover:** Open Library work OL34932896W / edition OL47291859M, ISBN **9781524122577**, edition date **2023-07-04**.
- **2024 anniversary Omnibus hardcover:** Open Library work OL37967636W / edition OL51394760M, ISBN **9781524122713**.
- **2024 Omnibus trade paperback:** Dynamite's official page confirms ISBN **9781524122584** and on-sale **2024-05-29**.
- **Arcanum Unbounded:** contains a separate White Sand excerpt; that anthology entry is not equivalent to the complete graphic novel/omnibus.

The evidence matrix now marks the publication date **Needs review**: 2016-06-28 is supported as the author-announced Volume 1 release event, but not as the publication date for the combined Volumes 1–3/Omnibus identity. The publisher's Volume 1 on-sale date of June 22 is also recorded as a distinct event.

### Disposition

The catalog record likely combines a series/volume group and later omnibus editions under one date. The downstream model should separate the Volume 1 work/edition, subsequent volumes, complete omnibus, and anthology excerpt. No catalog change is made pending maintainer-approved identity modeling.

No catalog values changed. The primary evidence matrix and supplemental CSV were updated. Bibliographic metadata only; no plot-bearing content inspected. No tests were run.


## One-hundred-seventeenth pass — Fires of December prerequisite and crossover claim review (spoiler-safe) (2026-12-06)

Reviewed the record's prerequisite and crossover fields against author Q&A transcripts and publisher metadata, without reproducing plot details:

- The catalog currently lists **three prerequisite links**. In a 2026-07-16 author Q&A transcript, Sanderson describes the novel as a classic standalone and says prior reading is not really required; he notes only a minor connection that a reader may appreciate more after another work.
- A 2026-03-03 Q&A describes the novel's overall Cosmere connection level as low-to-medium and compares it broadly with other standalone works.
- These statements support **no hard prerequisite** and a broad standalone characterization. They do not validate the exact three catalog links as required reading, nor do they substantiate the exact free-text crossover wording.

Updated the matrix for the prerequisite and crossover fields to distinguish author-confirmed broad guidance from the unverified editorial claims. The existing links and text remain unchanged pending issue #32's typed relationship semantics and a claim-level review.

### Disposition

Treat the current three links as **not required**. If retained, each should be classified as optional context/recommendation only after its individual rationale is verified. The crossover description remains editorial interpretation, not a sourced canon fact. No spoiler-bearing details were added to the report.

No catalog values changed. Two primary evidence-matrix rows were updated. No tests were run.


## One-hundred-eighteenth pass — standalone Secret Project prerequisite classification (spoiler-safe) (2026-12-06)

Applied the official author reading guidance at record level to the four standalone Secret Project records that currently carry cross-work prerequisite arrays:

Four standalone Secret Project records carry cross-work links (counts 6, 4, 4, and 4). The author's official reading guide presents these works as independently readable and frames cross-work connections as enrichment rather than a requirement. Updated the four evidence-matrix rows to state that the current links are **not hard prerequisites**. This does not prove each link is a useful recommendation; individual rationale still needs review. The record identities and link targets are intentionally omitted from this spoiler-safe summary.

### Disposition

Keep all 18 current links unchanged pending issue #32's relationship-type migration. If retained, they should be optional context/recommendation links, not blockers or mandatory prerequisites. No spoiler-bearing content was inspected or reproduced during this pass.

No catalog values changed. Four primary evidence-matrix rows were updated. No tests were run.


## One-hundred-eleventh pass — White Sand Volume 2 and Volume 3 identity mapping (2026-12-06)

Extended the White Sand cross-check to the two missing graphic-novel volumes:

- **Volume 2:** Open Library work OL20578269W / edition OL27825388M, ISBN **9781524103422**, 2018. Grand Comics Database lists on-sale **2018-02-21**; StoryGraph lists a separate hardcover edition date of 2018-03-06, so exact date depends on source/event.
- **Volume 3:** Open Library work OL20482355W / edition OL27712579M, ISBN **9781524110062**, 2019. Grand Comics Database lists on-sale **2019-09-18**; other secondary bibliographic records give year-only or October 2019.
- The previous pass identified Volume 1 (2016), a 2023 Omnibus, and a 2024 anniversary Omnibus. The Arcanum Unbounded excerpt is a separate anthology inclusion.

The supplemental CSV now maps six distinct work/container relationships and five edition ISBNs for the combined catalog record. The primary evidence matrix retains **Needs review**: the catalog's **2016-06-28** date supports Volume 1 only, not the combined trilogy/Omnibus identity.

### Disposition

The combined record should be split or explicitly modeled as a collection/series relationship in the target data model. Volume-level release dates and omnibus edition dates must remain separate. No catalog values changed. The two audit files were updated; no plot-bearing content inspected. No tests were run.


## One-hundred-nineteenth pass — prerequisite edges that point to later-published works (2026-12-06)

Compared the current prerequisite arrays with publisher-listed publication dates and the author's standalone-reading guidance:

Four prerequisite edges point from earlier-published target records to a linked work with a publisher-listed release date of **2024-12-06**, later than each target. The author's official reading guidance describes the standalone works as independently readable and cross-work connections as optional enrichment, not a hard requirement.

Updated four matrix rows to flag these edges as later cross-references/context rather than chronological prerequisites. The existing arrays remain unchanged for issue #32 to migrate under approved relationship types. Record identities and link targets are intentionally omitted.

### Disposition

A relationship called a prerequisite must not point to a work published after the target work if the intended meaning is "read this first." Later-published references may still be useful as retrospective context, but they need a different relationship type and should not block access. The current field's semantics are therefore demonstrably ambiguous.

No catalog values changed. Four primary evidence-matrix rows were updated. No plot-bearing content was inspected. No tests were run.


## One-hundred-twentieth pass — sensitive later-publication prerequisite edge review (spoiler-safe) (2026-12-06)

A full comparison of all 52 prerequisite edges against current catalog dates found **five edges** where the linked prerequisite's publicationDate is later than the target work:

- Four edges involve the same later-published work; these were documented in the preceding pass. The record identities and linked work are intentionally omitted.
A fifth edge in one record's prerequisite array points to a linked work released no earlier than the target. The target publisher date is **2016-01-26**; an author-authored forum post dated **2016-01-27** refers to the linked work as released by then. The linked work's catalog date is **2016-01-30**, though that exact day is not independently verified.

The fifth edge is also a spoiler-sensitive reading-order relationship. It was reviewed internally, but no record identities, link targets, or plot rationale are included here. The matrix now flags it for maintainer review and records only the publication-order evidence.

### Disposition

A later-published work cannot be a prerequisite in the ordinary "read this first" sense. For the sensitive edge, do not promote the link to a required prerequisite or publish a reading-order explanation until the spoiler policy and intended relationship type are approved. The exact first-sale day for the linked work remains unverified, but the available evidence places its release no earlier than the target and likely afterward.

No catalog values changed. Two primary evidence-matrix rows were updated. No spoiler-bearing content was reproduced. No tests were run.


## One-hundred-twenty-first pass — prerequisite graph cycle detection (2026-12-06)

Ran a directed-graph cycle check over the 35 catalog records and 52 prerequisite edges:

- **0** missing targets.
- **0** self-references.
- **0** cyclic strongly connected components.
- The graph is structurally acyclic.

This does not resolve the five later-published edges identified in the previous pass. A directed acyclic graph can still encode semantically invalid "read this first" relationships, including later-published works or spoiler-sensitive ordering.

### Disposition

The prerequisite graph is structurally safe to topologically sort, but its semantic contract remains unresolved. The five later-published edges must be retyped or reviewed before the graph is used as a hard reading-order dependency.

No catalog values changed. No files were changed during the graph calculation; this report records the result. No plot-bearing content was inspected. No tests were run.


## One-hundred-twenty-second pass — White Sand GraphicAudio runtime and medium separation (2026-12-06)

The catalog stores **14h** numeric duration and displays `14h 0min Audio` on a record whose format is `Graphic Novel`. GraphicAudio's official records show:

- Series set approximate running time: **15 hours**.
- Volume One: **5 hours**, release **2019-08-13**, ISBN **9781648813405**.
- Volume Two: **5 hours**, release **2019-09-18**, ISBN **9781648813429**.
- Volume Three: **5 hours**, release **2019-10-22**, ISBN **9781648813443**.

The three official volume runtimes total approximately **15 hours**, not 14. The audio is a separate GraphicAudio dramatized adaptation of the graphic-novel series, not the print omnibus edition.

The evidence matrix now flags `hours`, `length`, and `format` for White Sand as Needs review. The supplemental CSV adds the official audio ISBNs, release dates, and runtime/format sources.

### Disposition

- The catalog's 14h value is unsupported by the checked official audio records; do not silently replace it with 15h because the source says approximate and the target record conflates media/identities.
- The graphic novel/omnibus and the three-volume audio adaptation should be represented separately in the target model, with runtime attached to the audio editions.
- No catalog values changed. Two audit files were updated; no plot-bearing content inspected. No tests were run.


## One-hundred-twenty-second pass — spoiler visibility and locked-state rendering audit (2026-12-06)

Reviewed the current UI rendering and search paths for the sensitive catalog fields, and inspected the values internally without reproducing them:

- **Vibe:** rendered on every card regardless of locked/unlocked/completed status. It is also included in the search index for locked books. Internal review found some entries contain plot, character, or crossover information.
- **Unlock hints:** intentionally rendered in the locked-state "Why wait?" area in both card and list views. Some entries disclose plot payoffs, character/faction connections, or future-story context.
- **Key characters and crossovers:** hidden while a book is locked, but become visible as soon as its prerequisites are complete—even before the reader marks the target book completed. Search uses the same gate. This is not a completion-based spoiler boundary.

Relevant code paths are src/ui/bookViews.js and src/lib/filters.js; the status transition is defined in src/lib/progress.js. HTML escaping protects markup, not spoiler content.

### Disposition

There is a confirmed pre-read spoiler exposure risk. Issue #34 should define visibility based on an explicit spoiler/read-state policy, not only prerequisite completion. Until that policy is implemented:
1. Hide or replace vibe text with a separately reviewed spoiler-safe synopsis for unread works; remove unsafe vibe text from locked-book search.
2. Review every unlock hint individually before showing it to locked readers; unsafe hints should be withheld or rewritten.
3. Keep key-character and crossover details hidden until the user has completed the target work, unless the user explicitly opts into spoilers.
4. Store spoiler grades/visibility metadata separately from prerequisite relationships.

No catalog values changed. The evidence matrix was updated. The detailed sensitive values remain unpublished. No tests were run; this was a static rendering/data review.


## One-hundred-twenty-third pass — spoiler-policy test coverage and downstream handoff (2026-12-06)

Reviewed the existing spoiler-protection tests against the actual UI paths:

- Tests cover locked/unlocked search behavior and progress overrides, and tests/progress.test.js also exercises the card/table rendering functions.
- The current locked-search test explicitly expects vibe text to remain searchable while locked. Internal review found some current vibe entries contain plot, character, or crossover information, so this behavior is unsafe without per-record content grading or a separate spoiler-safe synopsis field.
- Tests cover locked-state hint rendering using synthetic safe strings, but do not verify that each catalog hint is spoiler-safe or that a per-field safety grade gates display.
- Tests do assert that key-character/crossover details appear for the unlocked status, which is the ready-but-unread state. The unresolved question is whether that visibility is acceptable before the target work is completed, and how explicit spoiler opt-in should override it.

Added these findings to issue #34 without including any sensitive catalog values. The handoff requests synthetic sentinel tests for locked, ready-but-unread, completed, and explicit spoiler-opt-in states across card/table rendering, search, navigation, accessibility labels, and DOM attributes.

### Disposition

Issue #34 already owns the policy implementation and test plan; this audit adds concrete paths and regression cases. No production code or catalog values changed. No plot-bearing content was reproduced. No tests were run.


## One-hundred-twenty-fourth pass — mood-tag visibility and editorial taxonomy review (2026-12-06)

Reviewed all 35 mood arrays and their UI/search paths:

- Mood tags are rendered in card details without a locked-state gate.
- Mood tags are included in the search index for locked books.
- The current values are broad editorial tone/genre/navigation labels. They appear lower-risk than the vibe and unlock-hint copy, but some disclose series or connection categories.
- No mood value is a canonical fact; the vocabulary mixes tone, genre, reading-length/context, and series/navigation labels.

Updated all 35 matrix rows with the code paths and the visibility/taxonomy finding. Added the same safe summary to issue #34.

### Disposition

Mood tags can remain visible while locked only if the project explicitly approves them as a spoiler-safe editorial vocabulary. Define a controlled taxonomy and avoid using mood tags to encode plot events, character identities, or future connections. The current values are not individually source-verified and should not be presented as canon.

No catalog values changed. The evidence matrix and issue #34 were updated. No plot-bearing content was reproduced. No tests were run.


## One-hundred-twenty-fifth pass — prerequisite-title exposure in locked card and table views (2026-12-06)

A further static UI review found that prerequisite relationships themselves are visible while a work is locked:

- The locked card's "Requires Groundwork From" section renders the titles of every missing prerequisite as visible pills.
- The table view renders the same prerequisite-title pills for locked rows.
- Each pill also contains a jump target, so the relationship is exposed through both visible text and a navigation control.

This matters because the prerequisite field includes cross-work and spoiler-sensitive relationships, including the later-publication cases already flagged. Calling a relationship a prerequisite does not make its identity spoiler-safe.

Added this path to issue #34. The central visibility evaluator should cover prerequisite titles, relationship labels, jump targets, table cells, and accessibility text—not just character/crossover fields and search.

### Disposition

Prerequisite visibility must be independent of reading eligibility and should be evaluated per relationship type/visibility grade. A locked reader should not automatically see every missing relationship target. Keep any approved series-sequence guidance separate from spoiler-sensitive optional connections.

No catalog values changed. Issue #34 and this report were updated. No spoiler-bearing relationship identities or rationales were reproduced. No tests were run.


## One-hundred-twenty-sixth pass — complete current field-visibility map (2026-12-06)

Consolidated the actual rendering and search behavior into a field-level map for the downstream visibility issue:

| Field | Locked card | Locked table | Search while locked | After prerequisites complete |
|---|---|---|---|---|
| Title / series / world / length / publication date | Visible | Visible | Included | Visible |
| Vibe | Visible | Not shown | Included | Visible |
| Moods | Visible in details | Not shown | Included | Visible |
| Missing prerequisite titles | Visible pills | Visible pills | Not included | "Ready now" state |
| Unlock hints | Visible | Visible | Not included | Not shown in the locked-state hint area |
| Crossovers | Hidden | Replaced by unlock hints | Excluded | Visible in card/table and search |
| Key characters | Hidden | Not shown | Excluded | Visible in card and search |

The "unlocked" state means all listed prerequisites are complete; it does **not** mean the target work has been read. This is the central mismatch between readiness and spoiler visibility.

Added this field map to issue #34 so its synthetic sentinel tests can cover every surface and state.

### Disposition

The current UI has a status-level gate, not a field/relationship-level spoiler policy. Issue #34's planned central evaluator should replace these scattered conditional checks and apply one consistent decision to card/list rendering, search, navigation, and accessibility.

No catalog values changed. Issue #34 and this report were updated. No plot-bearing content was reproduced. No tests were run.


## One-hundred-twenty-seventh pass — consolidated duration/format disposition update (2026-12-06)

Refreshed the consolidated workstream summary after the White Sand GraphicAudio source check:

- Arithmetic consistency remains **35/35**: the numeric hours and displayed duration agree with each other.
- External runtime verification is not complete: White Sand's catalog stores **14h**, while GraphicAudio's official series-set page gives an approximate **15h** total across three separate dramatized audio volumes.
- The catalog record is typed as a graphic novel/omnibus, but the runtime belongs to a separate audio adaptation. This is an identity/format conflation, not an arithmetic error.

### Disposition

Keep the 14h value unchanged pending the target model decision. Separate the print graphic-novel/omnibus identity from the three-volume audio adaptation and attach runtime to the audio editions. The consolidated register now distinguishes internal arithmetic consistency from external runtime support.

No catalog values changed. The report was updated; the matrix and supplemental CSV already contain the record-level evidence. No plot-bearing content was inspected. No tests were run.


## One-hundred-twenty-eighth pass — browse and curated starting-path order integrity (2026-12-06)

Rechecked the three editorial ordering/grouping fields against catalog values and their UI consumers:

- **browseOrder:** all 35 records have unique sequential values **1–35**. The filter implementation uses this as the default browse-order fallback.
- **startingPathOrder:** exactly seven records have unique sequential values **1–7**; the other 28 are unset. The quick-shelf uses this field for the curated starting path.
- **recommendationGroup:** the vocabulary contains exactly two values: **starting-path** (7 records) and **explore** (28 records). The quick-shelf uses these values to distinguish the curated path from the broader catalog.

Updated all 105 corresponding matrix rows with implementation references and clarified that these are editorial UI fields, not canon chronology or series membership.

### Disposition

The fields are structurally consistent and their UI purpose is confirmed. The specific seven-work starting path and its order remain editorial recommendations; the author reading guide supports some entry points but does not establish this exact sequence. Keep the order unchanged pending maintainer approval of its rationale.

No catalog values changed. The evidence matrix was updated. No plot-bearing content was inspected. No tests were run.


## One-hundred-twenty-seventh pass — The Emperor's Soul audiobook runtime and edition distinction (2026-12-06)

Compared the catalog's **3.9h / 3h54m** duration with Audible's two audio editions:

- **Unabridged audiobook:** **3h55m**, release **2012-11-02**.
- **GraphicAudio dramatized adaptation:** **3h31m**, release **2020-10-07**.

The catalog's 3.9 hours is one minute below the unabridged runtime, which is consistent with rounding 3h55m to one decimal hour and then converting back to minutes. However, the record has no edition identifier, and a distinct dramatized edition is materially shorter.

The evidence matrix now marks `hours`, `length`, and `format` for The Emperor's Soul as partially assessed/Needs review. The supplemental CSV records both audio editions and their separate runtimes/dates.

### Disposition

The one-minute difference alone is not evidence of a substantive duration error; it is likely a precision/rounding artifact. The unresolved issue is edition identity: the catalog must identify which audiobook format its duration represents. Do not replace 3.9h with either exact runtime until the source edition and precision convention are approved.

No catalog values changed. Two audit files were updated. No plot-bearing content inspected; no tests run.


## One-hundred-twenty-ninth pass — evidence-matrix source/basis coverage recalculation (2026-12-06)

Recalculated the current matrix after adding UI implementation references and editorial-field evidence:

- **670** total record/field rows.
- **561** rows have a non-empty source/basis entry.
- **109** source/basis cells remain blank.
- The remaining blanks are concentrated in: title (**35**), era (**35**), format (**33**), publicationDatePrecision (**5**), and series (**1**).
- Many newly populated cells cite code paths to document implementation/visibility behavior. These are not substitutes for primary bibliographic or canon sources.

### Disposition

The matrix's source/basis coverage improved from 384/670 to 561/670, but the substantive evidence gap is not reduced by the same amount: code references support UI behavior, not factual catalog claims. Prioritize era definitions/sources, edition-specific format evidence, and explicit precision/event semantics; title cells may be treated as identity metadata if the maintainer agrees.

No catalog values changed. The evidence matrix and consolidated report were updated. No plot-bearing content was inspected. No tests were run.


## One-hundred-thirtieth pass — consolidated spoiler-risk disposition update (2026-12-06)

Refreshed the consolidated workstream table to reflect the confirmed visibility findings:

- Vibe and unlock hints are exposed before the target work is read.
- Missing prerequisite titles are visible while the work is locked.
- Key-character and crossover details become visible when prerequisites are complete, even if the target work remains unread.
- Mood tags are visible/searchable while locked; current labels are broad editorial categories but require an approved safe taxonomy.

The detailed values remain absent from the report. Issue #34 owns the implementation response and now contains the field-visibility map, exposure paths, and synthetic test requirements.

### Disposition

Spoiler safety is no longer merely an unverified acceptance item: there is a confirmed pre-read exposure risk. Issue #25 remains open until the sensitive fields have claim-level review and #34 implements/tests the approved visibility policy.

No catalog values changed. The consolidated report was updated. No sensitive text was reproduced. No tests were run.


## One-hundred-thirty-first pass — era taxonomy type consistency (2026-12-06)

Reviewed the 35 current era assignments:

- There are **11** distinct labels.
- Six records use **In-Universe Reference**, which is a content/category label rather than a time period.
- One record uses **End of Stormlight Arc 1**, which is a narrative/series milestone rather than a general chronology period.
- The remaining labels mix broad chronology concepts and technology/cultural-era concepts.

Updated all 35 era matrix rows to flag the field as **Needs definition** and documented that no controlled definitions or boundary rules exist. Added the finding to issue #30's target-model design scope.

### Disposition

Do not carry the current values into a single canonical era enum. The target model should decide whether to split chronology period, technology/cultural era, narrative milestone, and reference/content category into separate typed concepts. Until then, era remains editorial metadata, not a verified timeline.

No catalog values changed. The evidence matrix, issue #30, and report were updated. No plot-bearing content was inspected. No tests were run.


## One-hundred-thirty-second pass — format taxonomy and work/publication boundary (2026-12-06)

Reviewed the current format field across all 35 records:

- **Book / Audiobook:** 33 records.
- **Graphic Novel:** 1 record.
- **Book:** 1 record.

These values mix multiple access media with a publication type, while the field is attached to a narrative work rather than a publication/edition. It does not identify which specific edition supports the format or whether it is currently available from a retailer/library. The White Sand audio-runtime discrepancy further demonstrates that a work's print/graphic-novel identity and separate audio adaptation need distinct publication records.

Updated all 35 format matrix rows to **Needs definition** and added the distinction to issue #35.

### Disposition

Define work-level supported media separately from publication/edition format and acquisition availability. Do not treat Book / Audiobook as proof that every listed work has a verified, currently available audiobook edition. The target model should avoid edition-level runtime and ISBN claims on a work-level format field.

No catalog values changed. The evidence matrix, issue #35, and report were updated. No plot-bearing content was inspected. No tests were run.


## One-hundred-thirty-third pass — month-precision renderer and source distinction (2026-12-06)

Rechecked the five records with month-level precision:

- All five store day **01** and set precision to **month**.
- The UI formatter in src/ui/bookViews.js displays only month and year for these records; records without that marker display month, day, and year.
- This confirms the renderer honors the precision marker and avoids displaying a false exact day.
- It does not verify that the underlying month is the correct publication event. The Hope of Elantris composition/publication distinction and the Secret Project backer/public release distinctions remain separate source questions.

Added the renderer reference and this limitation to all five precision matrix rows.

### Disposition

The precision mechanism works as intended. Continue to treat the five month values as month-only, and do not infer an exact day from the stored ISO placeholder. The month/event evidence remains part of the publication-date review.

No catalog values changed. Five evidence-matrix rows were updated. No plot-bearing content was inspected. No tests were run.


## One-hundred-thirty-fourth pass — correction to spoiler UI test coverage assessment (2026-12-06)

A deeper read of the complete tests/progress.test.js file found that the prior pass overstated the test gap. Existing tests **do** exercise renderListTieInsCell, renderCardLoreSection, renderWhyWait, and renderPrerequisitePills for locked/unlocked behavior using synthetic sentinel content. The search-specific tests are in tests/spoiler-protection.test.js.

Corrected the report and issue #34. The actual remaining gaps are narrower:

- No test verifies the content safety of the 35 real vibe values or the mood taxonomy, even though vibe/moods are visible and searchable while locked.
- Unlock hints are tested as non-empty strings and rendered using a synthetic safe hint, but there is no per-record spoiler grade or content-safety verification.
- Tests assert that character/crossover details appear in the unlocked state, but the product has not approved whether "ready but unread" is a safe reveal threshold or whether explicit spoiler opt-in is required.
- No test covers an explicit spoiler opt-in state or the distinction between ready-but-unread and completed policy.

### Disposition

The renderer tests are a useful existing foundation and should be extended, not replaced. The audit's earlier statement that card/table rendering was untested is superseded by this correction. No catalog values changed; no production code changed; no tests were run.


## One-hundred-thirty-fifth pass — date-precision validator handoff (2026-12-06)

Reviewed the existing date-format tests and the target schema issue:

- Renderer tests already cover month-only display and day-level display.
- All five current month-precision records use day 01.
- The validator should enforce the precision invariant rather than relying only on the formatter: allowed values must be controlled; month precision must pair with day 01; omitted precision semantics must be explicit; and invalid month/day combinations must fail with ID/field-only diagnostics.

Added these concrete requirements to issue #31.

### Disposition

The current UI behavior is correct for the five month-level records, but the data contract still needs an explicit precision enum/default and validator tests. No catalog values changed.

No report or code changes beyond this handoff. No plot-bearing content was inspected. No tests were run.


## One-hundred-thirty-sixth pass — evidence artifact integrity after precision/format updates (2026-12-06)

Revalidated both audit CSVs after the recent matrix and supplemental changes:

- The primary evidence matrix still has **670 rows**, all unique record/field pairs, with no duplicates.
- The supplemental Open Library/edition cross-check has **35 rows**, **17 columns**, and unique record IDs.
- The primary matrix now has **567 non-empty source/basis cells** and **103 blanks**. The remaining blanks are: title (**35**), era (**35**), format (**32**), and series (**1**).
- The five publicationDatePrecision rows now cite the renderer implementation; the remaining blanks no longer include that field.
- One format row gained a code/source reference in the concurrent edition-runtime review; this is implementation/evidence provenance, not a complete external format verification.

### Disposition

The audit artifacts remain structurally intact. The 103 blanks are not all equivalent: title identity may not need an external source, while era, format, and series need explicit semantics or direct evidence. Populated code references must not be counted as publisher/canon proof.

No catalog values changed. The report's consolidated coverage count was refreshed. No plot-bearing content was inspected. No tests were run.


## One-hundred-thirty-seventh pass — Drominad essay series-membership disposition (2026-12-06)

Resolved the sole remaining blank series source/basis row:

- The author's official Arcanum Unbounded page classifies the record as a system essay included in the collection, not as a narrative-series installment.
- A blank narrative-series membership is therefore appropriate; the collection containment should be modeled separately.

Updated the matrix with the official collection source and a supported disposition. This reduces the remaining blank source/basis cells by one without inventing a series assignment.

### Disposition

Do not assign the anthology name as a series. Keep the series field empty for this reference essay and represent its collection inclusion through the publication/containment model in #35.

No catalog values changed. One evidence-matrix row was updated. No plot-bearing content was inspected. No tests were run.


## One-hundred-thirty-eighth pass — official title-string source coverage (2026-12-06)

Reconciled all 35 title rows against their publication-date evidence rows:

- All **35/35** publication-date rows already contain at least one official author or publisher source.
- Those same official sources display the catalog title string, so they provide direct title-string support even when they do not resolve work/edition identity.
- Updated all 35 title matrix rows with the official source URLs and narrowed the claim: this verifies the displayed title string only, not whether a record is a standalone work, anthology component, combined entry, or specific edition.

### Disposition

Title-string verification is now supported for all 35 records. The remaining identity questions are separate and continue to be tracked under work/publication/collection modeling.

No catalog values changed. The evidence matrix and report were updated. No plot-bearing content was inspected. No tests were run.


## One-hundred-thirty-ninth pass — source/basis coverage refresh after title verification (2026-12-06)

After adding official title-string sources to all 35 title rows, recalculated the evidence matrix:

- **670** total record/field rows.
- **603** rows have a non-empty source/basis entry.
- **67** source/basis cells remain blank: era (**35**) and format (**32**).
- All 35 title rows now have an official author/publisher source for the displayed title string. This does not resolve standalone/anthology/edition identity.

### Disposition

The matrix's source/basis inventory is now 603/670, but the remaining 67 blanks are concentrated in the two fields whose semantics are not yet defined. The 603 populated entries still include implementation references and aggregate sources; they must not be interpreted as 603 verified factual claims.

No catalog values changed. The consolidated report was updated. No plot-bearing content was inspected. No tests were run.


## One-hundred-fortieth pass — project status wording aligned with spoiler audit (2026-12-06)

Updated docs/agents/PROJECT_STATUS.md to avoid describing the current locked-state UI as fully safe. It now characterizes the capability as basic prerequisite-gated presentation and points to issue #34 for the field-level spoiler visibility policy and test work.

### Disposition

The project status document now reflects the audit finding without reproducing any lore. This is a documentation correction only; no application behavior changed.

No catalog values changed. The project status file and audit report were updated. No plot-bearing content was inspected. No tests were run.


## One-hundred-forty-first pass — audit branch scope reconciliation after status-doc update (2026-12-06)

Compared the current audit branch with main after the project-status correction:

- The branch is **258 commits ahead and 0 behind** main.
- Exactly **four files** differ: the audit report, the Open Library supplemental CSV, the record/field evidence matrix, and docs/agents/PROJECT_STATUS.md.
- No catalog JSON, application source, tests, runtime configuration, package metadata, or release file is changed.

### Disposition

The branch remains documentation-only. The additional project-status edit is directly tied to the audit's spoiler-visibility finding. No application or catalog behavior has been changed, and no merge is proposed.

No files were changed during this read-only comparison. No plot-bearing content was inspected. No tests were run.


## One-hundred-forty-second pass — spoiler-safe audit artifact sanitation (2026-12-06)

Re-reviewed the audit artifacts against the repository's mandatory spoiler policy. Earlier pass notes named specific records and linked works while describing sensitive prerequisite relationships. Those identities were not needed to communicate the structural finding, so I removed them from the public report and matrix notes.

The revised notes retain only:
- the count of later-published prerequisite edges;
- publication-date evidence needed to establish the ordering issue;
- the fact that one edge is spoiler-sensitive and requires maintainer review;
- the recommendation to keep the relationship identity and plot rationale out of general documentation.

The matrix retains record-level field rows, but no longer names the sensitive linked work in the verification note or duplicates its title-bearing source URL in the target record's prerequisite row.

### Disposition

This correction aligns the audit report and evidence notes with the spoiler policy: process sensitive details internally, publish only the minimum safe structural conclusion, and do not expose relationship identities or plot explanations unnecessarily.

No catalog values changed. The report and matrix were sanitized. No plot-bearing content was reproduced. No tests were run.


## One-hundred-forty-third pass — universe versus world taxonomy (2026-12-06)

Reviewed the current world assignments across all 35 records:

- There are **11** distinct values.
- Ten values are planet-level world/system labels.
- One value is the universe-level **Cosmere** label.
- One record uses the broad universe value where secondary references suggest a more specific world, but the checked official sources do not establish that specificity.

Added the distinction to issue #30's target-model scope. The matrix continues to preserve uncertainty; no more specific location is inferred from secondary evidence alone.

### Disposition

The target model should distinguish universe membership from world/system location. Keep a broad universe value when a specific world is not authoritatively established. Do not overload one world field with both levels.

No catalog values changed. Issue #30 and the report were updated. No plot-bearing content was inspected. No tests were run.


## One-hundred-forty-fourth pass — series field relationship-type consistency (2026-12-06)

Reviewed the current series assignments across all 35 records:

- There are **28 distinct series strings**.
- The vocabulary mixes numbered series installments, anthology/collection groupings, standalone labels, and narrative-category labels.
- The current string therefore conflates series membership, volume/order, collection containment, and standalone status.

Updated all 35 series matrix rows to **Needs definition** and added the model finding to issues #30 and #35.

### Disposition

The target model should represent series membership (with optional volume/order), collection/anthology containment, standalone status, and editorial navigation groupings separately. Do not infer series membership from anthology inclusion or use a content category as a series. Keep the current catalog values unchanged until the model and migration are approved.

No catalog values changed. The evidence matrix, issues #30/#35, and report were updated. No plot-bearing content was inspected. No tests were run.


## One-hundred-forty-fifth pass — chronology field total-order and reference-bucket review (2026-12-06)

Rechecked the numeric chronology field across all 35 records:

- **35** numeric values are present.
- There are **30** distinct values, ranging from **1 to 24**.
- Six records share terminal value **24**. All six are reference essays grouped in the same anthology, not narrative works sharing a chronological event.
- The author's official chronology guidance is partial and does not support a complete total order.

Updated those six matrix rows to flag the terminal value as a non-chronological reference-content bucket and added the model finding to issue #30.

### Disposition

Do not treat the numeric field as a canonical total chronology. The target model should distinguish partial relative chronology, editorial browse order, and reference/collection grouping. Non-narrative reference content should have an explicit not-applicable or content-role classification rather than a fabricated terminal timeline position.

No catalog values changed. Six evidence-matrix rows, issue #30, and the report were updated. No plot-bearing content was inspected. No tests were run.


## Supplemental duration evidence — Elantris audiobook editions (2026-12-06)

The catalog stores **28.1h**, displayed as **28h06m**. Located audiobook edition records show materially different runtimes:

- **Recorded Books 10th Anniversary unabridged:** OverDrive lists **28:37:21**, ISBN **9781490699677**, release **2015-10-06**; Audible lists **28h42m**.
- **W.F. Howes unabridged:** OverDrive lists **27:40:06**, ISBN **9781471215766**, release **2012-10-01**.
- **GraphicAudio dramatized adaptation:** a separate multi-part production; Part 1 is **13:25:11**, ISBN **9798896520610**, released **2025-05-27**.

The catalog's **28h06m** matches none of the located unabridged editions. The evidence matrix flags `hours` and `length` for Elantris as Needs review, and the supplemental CSV records the two unabridged editions and the distinct dramatized production.

Do not replace 28.1h with one of the located runtimes until the catalog's intended edition is identified. The work-level record needs a source-edition reference for duration; the GraphicAudio adaptation must remain separate from the unabridged audiobook.

No catalog values changed. Two audit files were updated. No plot-bearing content inspected; no tests run.


## One-hundred-forty-sixth pass — primary evidence-matrix integrity recheck (2026-12-06)

Validated the complete primary matrix after the chronology and series updates:

- **670** data rows and **8** columns.
- **670/670** unique record/field pairs; no duplicate rows.
- **603** non-empty source/basis cells and **67** blanks.
- **416** HTTPS URL references; all pass URL-shape validation, with no repeated URL token within an individual cell.
- All required row fields (record ID, field, status, confidence, verification note, and verification date) are populated.
- All rows use the current verification date **2026-12-06**.

### Disposition

The matrix remains structurally valid. URL-shape validation does not establish reachability or source authority; the 67 blank source cells remain concentrated in the undefined era and format fields.

No catalog values changed. No files were changed during the validation itself; this report records the result. No plot-bearing content was inspected. No tests were run.


## One-hundred-forty-eighth pass — final sensitive relationship identity scan (2026-12-06)

Rechecked the sensitive prerequisite notes after the previous sanitation pass:

- All 35 prerequisite verification notes in the matrix now omit explicit names of linked works.
- The issue #25 progress entries for the later-publication findings use generic descriptions.
- Two residual title references remained in the report's 120th-pass summary; removed them so the public note retains only edge counts, dates, and the need for maintainer review.

### Disposition

The public audit artifacts now communicate the structural/date conflict without identifying the sensitive relationship or explaining its plot rationale. The internal catalog relationship itself remains unchanged and must be handled under the approved spoiler policy.

No catalog values changed. The report was sanitized. No plot-bearing content was reproduced. No tests were run.


## One-hundred-forty-ninth pass — character, crossover, hint, vibe, and mood structural inventory (2026-12-06)

Ran a content-agnostic structural inventory of the editorial/lore fields without printing their values:

- **Key characters:** 154 entries across 35 records; 99 distinct names; no blanks or within-record duplicates.
- **Crossovers:** 35/35 records have a non-empty free-text claim; all 35 strings are distinct and range from 35 to 137 characters.
- **Unlock hints:** 92 entries across 35 records; no blanks or within-record duplicates.
- **Vibe:** 35/35 records have a non-empty description, 58–110 characters each.
- **Moods:** 83 labels across 35 records; 20 distinct values; no within-record duplicates.

Updated the corresponding matrix rows with these counts. This verifies structural completeness only; it does not validate canon accuracy, editorial usefulness, or spoiler safety.

### Disposition

The fields are structurally populated, but crossovers remain free-text and all character/crossover claims still need claim-level sources/confidence. Hints and vibe copy need per-record spoiler grades before pre-read display. No sensitive values were copied into the report.

No catalog values changed. The evidence matrix and report were updated. No plot-bearing content was reproduced. No tests were run.


## One-hundred-fiftieth pass — structured lore and editorial claim model handoff (2026-12-06)

Converted the structural inventory into model requirements for issue #30:

- Crossovers must be decomposed from one free-text string into structured relationship claims with stable target IDs, relation type, source/evidence, confidence, and independent spoiler visibility.
- Character references should use stable character IDs with per-reference provenance and visibility rather than relying only on display-name strings.
- Vibe, unlock hints, and moods should remain editorial metadata with explicit spoiler-safe visibility classes, not be treated as canon facts.

Added these requirements to issue #30. No sensitive claim text or character names were included.

### Disposition

A single free-text field cannot support claim-level auditing, correction, or spoiler gating. The target model should make each relationship/reference independently verifiable and independently visible.

No catalog values changed. Issue #30 and the report were updated. No plot-bearing content was reproduced. No tests were run.


## One-hundred-fifty-second pass — catalog key presence and type baseline (2026-12-06)

Ran a structural key/type check across all 35 catalog records:

- All records share **19 common keys**.
- publicationDatePrecision is the only optional key: present on **5** records and absent on **30**.
- All **20** known fields match their expected current types; **0** type mismatches were found.
- The only current precision value is **month**; startingPathOrder is null on 28 records.

Added this baseline to issue #31's validator scope.

### Disposition

The existing catalog is structurally consistent, but the validator must make optional-key/default semantics explicit. Require the 19 common keys, allow publicationDatePrecision to be absent with a documented day-level default (or require an explicit value if maintainers choose), and allow startingPathOrder to be null while validating numeric values when present.

No catalog values changed. Issue #31 and the report were updated. No plot-bearing content was inspected. No tests were run.


## One-hundred-fifty-third pass — duration conversion tolerance recheck (2026-12-06)

Parsed all 35 displayed duration strings and compared them with the numeric hours field:

- **35/35** duration strings parse successfully.
- **18** values match the exact hour/minute conversion at stored precision.
- **17** differ by approximately **0.00333 hours** (12 seconds), consistent with rounding to two decimal places.
- The maximum difference is below **0.005 hours** (30 seconds).

Updated the consolidated duration summary and added a numeric tolerance requirement to issue #31.

### Disposition

The duration pairs are consistent under a 0.005-hour tolerance; they are not all exactly equal as floating-point values. The validator should use a documented tolerance and test both a valid rounded pair and a deliberately invalid pair beyond the threshold.

No catalog values changed. Issue #31 and the report were updated. No plot-bearing content was inspected. No tests were run.


## One-hundred-fifty-fourth pass — duration type and edition-basis ambiguity (2026-12-06)

Reviewed all 35 length display strings:

- Only **1/35** explicitly labels the duration as audio.
- The other **34/35** do not distinguish reading-time estimates from audiobook runtime.
- The numeric/display values reconcile within the 0.005-hour rounding tolerance, but arithmetic agreement does not establish the meaning or source of the duration.

Updated all hours/length matrix rows and added the semantic requirement to issues #30 and #31.

### Disposition

Do not infer that the numeric hours value is audiobook runtime merely because the work has an audiobook format. The target model should store duration type, source/assumption, and edition association. The current values remain unchanged until the duration semantics are defined.

No catalog values changed. The evidence matrix, issues #30/#31, and report were updated. No plot-bearing content was inspected. No tests were run.


## One-hundred-fifty-fifth pass — publication-date ISO/calendar validation (2026-12-06)

Validated all 35 publicationDate values:

- **35/35** match the YYYY-MM-DD format.
- **0** invalid calendar dates or failed ISO round-trips.
- All five month-precision records use day **01**.
- **0** unsupported precision values.

Added the result to issue #31's validator scope.

### Disposition

Date syntax and calendar validity are structurally sound. This does not validate the publication event, edition, or exact date; those remain source-evidence questions documented separately.

No catalog values changed. Issue #31 and the report were updated. No plot-bearing content was inspected. No tests were run.


## One-hundred-fifty-sixth pass — ISBN set reconciliation and check-digit validation (2026-12-06)

Reconciled every ISBN-13 value in the current supplemental cross-check:

- **28** unique Open Library ISBN-13 values.
- **33** unique primary-source ISBN-13 values.
- **22** exact ISBN overlaps.
- **6** Open Library-only values.
- **11** primary-source-only values.
- **3** secondary ISBN candidates; two are absent from both the primary-source and Open Library sets, while one also appears in Open Library.
- **41** unique ISBN-13 candidates in the combined set; all pass ISBN-13 check-digit validation.

Updated the consolidated edition-identity summary. The per-record statuses remain heterogeneous: some identify standalone editions, some anthology containment only, some grouped/omnibus identities, and some have unresolved edition mappings.

### Disposition

An exact ISBN overlap is strong edition-identifier evidence but does not by itself prove that the catalog work record maps to that edition. Keep work/edition/anthology identity separate and do not merge or promote secondary-only candidates without publisher confirmation.

No catalog values changed. The report was updated; the supplemental CSV already contains the identifiers and source notes. No plot-bearing content was inspected. No tests were run.


## One-hundred-fifty-seventh pass — Open Library shared anthology Work/Edition identity review (2026-12-06)

Rechecked duplicate Open Library identifiers across the 35-record supplemental file:

- **34** records have a Work URL, representing **25** unique Work IDs.
- **33** records have an Edition URL, representing **23** unique Edition IDs.
- Ten catalog records share one Work ID; eleven share one Edition ID. The shared identifiers correspond to the Arcanum Unbounded anthology container.
- These repeated IDs are collection/contents references, not evidence that the component stories/essays are duplicate standalone works. One component also has a separate standalone Work record, while the anthology edition remains a distinct container.

Updated the consolidated identity summary to call out the shared container IDs.

### Disposition

Keep the anthology Work/Edition references as containment evidence only. Do not merge the component records or treat the shared anthology edition as the standalone edition for every component. The target model should represent the anthology as a collection/publication containing distinct works.

No catalog values changed. The report was updated; the supplemental CSV already carries per-record containment dispositions. No plot-bearing content was inspected. No tests were run.


## One-hundred-fifty-eighth pass — publication-date disposition count refresh (2026-12-06)

Recounted the 35 publicationDate rows using their current status prefixes:

- **14** Supported.
- **12** Partially assessed.
- **7** Needs review.
- **1** Needs definition.
- **1** Conflict.

The total remains 35. The count differs from the earlier consolidated snapshot because subsequent source-chain and date-event reviews moved one record from the unresolved group into partial assessment. The record-level notes remain authoritative for the reason and evidence.

### Disposition

The current distribution is 14/12/7/1/1. The overall date workstream remains incomplete: 21 of 35 records are partial, unresolved, or conflicting, and several supported values still refer to a specific publisher edition rather than a fully defined work-level publication event.

No catalog values changed. The consolidated report was updated. No plot-bearing content was inspected. No tests were run.


## One-hundred-fifty-ninth pass — audit completion estimate recalibration (2026-12-06)

Recalibrated the remaining work based on evidence coverage and unresolved decisions, not the number of passes:

| Workstream | Estimated completion |
|---|---:|
| Structural integrity and field-shape checks | 100% |
| Evidence matrix coverage/integrity | 100% |
| Publication-date source/event verification | 60% |
| Edition and publication identity | 80% |
| Chronology, era, world, and series semantics | 70% |
| Prerequisite and relationship audit | 80% |
| Character/crossover claim-level verification | 40% |
| Editorial metadata and recommendation rationale | 40% |
| Spoiler-safety assessment and visibility policy | 40% |

**Overall estimated audit completion: approximately 73%.** This is a judgment-based estimate, not a count of passes or rows. Structural checks are substantially complete; the remaining work is concentrated in unresolved bibliographic events, work/edition modeling decisions, claim-level canon sourcing, and maintainer-approved spoiler policy.

### Disposition

Issue #25 remains open. Do not close it until the remaining evidence gaps are resolved or explicitly accepted as deferred, and the downstream model/validator/visibility issues are implemented or formally scoped.

No catalog values changed. The report and issue progress log were updated. No plot-bearing content was inspected. No tests were run.


## One-hundred-sixtieth pass — final branch/issue state snapshot (2026-12-06)

Rechecked the live GitHub state:

- Issue **#25 remains open**.
- Audit branch head: **5359a16f43930793d494293c0f9baa9f8fe3a267**.
- Branch is **282 commits ahead and 0 behind** main.
- Exactly four files differ from main: PROJECT_STATUS.md, the audit report, the Open Library supplemental CSV, and the record/field evidence matrix.
- No catalog JSON, application source, tests, package metadata, or runtime configuration is changed.

### Disposition

The branch remains documentation-only and is not ready to merge/close while the unresolved evidence and downstream model decisions remain. A future PR can use GitHub's squash merge to avoid carrying the many incremental audit commits individually.

No catalog values changed. This was a read-only state check plus report update. No plot-bearing content was inspected. No tests were run.


## One-hundred-sixty-first pass — consolidated structural and identifier integrity snapshot (2026-12-06)

Ran a combined read-only validation across the live catalog and both audit CSVs:

- **Catalog:** 35 records, 35 unique IDs, 52 prerequisite edges, zero missing targets, zero self-references.
- **Primary matrix:** 670 rows, 8 columns, 670 unique record/field pairs; 603 source/basis entries and 67 blanks.
- **Publication-date statuses:** 14 Supported, 12 Partially assessed, 7 Needs review, 1 Needs definition, 1 Conflict.
- **Supplemental cross-check:** 35 rows, 17 columns, 35 unique record IDs, 162 URL references.
- **ISBN sets:** 28 unique Open Library, 33 unique primary-source, 22 overlaps, 6 Open Library-only, 11 primary-only, and 3 secondary candidates; zero invalid ISBN-13 check digits.

### Disposition

All three data artifacts remain structurally intact. The unresolved work is semantic/evidentiary, not broken row shape or invalid identifiers. The 67 blank matrix source cells remain concentrated in era and format, whose taxonomies are not yet defined.

No catalog values changed. This was a read-only validation plus report update. No plot-bearing content was inspected. No tests were run.


## One-hundred-sixty-second pass — moods field taxonomy consistency (2026-12-06)

Refined the earlier mood-tag review:

- The field contains **83 assignments** across 35 records and **20 distinct values**, with no within-record duplicates.
- The vocabulary is not purely emotional mood; it mixes tone, genre, series/arc navigation, and reading-context/lore-depth labels.
- The field is also visible/searchable while locked, so its category and spoiler grade matter.

Updated all 35 matrix rows to **Needs definition** and added typed-tag requirements to issues #30 and #34.

### Disposition

Use a controlled typed-tag taxonomy (or rename the field to general tags) with category facets such as mood, genre, navigation, and reading context. Apply explicit spoiler-safe visibility to each tag category/value; do not treat the current labels as canon facts.

No catalog values changed. The evidence matrix, issues #30/#34, and report were updated. No plot-bearing content was inspected. No tests were run.


## One-hundred-sixty-third pass — standalone versus work-expansion relationship (spoiler-safe) (2026-12-06)

A primary author page provides a useful model distinction: one cataloged novel is explicitly classified as a standalone while also being described as an expansion of a previously published novella.

This is a work-to-work derivation/expansion relationship. It is not the same as series membership, anthology containment, or a hard reading prerequisite. Added the finding to the relevant series/prerequisite matrix rows and issues #30/#35 without naming the linked short work or reproducing any plot detail.

### Disposition

The target model should support typed work-derivation relationships with source and spoiler visibility, independently from series membership and prerequisite edges. Do not infer a required prior read from an expansion statement alone.

No catalog values changed. The evidence matrix, issues #30/#35, and report were updated. No plot-bearing content was reproduced. No tests were run.


## One-hundred-sixty-fourth pass — official standalone classification source coverage (2026-12-06)

Cross-checked five standalone work classifications against the author's official Cosmere Standalones page. The page explicitly labels all five as standalone novels. Added the official source URL and narrowed the matrix claim to standalone status only.

This source does not establish that every cross-work connection is irrelevant, that no prior reading is beneficial, or that a listed relationship is a hard prerequisite. One of the five also has a separate expansion/derivation relationship, already documented without naming the linked short work.

### Disposition

Standalone classification, series membership, work derivation, collection containment, and prerequisite status remain distinct concepts. The official source supports only the standalone classification; it should not be used to erase other typed relationships.

No catalog values changed. Five series matrix rows and the report were updated. No plot-bearing content was reproduced. No tests were run.


## One-hundred-sixty-fifth pass — additional official standalone classifications (2026-12-06)

Extended the official author-page cross-check to two additional catalog records. The author's Cosmere Standalones page explicitly classifies both as standalone novels. The matrix now has seven records with this primary-source support.

This confirms standalone status only; it does not resolve companion-work, collection, crossover, or prerequisite relationships.

### Disposition

Keep standalone status separate from series membership and other typed relationships. No change to catalog values is warranted.

No catalog values changed. Two series matrix rows and the report were updated. No plot-bearing content was reproduced. No tests were run.


## One-hundred-sixty-sixth pass — standalone status versus planned series membership (2026-12-06)

A primary author page classifies one novel as standalone while also noting plans for future sequels; the catalog currently labels it as installment #1. These statements are not necessarily contradictory: standalone narrative closure and series membership/planned sequel status can coexist.

Added this nuance to the matrix and issue #30.

### Disposition

Do not model standalone status and series membership as mutually exclusive values. Represent narrative self-containment, current series membership/sequence, and planned sequel relationships separately.

No catalog values changed. One series matrix row, issue #30, and the report were updated. No plot-bearing content was reproduced. No tests were run.


## 2026-12-07 continuation — ten structural and evidence-integrity passes

These ten passes are a read-only revalidation of the existing catalog and audit artifacts. They do not replace the outstanding source-level and semantic review. Sensitive field values were not emitted or copied into this log.

### One-hundred-sixty-seventh pass — catalog identity and key-shape revalidation (2026-12-07)

Revalidated the catalog snapshot: **35 records**, **35 unique IDs**, and **20 distinct fields** across the complete record set. No duplicate IDs were found. The catalog blob is unchanged from the snapshot previously recorded in this audit.

**Disposition:** Structural identity remains sound. This does not establish the bibliographic identity or factual correctness of individual records. No catalog values changed.

### One-hundred-sixty-eighth pass — prerequisite reference integrity (2026-12-07)

Rechecked the prerequisite graph: **52 directed edges**, zero missing targets, zero self-links, zero duplicate directed edges, and no directed cycles detected by the graph scan.

**Disposition:** The graph is structurally consistent. This does not establish whether an edge represents required groundwork, recommended context, or a spoiler-sensitive relationship. No edges changed.

### One-hundred-sixty-ninth pass — ordering-field uniqueness and coverage (2026-12-07)

Rechecked numeric ordering fields without emitting record labels: `browseOrder` is populated for 35 records with 35 unique positions; `chronoOrder` is populated for all 35 records with 30 distinct numeric positions; `startingPathOrder` is populated for seven records with seven unique positions.

**Disposition:** The chronology field contains repeated positions and remains a semantic/model review item; repeated values are not automatically invalid where grouping is intentional. This scan does not verify in-world chronology. No values changed.

### One-hundred-seventieth pass — publication-date syntax and precision (2026-12-07)

All **35/35** publication-date strings parse as valid ISO calendar dates. Six date values are repeated across records. Explicit precision metadata is present on five records (month precision); 30 records have no explicit precision value.

**Disposition:** Calendar validity is confirmed, but publication-event identity, exact-day certainty, and repeated dates still require bibliographic evidence. This pass does not change the earlier finding that the date contract is undefined. No values changed.

### One-hundred-seventy-first pass — duration cross-field arithmetic (2026-12-07)

All **35/35** displayed duration strings were parsed by the conservative check, and each corresponding `hours` value agrees with the displayed hours/minutes within the 0.0051-hour tolerance.

**Disposition:** Arithmetic consistency is confirmed only. Runtime source, edition, narrator, format suitability, and whether a value represents reading time remain unresolved. No values changed.

### One-hundred-seventy-second pass — array-field shape and duplicate scan (2026-12-07)

Rechecked `prereqs`, `keyCharacters`, `moods`, and `unlockHints`: all four fields have array values on every record, with no within-record duplicate entries. Ten records have an empty prerequisite array; the other three arrays are populated on all 35 records.

**Disposition:** Shape and duplication checks pass. No array contents were reproduced. Population does not imply factual verification or safe visibility. No values changed.

### One-hundred-seventy-third pass — scalar field presence scan (2026-12-07)

Rechecked scalar field presence across all records. All required-looking scalar values in the current catalog are nonblank and non-null; `startingPathOrder` is intentionally null on 28 records and populated on seven.

**Disposition:** No new missing-value defect was identified by this structural scan. Optionality and field semantics still belong in the schema/model work. No values changed.

### One-hundred-seventy-fourth pass — evidence-matrix key integrity (2026-12-07)

Revalidated the primary evidence matrix: **670 non-empty rows**, **eight columns**, **35 distinct record IDs**, and **670 unique record/field pairs** with no duplicate keys. The 67 blank source/basis cells remain confined to the era and format fields (35 and 32 respectively).

**Disposition:** Matrix row identity and shape remain intact. The source/basis gaps are unresolved evidence/taxonomy work, not malformed rows. No matrix values changed.

### One-hundred-seventy-fifth pass — Open Library cross-check row and ISBN integrity (2026-12-07)

Revalidated the supplemental cross-check: **35 non-empty rows**, **17 columns**, and **35 unique record IDs**, with no duplicate record rows. The CSV contains 171 ISBN-13 token occurrences; every occurrence passed the ISBN-13 check-digit calculation.

**Disposition:** The supplemental artifact remains structurally valid and its ISBN-13 tokens are checksum-valid. A valid check digit does not establish that an ISBN belongs to the intended work, edition, format, or catalog record. No values changed.

### One-hundred-seventy-sixth pass — audit-scope, artifact, and release-safety review (2026-12-07)

Rechecked the source artifact snapshots and the active issue/branch state. The audit report remains explicitly interim; the work remains documentation-only; no catalog, application, test, package, or runtime files were changed in this audit branch.

**Disposition:** Keep issue #25 open. The ten passes strengthen structural confidence but do not resolve publication-event ambiguity, work/edition identity, chronology semantics, prerequisite classification, claim-level lore sourcing, editorial rationale, or field-level spoiler visibility. The overall completion estimate remains **approximately 73%** because these substantive evidence gaps remain. No tests were run; this was a read-only data and documentation audit.


### Maintainer decision — publication-date contract (2026-12-07)

The maintainer has defined catalog `publicationDate` as the earliest date the work was made available to the **general public**. The field exists primarily to establish public-release order.

Audit application:

- Count the first generally accessible public release, regardless of whether its initial channel was publisher, author/Dragonsteel, or another public distribution channel.
- Exclude private advance copies, backer-only access, and other non-public early access.
- Do not substitute a later print, paperback, audiobook, international, or other edition date when the work was already publicly released.
- Treat edition-specific publication dates as separate edition-level facts where needed.
- If evidence does not establish the first general-public date or its precision, retain an explicit uncertainty disposition; do not infer it from a later edition or from private early access.

This resolves the field's intended meaning, **not** the record-level evidence gaps. The publication-date workstream should now re-evaluate each of the 35 records against this contract, identifying the earliest supported general-public release event, source, date precision, and any conflicting/private-access dates. No catalog values were changed in recording this decision.

## One-hundred-seventy-seventh pass — Audible system-introduction runtime cross-validation (2026-12-07)

The maintainer confirmed that the six system-introduction runtimes previously recorded in the audit work have been cross-validated directly against the selected Audible *Arcanum Unbounded: The Cosmere Collection* entry (ASIN B01K5Q6VWO).

| System introduction | Verified Audible runtime |
|---|---:|
| The Selish System | 04:12 |
| The Scadrian System | 04:16 |
| The Taldain System | 03:15 |
| The Threnodite System | 03:34 |
| The Drominad System | 02:29 |
| The Rosharan System | 04:32 |

**Disposition:** All six values are maintainer-confirmed against the chosen Audible edition and are accepted as source-verified, edition-specific runtimes. Preserve them as separate system-introduction track durations; do not conflate them with individual essay/story durations or infer them from the collection's total runtime. Secondary catalog discrepancies do not override the Audible entry. No catalog values were changed by this confirmation.
