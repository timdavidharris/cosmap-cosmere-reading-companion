# Issue #25 — Maximum length and pagination review

**Status:** In progress; 35-record evidence/disposition register populated, with maximum-edition verification and several recording identities still unresolved.  
**Started:** 2026-12-07  
**Scope:** All 35 current catalog records.  
**Catalog changes:** None.  
**Spoiler boundary:** Bibliographic metadata only; no lore or plot research was needed.

## Maintainer-approved measurement policy

For each work, select the **maximum verified page count** among credible English-language print/graphic editions and, independently, the **longest verified runtime** among credible, complete English-language audiobook editions.

- Include legitimate anniversary, revised, expanded, and other complete editions of the same work.
- Exclude abridged audiobook recordings.
- Do not combine unrelated works or assign an anthology's complete runtime to each story contained in it.
- Record the edition/recording, ISBN or other identifier where available, source URL, verification date, and confidence/disposition.
- Investigate discrepancies before accepting an outlier. Select the maximum *verified* value, not the largest number merely listed online.
- Page count and audiobook runtime are independent measurements.
- If the maximum cannot be established, mark it unresolved rather than guessing.
- This is an audit only. Do not change `src/data/books.json` until findings are reviewed and a separate correction scope is approved.

The maintainer decision is documented in `docs/agents/DECISIONS.md` and [issue #25](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/25#issuecomment-7485645898).

## Method and source hierarchy

1. Official publisher product pages for edition-specific pagination, format, ISBN, and release metadata.
2. Official audiobook retailer/publisher product pages for language, unabridged status, narrator, and runtime.
3. Reputable bibliographic databases and specialist catalogues for discovery/corroboration.
4. Secondary aggregators only as leads unless their edition-level sourcing is explicit and independently checked.

A product page for one ISBN establishes the metadata of that edition only; it does not establish the maximum across all editions. A source that reports a page count without an identifiable edition is not sufficient for final selection.

## Initial publisher page-count candidates

The following are **verified publisher-listed edition counts**, not yet confirmed maxima across every credible English-language edition. The listed ISBNs make the candidates reproducible.

| Work | Publisher-listed pages | Edition identifier | Source |
|---|---:|---|---|
| Elantris | 656 | ISBN 9780765350374 | [Macmillan / Tor](https://us.macmillan.com/books/9780765350374/elantris/) |
| Elantris (10th-anniversary special edition) | 592 | ISBN 9780765383105 | [Macmillan / Tor](https://us.macmillan.com/books/9780765383105/elantris/) |
| Warbreaker | 688 | ISBN 9780765360038 | [Macmillan / Tor](https://us.macmillan.com/books/9780765360038/warbreaker/) |
| The Way of Kings | 1,280 | ISBN 9780765365279 | [Macmillan / Tor](https://us.macmillan.com/books/9780765365279/thewayofkings/) |
| Words of Radiance | 1,328 | ISBN 9780765365286 | [Macmillan / Tor](https://us.macmillan.com/books/9780765365286/wordsofradiance/) |
| Oathbringer | 1,248 | ISBN 9780765399830 | [Macmillan / Tor](https://us.macmillan.com/books/9780765399830/oathbringer/) |
| Rhythm of War | 1,232 | ISBN 9780765326386 | [Macmillan / Tor](https://us.macmillan.com/books/9780765326386/rhythmofwar/) |
| Wind and Truth | 1,408 | ISBN 9781250319227 | [Macmillan / Tor](https://us.macmillan.com/books/9781250319227/windandtruth/) |
| Mistborn: The Final Empire | 544 | ISBN 9780765311788 | [Macmillan / Tor](https://us.macmillan.com/books/9780765311788/mistborn/) |
| The Well of Ascension | 640 | ISBN 9781250868299 | [Macmillan / Tor](https://us.macmillan.com/books/9781250868299/thewellofascension/) |
| The Hero of Ages | 784 | ISBN 9781250868312 | [Macmillan / Tor](https://us.macmillan.com/books/9781250868312/theheroofages/) |
| Mistborn: Secret History | 240 | ISBN 9781250859143 | [Macmillan / Tor](https://us.macmillan.com/books/9781250859143/mistbornsecrethistory/) |
| The Alloy of Law | 416 | ISBN 9780765368546 | [Macmillan / Tor](https://us.macmillan.com/books/9780765368546/thealloyoflaw/) |
| Shadows of Self | 464 | ISBN 9780765378569 | [Macmillan / Tor](https://us.macmillan.com/books/9780765378569/shadowsofself/) |
| The Bands of Mourning | 528 | ISBN 9780765378583 | [Macmillan / Tor](https://us.macmillan.com/books/9780765378583/thebandsofmourning/) |
| The Lost Metal | 528 | ISBN 9781250757319 | [Macmillan / Tor](https://us.macmillan.com/books/9781250757319/thelostmetal/) |
| Dawnshard | 304 | ISBN 9781250850553 | [Macmillan / Tor](https://us.macmillan.com/books/9781250850553/dawnshard/) |
| White Sand Omnibus | 496 | ISBN 9781524122584 | [Dynamite Entertainment](https://dynamite.com/WHITE-SAND-OMNIBUS-TRADE-PAPERBACK/) and [Simon & Schuster distribution listing](https://www.simonandschuster.com/books/Brandon-Sandersons-White-Sand-Omnibus/Brandon-Sanderson/9781524122584) |
| Tress of the Emerald Sea | 384 | ISBN 9781250899651 | [Macmillan / Tor](https://us.macmillan.com/books/9781250899651/tressoftheemeraldsea/) |
| Yumi and the Nightmare Painter | 384 | ISBN 9781250899705 | [Macmillan / Tor](https://us.macmillan.com/books/9781250899705/yumiandthenightmarepainter/) |
| The Sunlit Man | 400 | ISBN 9781250899729 | [Macmillan / Tor](https://us.macmillan.com/books/9781250899729/thesunlitman/) |
| The Fires of December | 384 | ISBN 9781250462657 | [Macmillan / Tor](https://us.macmillan.com/books/9781250462657/thefiresofdecember/) |
| Isles of the Emberdark | 416 | ISBN 9781250415400 | [Macmillan / Tor](https://us.macmillan.com/books/9781250415400/islesoftheemberdark/) |

### Early edition-selection observations

- **Elantris:** the publisher lists 656 pages for ISBN 9780765350374 and 592 pages for the 10th-anniversary special edition (ISBN 9780765383105). The anniversary edition's additional front/back matter does not make it the highest page-count candidate. The 656-page edition is currently the higher publisher-listed candidate, pending broader edition search.
- **Warbreaker:** publisher listings include a 688-page edition and a 592-page edition. The 688-page ISBN is the current higher candidate.
- **The Way of Kings:** a publisher-listed edition has 1,280 pages, above the 1,008-page listing for another ISBN.
- **Words of Radiance:** a publisher-listed edition has 1,328 pages, above 1,088 and 1,104 page listings for other publisher editions.
- **Wind and Truth:** publisher listings include a 1,408-page 2026 edition and 1,344-/1,248-page listings for other editions.
- **Mistborn Era 1:** publisher listings vary materially by edition. The Well of Ascension has a 640-page edition versus 592-page listings; The Hero of Ages has a 784-page edition versus 608-page listings.
- **Wax and Wayne:** publisher listings show edition variation for The Alloy of Law (416 vs 336/352), Shadows of Self (464 vs 384/400), and The Bands of Mourning (528 vs 480). These differences make ISBN-level evidence essential.
- **Mistborn: Secret History:** Macmillan lists a 240-page 2022 edition and a 160-page 2026 edition. The 240-page edition is the higher official publisher candidate so far.
- **Fires of December and Isles of the Emberdark:** official Macmillan listings show 384 and 416 pages respectively, while a secondary series catalogue lists 452 and 465. These are unresolved source/edition conflicts; do not select the larger secondary values until the editions are identified and corroborated.
- **White Sand:** Dynamite's publisher listing and Simon & Schuster's distribution listing both identify the 2024 omnibus trade paperback as 496 pages (ISBN 9781524122584). This is a strong maximum candidate for the combined-work record, but compare the individual original volumes and any hardcover omnibus before final selection.

These observations establish why the approved maximum-edition policy is necessary; they do not constitute final selection across every market/format.

## Initial audiobook runtime candidates

A specialist secondary catalogue reports UK unabridged audiobook runtimes sourced from Audible UK listings. These values are discovery candidates and must be checked against the exact Audible/publisher product pages and compared against other credible complete English-language recordings before final selection.

| Work | Current catalog | Candidate runtime | Difference | Discovery source |
|---|---:|---:|---:|---|
| Elantris | 28h 06m | 28h 42m | +36m | [UK recording catalogue](https://thebookmeadow.co.uk/authors/brandon-sanderson/audiobooks/) |
| Mistborn: The Final Empire | 24h 39m | 24h 59m | +20m | [Mistborn edition comparison](https://readvslisten.com/series/mistborn-audiobook-vs-book) |
| The Well of Ascension | 29h 02m | 29h 17m | +15m | [Mistborn edition comparison](https://readvslisten.com/series/mistborn-audiobook-vs-book) |
| The Hero of Ages | 27h 25m | 27h 45m | +20m | [Mistborn edition comparison](https://readvslisten.com/series/mistborn-audiobook-vs-book) |
| The Way of Kings | 45h 29m | 45h 30m | +1m | [Audible Stormlight series](https://www.audible.com/series/The-Stormlight-Archive-Audiobooks/B006K1RP8I) |
| Words of Radiance | 48h 15m | 48h 15m | no difference | [Audible Stormlight series](https://www.audible.com/series/The-Stormlight-Archive-Audiobooks/B006K1RP8I) |
| Oathbringer | 55h 05m | 55h 24m | +19m | [UK recording catalogue](https://thebookmeadow.co.uk/authors/brandon-sanderson/audiobooks/) |
| Shadows of Self | 12h 37m | 12h 57m | +20m | [Mistborn edition comparison](https://readvslisten.com/series/mistborn-audiobook-vs-book) |
| The Bands of Mourning | 14h 41m | 15h 01m | +20m | [Mistborn edition comparison](https://readvslisten.com/series/mistborn-audiobook-vs-book) |
| Tress of the Emerald Sea | 12h 27m | 12h 31m | +4m | [UK recording catalogue](https://thebookmeadow.co.uk/authors/brandon-sanderson/audiobooks/) |
| The Sunlit Man | 10h 55m | 11h 11m | +16m | [UK recording catalogue](https://thebookmeadow.co.uk/authors/brandon-sanderson/audiobooks/) |

The Audible Stormlight series page also lists official English-language runtimes for several editions, including The Way of Kings (45h 30m), Words of Radiance (48h 15m), Rhythm of War (57h 26m), and Wind and Truth (62h 48m). Some other Audible editions on the same page have slightly different runtimes; the longest complete eligible recording must be established by exact product identity.

Macmillan's current product pages confirm that both The Fires of December and Isles of the Emberdark have English digital-audio editions, but the pages surfaced in this pass do not establish the running time. Their current catalog runtimes remain unverified pending exact retailer/publisher audio listings.

The current catalogue's runtime is not assumed to be wrong simply because a candidate is longer. The candidate must be verified as a complete, unabridged audiobook of the same work, in English, and its runtime must be tied to a specific recording/listing.

## Scope and modeling cautions

1. **White Sand:** the current record groups Volumes 1–3 and the omnibus. A 496-page 2024 omnibus trade paperback (ISBN 9781524122584) is now identified. The audit must compare the aggregate original-volume pagination with legitimate complete omnibus editions without mixing the work's publication-date decision with its length decision. Its current 14-hour audio value must also be checked to determine whether it refers to a dramatized adaptation rather than a complete text audiobook. The eventual display may require a work-level/edition-level decision.
2. **Grouped short works:** the combined “Elsecaller & King Lopen” record must not be assigned an unsupported combined measurement. Confirm whether each work has an independent print/audiobook edition and how the combined record should be modeled.
3. **Arcanum Unbounded stories and essays:** do not assign the entire anthology's page count or audiobook runtime to each contained work. Only use an independently published edition or an identifiable separately indexed track/section measurement; otherwise mark the individual work's measurement unresolved or flag a collection-containment modeling requirement.
4. **GraphicAudio and adaptations:** treat dramatized/adapted productions separately from complete text audiobooks. Do not select a dramatization's duration as the audiobook runtime unless the maintainer explicitly changes the policy.
5. **International editions:** current audit scope is English-language editions. Do not mix translations or silently compare page counts across languages.

## 35-record coverage register

The source audit covers all 35 records in the current catalog. This register is updated after the easy-record and deep-research passes. Candidate evidence is not automatically a final maximum: a record remains open where other eligible editions have not been ruled out or where the catalog's existing source cannot be verified.

| Catalog record | Current page-count evidence | Audiobook evidence / disposition |
|---|---|---|
| Warbreaker | 688-page publisher edition candidate | Audible unabridged listing 24h56; matches catalog |
| The Way of Kings | 1,280-page publisher edition candidate | Audible candidate 45h30 vs catalog 45h29 |
| Words of Radiance | 1,328-page publisher edition candidate | Audible unabridged 48h15; matches catalog |
| Mistborn: The Final Empire | 672-page Gollancz edition candidate | UK unabridged 24h59 vs catalog 24h39 |
| The Well of Ascension | 781-page Gollancz edition candidate | UK unabridged 29h17 vs catalog 29h02 |
| The Hero of Ages | 784-page Macmillan/Tor edition candidate | UK unabridged 27h45 vs catalog 27h25 |
| Mistborn: Secret History | 240-page Macmillan edition candidate | Maintainer-supplied Audible anthology chapter transcription: 5h55m20s story-only (+2m42s postscript); longer than 5h29 standalone candidate. Exact Audible edition identity pending. |
| The Eleventh Metal | 40-page standalone digital candidate; anthology extent 22 pages | Maintainer-supplied Audible chapter transcription: 45m16s story-only (+1m25s postscript); catalog 50m remains longer and unresolved. |
| The Scadrian System Essay | 4-page extent in identified Arcanum Unbounded edition | No independent or isolated complete audio duration verified |
| The Taldain System Essay | 4-page extent in identified Arcanum Unbounded edition | No independent or isolated complete audio duration verified |
| White Sand (Vols. 1–3 / Omnibus) | 496-page omnibus; original volumes total 480 pages | No eligible complete-text audiobook found; dramatized adaptation excluded |
| Elantris | 656-page publisher edition candidate | Audible unabridged 28h42 vs catalog 28h06 |
| The Hope of Elantris | 24-page extent in identified Arcanum Unbounded edition | Maintainer-supplied Audible chapter transcription: 45m46s story-only (+2m32s postscript); catalog 52m remains longer and unresolved. |
| The Selish System Essay | 4-page extent in identified Arcanum Unbounded edition | No independent or isolated complete audio duration verified |
| The Emperor's Soul | 192-page standalone edition candidate | Maintainer-supplied Audible chapter transcription: 3h54m03s story-only (+3m51s postscript), corroborating catalog 3h54. Competing 4h30 listing needs edition identity reconciliation. |
| The Threnodite System Essay | 4-page extent in identified Arcanum Unbounded edition | No independent or isolated complete audio duration verified |
| Shadows for Silence in the Forests of Hell | 89-page standalone ebook candidate | Maintainer-supplied Audible chapter transcription: 2h07m01s story-only (+2m32s postscript); catalog 2h20 remains longer and unresolved. |
| The Rosharan System Essay | 4-page extent in identified Arcanum Unbounded edition | No independent or isolated complete audio duration verified |
| Elsecaller & King Lopen the First of Alethkar | 115-page paired print edition / 117-page digital edition | Distinct stories grouped in catalog; no eligible audio verified |
| Edgedancer | 272-page standalone hardcover candidate | Maintainer-supplied Arcanum Audible chapter transcription: 5h02m59s story-only (+2m53s postscript); standalone 6h24 candidate/catalog 6h26 remain longer. |
| Oathbringer | 1,248-page publisher edition candidate | UK unabridged 55h24 vs catalog 55h05 |
| Dawnshard | 304-page publisher edition candidate | Google Play unabridged 7h10; Audible 7h05; catalog matches longer listing |
| Rhythm of War | 1,232-page publisher edition candidate | Audible unabridged 57h26; matches catalog |
| Wind and Truth | 1,408-page publisher edition candidate | Audible unabridged 62h48; matches catalog |
| The Alloy of Law | 416-page publisher edition candidate | Audible unabridged 10h48; matches catalog |
| Allomancer Jak and the Pits of Eltania | 40-page standalone digital candidate; anthology extent 22 pages | Maintainer-supplied Audible chapter transcription: 45m57s story-only (+2m03s postscript); catalog 1h18 remains longer and unresolved. |
| Shadows of Self | 464-page publisher edition candidate | UK unabridged 12h57 vs catalog 12h37 |
| The Bands of Mourning | 528-page publisher edition candidate | UK unabridged 15h01 vs catalog 14h41 |
| The Lost Metal | 784-page 2024 Macmillan/Tor edition candidate | Audible unabridged 18h46; matches catalog |
| Tress of the Emerald Sea | 384-page publisher edition candidate | UK recording candidate 12h31 vs catalog 12h27 |
| Yumi and the Nightmare Painter | 384-page publisher edition candidate | Audible unabridged 14h43 vs catalog 14h53; catalog remains longer pending source verification |
| The Fires of December | 384-page publisher listing vs secondary 452-page listing; conflict unresolved | Audible unabridged 12h42; matches catalog |
| The Sunlit Man | 400-page publisher edition candidate | Google Play unabridged 11h11 vs catalog 10h55 |
| The Drominad System Essay | 4-page extent in identified Arcanum Unbounded edition | No independent or isolated complete audio duration verified |
| Isles of the Emberdark | 416-page publisher listing vs secondary 465-page listing; conflict unresolved | Audible and Google Play unabridged 16h53; matches catalog |


## Next research actions

1. Continue publisher/ISBN enumeration for every record, prioritizing records where official pages already show multiple page counts.
2. Verify each page-count candidate against the precise format/ISBN and seek credible higher-count English editions, including UK and expanded/special editions.
3. Resolve audiobook candidates against exact Audible/publisher listings, including US/UK recordings and narrator/edition identity.
4. Audit the short stories, essays, graphic novel, and grouped records for anthology/collection/adaptation traps.
5. Produce a final per-record maximum, selected edition, identifier, direct source, competing candidates, confidence, and unresolved note.
6. Only after maintainer review, open a separate catalog-correction issue. No changes to catalog data are authorized by this audit.

## Initial source index

- [Macmillan / Tor: Elantris 656-page edition](https://us.macmillan.com/books/9780765350374/elantris/)
- [Macmillan / Tor: Elantris anniversary edition, 592 pages](https://us.macmillan.com/books/9780765383105/elantris/)
- [Macmillan / Tor: Warbreaker 688-page edition](https://us.macmillan.com/books/9780765360038/warbreaker/)
- [Macmillan / Tor: The Way of Kings, 1,280 pages](https://us.macmillan.com/books/9780765365279/thewayofkings/)
- [Macmillan / Tor: Words of Radiance, 1,328 pages](https://us.macmillan.com/books/9780765365286/wordsofradiance/)
- [Macmillan / Tor: Oathbringer, 1,248 pages](https://us.macmillan.com/books/9780765399830/oathbringer/)
- [Macmillan / Tor: Rhythm of War, 1,232 pages](https://us.macmillan.com/books/9780765326386/rhythmofwar/)
- [Macmillan / Tor: Wind and Truth, 1,408 pages](https://us.macmillan.com/books/9781250319227/windandtruth/)
- [Macmillan / Tor: The Well of Ascension, 640 pages](https://us.macmillan.com/books/9781250868299/thewellofascension/)
- [Macmillan / Tor: The Hero of Ages, 784 pages](https://us.macmillan.com/books/9781250868312/theheroofages/)
- [Macmillan / Tor: Mistborn: Secret History, 240-page edition](https://us.macmillan.com/books/9781250859143/mistbornsecrethistory/)
- [Macmillan / Tor: The Fires of December, 384 pages](https://us.macmillan.com/books/9781250462657/thefiresofdecember/)
- [Macmillan / Tor: Isles of the Emberdark, 416 pages](https://us.macmillan.com/books/9781250415400/islesoftheemberdark/)
- [Macmillan / Tor: Arcanum Unbounded, 672 pages](https://us.macmillan.com/books/9781250390141/arcanumunboundedthecosmerecollection/)
- [Dynamite: White Sand Omnibus, 496 pages](https://dynamite.com/WHITE-SAND-OMNIBUS-TRADE-PAPERBACK/)
- [Simon & Schuster: White Sand Omnibus, ISBN 9781524122584, 496 pages](https://www.simonandschuster.com/books/Brandon-Sandersons-White-Sand-Omnibus/Brandon-Sanderson/9781524122584)
- [Audible: Stormlight Archive audiobook series](https://www.audible.com/series/The-Stormlight-Archive-Audiobooks/B006K1RP8I)
- [UK audiobook recording comparison](https://thebookmeadow.co.uk/authors/brandon-sanderson/audiobooks/)
- [Mistborn edition/runtime comparison](https://readvslisten.com/series/mistborn-audiobook-vs-book)



## Easy-record verification pass — 2026-12-07

This pass prioritizes records with direct publisher pagination and direct retailer/publisher audiobook metadata. The findings below are stronger than discovery leads, but remain edition-bounded: they do not automatically establish the global maximum until other eligible English-language editions have been ruled out.

### Directly corroborated audiobook evidence

| Work | Current catalog runtime | Direct listing evidence | Audit note |
|---|---:|---|---|
| Warbreaker | 24h 56m | Audible lists Alyssa Bresnahan, English, unabridged, 24h 56m: https://www.audible.com/ep/transporting-sci-fi?language=en_US | Matches catalog; no longer eligible recording identified in this pass. |
| Edgedancer | 6h 26m | Audible lists Kate Reading, English, unabridged, 6h 24m: https://www.audible.com/series/The-Stormlight-Archive-Audiobooks/B006K1RP8I | Current catalog is 2m longer than this official listing; retain as candidate pending exact source for the current value / alternative edition. |
| Dawnshard | 7h 10m | Google Play lists RB Media, Kate Reading and Michael Kramer, unabridged, 7h 10m: https://play.google.com/store/audiobooks/details/Dawnshard?hl=en_US&id=AQAAAEAC6kqqWM ; Audible lists 7h 05m: https://www.audible.com/author/Brandon-Sanderson/B001IGFHW6 | Google Play listing is the longer direct product listing found; supports current catalog value, but preserve the five-minute edition/listing discrepancy. |
| Rhythm of War | 57h 26m | Audible Stormlight series listing and Apple Books-derived runtime comparison: https://www.audible.com/series/The-Stormlight-Archive-Audiobooks/B006K1RP8I and https://playlisttime.com/audiobook-length/rhythm-of-war/ | Matches catalog; runtime candidate directly corroborated. |
| The Alloy of Law | 10h 48m | Audible lists Michael Kramer, unabridged, 10h 48m: https://www.audible.com/search?searchAuthor=Brandon | Matches catalog; no longer eligible recording identified in this pass. |
| The Lost Metal | 18h 46m | Audible lists Michael Kramer, English, unabridged, 18h 46m: https://www.audible.com/series/The-Mistborn-Saga-Audiobooks/B006K1P698 | Matches catalog. |

### New publisher pagination evidence and corrections to candidate comparisons

| Work | Edition-specific pages | Edition identifier | Source | Audit note |
|---|---:|---|---|---|
| Edgedancer | 272 | ISBN 9781250166548 | https://us.macmillan.com/books/9781250166548/edgedancer/ | Standalone hardcover pagination; do not substitute Arcanum Unbounded's full collection pagination for this individual work. |
| Dawnshard | 304 | ISBN 9781250850553 | https://us.macmillan.com/books/9781250850553/dawnshard/ | Confirms the existing publisher candidate. |
| Rhythm of War | 1,232 | ISBN 9780765326386 | https://us.macmillan.com/books/9780765326386/rhythmofwar/ | Confirms the existing publisher candidate. |
| The Lost Metal | 784 | ISBN 9780765391216 | https://us.macmillan.com/books/9780765391216/thelostmetal/ | Important newly found edition: Macmillan lists 784 pages for a 2024 edition, exceeding the 528-page 2022 edition (ISBN 9780765391193). This becomes the leading publisher pagination candidate, subject to broader edition verification. |
| Warbreaker | 560 | ISBN 9781250430694 | https://us.macmillan.com/books/9781250430694/warbreaker/ | A 2026 publisher edition; lower than the previously identified 688-page edition, so it does not displace the current page-count candidate. |

### Pass disposition

- Six audiobook records received direct listing checks in this pass. Four match the catalog exactly (Warbreaker, Rhythm of War, The Alloy of Law, The Lost Metal); Edgedancer's catalog value exceeds the Audible listing by two minutes; Dawnshard has a five-minute discrepancy between Audible and Google Play, with Google Play matching the catalog.
- Four additional publisher page-count checks were made. The key discovery is the 784-page 2024 edition of The Lost Metal, which supersedes the earlier 528-page candidate for maximum-selection purposes unless a still longer eligible edition is found.
- These are not yet declared final maxima. The next easy pass should complete edition cross-checks for the remaining standalone novels/novellas and seek direct product listings for the audiobook records still lacking exact runtime evidence. Anthology-contained shorts, grouped works, White Sand, and any adaptation-dependent records remain reserved for the deep-research pass.
- No changes have been made to `src/data/books.json`.


## Easy-record verification pass 2 — additional audiobook checks (2026-12-07)

This pass checked remaining straightforward standalone titles against exact English-language audiobook listings. Direct Audible/Google Play listings are preferred; where the longer UK Audible edition is surfaced through a specialist edition comparison, that evidence is retained as corroborated secondary evidence rather than misrepresented as a publisher source.

| Work | Current catalog | Longer/verified listing | Source and disposition |
|---|---:|---:|---|
| Elantris | 28h 06m | 28h 42m | Audible lists the English unabridged Tenth Anniversary Special Edition, narrated by Jack Garrett, at 28h 42m: https://www.audible.com/ep/EPS2019-Sci?language=en_US . Longer candidate than catalog. |
| The Well of Ascension | 29h 02m | 29h 17m | UK Gollancz / Audible UK listing is reported as unabridged, Michael Kramer, 29h 17m; US Macmillan/Audible is 28h 56m: https://readvslisten.com/verdicts/the-well-of-ascension-audiobook-vs-book . The UK edition is the current longest credible candidate. |
| The Hero of Ages | 27h 25m | 27h 45m | Audible lists English unabridged Michael Kramer recording at 27h 45m: https://www.audible.com/search/ref%3Dsr_ab_1_1_1?qid=1346045460&searchAuthor=Brandon+Sanderson&sr=1-1 . Longer than catalog. |
| The Bands of Mourning | 14h 41m | 15h 01m | Specialist edition comparison identifies UK Gollancz / Audible UK as unabridged, Michael Kramer, 15h 01m; US Macmillan/Audible is 14h 41m: https://readvslisten.com/verdicts/the-bands-of-mourning-audiobook-vs-book . UK edition is the current longest candidate. |
| Yumi and the Nightmare Painter | 14h 53m | 14h 43m | Audible lists the English unabridged Kate Reading / Michael Kramer recording at 14h 43m: https://www.audible.com/search?advsearchKeywords=Brandon+Sanderson . The catalog is already 10m longer; do not reduce it based on this shorter listing. The 11h 12m full-cast dramatized adaptation is excluded under current policy. |
| The Sunlit Man | 10h 55m | 11h 11m | Google Play lists Dragonsteel, William DeMeritt, unabridged, 11h 11m: https://play.google.com/store/audiobooks/details/The_Sunlit_Man_A_Cosmere_Novel?hl=en_US&id=AQAAAEBiz0yPPM . Longer than catalog. |
| The Fires of December | 12h 42m | 12h 42m | Audible lists Michael Kramer, English, unabridged, 12h 42m: https://www.audible.com/topic/audiobooks-fires . Matches catalog. |
| Isles of the Emberdark | 16h 53m | 16h 53m | Audible lists Kaleo Griffith and Jennifer Jill Araya, English, unabridged, 16h 53m: https://www.audible.com/search?searchNarrator=Kaleo+Griffith ; Google Play independently lists 16h 53m unabridged: https://play.google.com/store/audiobooks/details/Isles_of_the_Emberdark_A_Cosmere_Novel?hl=en&id=AQAAAEBK1CqUcM . Matches catalog. |

### Updated easy-pass findings

- Longer audiobook candidates now directly identified for Elantris (28h 42m), The Well of Ascension (29h 17m), The Hero of Ages (27h 45m), The Bands of Mourning (15h 01m), and The Sunlit Man (11h 11m).
- The catalog's Yumi runtime (14h 53m) is longer than the Audible unabridged listing (14h 43m); current value remains the higher candidate until its source is verified or a still-longer eligible recording is found. Dramatized adaptation excluded.
- The Fires of December and Isles of the Emberdark audiobook values match exact Audible listings; Isles is also independently corroborated by Google Play.
- The Well of Ascension and The Bands of Mourning demonstrate a consistent UK-vs-US runtime split. The longer UK unabridged listing is the relevant candidate under the max-edition policy; retain exact regional recording metadata.
- This pass is runtime research only; it does not establish final global maxima across every English-language recording. Page-count cross-checks and the remaining short/grouped records are still open.
- No changes have been made to `src/data/books.json`.


## Deep-research pass — collections, short fiction, grouped works, and adaptations (2026-12-07)

This pass focused on the records that cannot safely be measured by treating every catalog row as a conventional standalone novel. The source evidence below is bibliographic/format metadata only. No plot, character, or lore material from the consulted sources is included in this audit.

### Arcanum Unbounded: individual page extents and audio eligibility

The 2016 English hardcover edition of *Arcanum Unbounded: The Cosmere Collection* (ISBN 9780765391162) has a table of contents with page starts for each included work. Those page boundaries permit edition-specific extents for individual stories and system essays; the 672-page anthology total must not be assigned to any individual item. The edition's contents begin at the following page numbers: The Selish System 15; The Emperor's Soul 19; The Hope of Elantris 125; The Scadrian System 149; The Eleventh Metal 153; Allomancer Jak 175; Mistborn: Secret History 197; The Taldain System 367; White Sand 371; The Threnodite System 415; Shadows for Silence 419; The Drominad System 475; Sixth of the Dusk 479; The Rosharan System 533; Edgedancer 537. Source: https://openlibrary.org/works/OL17770504W/Arcanum_Unbounded

| Catalog item | Page evidence | Audio evidence | Disposition |
|---|---|---|---|
| The Hope of Elantris | 24 pages in the cited anthology edition (pp. 125–148); no independently paginated print edition verified in this pass. | The only separately catalogued recording found is a 39-minute abridged GraphicAudio recording: https://meta.audiosilo.app/works/the-hope-of-elantris . | Do not select the abridged recording. Current 52-minute value has no eligible recording evidence yet; runtime unresolved. The 24-page anthology extent is a candidate, not a global maximum. |
| The Eleventh Metal | 40-page standalone digital edition is listed in edition catalogues; anthology extent is 22 pages (pp. 153–174): https://app.thestorygraph.com/books/25696f2b-6c87-4960-8cd4-fc77b3897546/editions and https://openlibrary.org/works/OL17770504W/Arcanum_Unbounded . | The Arcanum audio recording is reported as a 46-minute English recording; the separately reported 40-minute GraphicAudio production is an adaptation: https://coppermind.net/wiki/Bibliography/Audiobooks . | 40-page digital edition is the leading pagination candidate; current 50-minute runtime is not corroborated by the 46-minute complete anthology recording and remains unresolved pending exact track-level source verification. |
| Allomancer Jak and the Pits of Eltania | 40-page standalone digital edition is listed; anthology extent is 22 pages (pp. 175–196): https://app.thestorygraph.com/books/25696f2b-6c87-4960-8cd4-fc77b3897546/editions and https://openlibrary.org/works/OL17770504W/Arcanum_Unbounded . | A 48-minute Macmillan Audio anthology recording is listed; a separate 39-minute GraphicAudio adaptation is also listed: https://app.thestorygraph.com/books/25696f2b-6c87-4960-8cd4-fc77b3897546/editions and https://mistbornaudio.com/allomancer-jak-and-the-pits-of-eltania-201611242153/ . | 40-page digital edition is the leading pagination candidate. Current 1h18 runtime is not supported by the 48-minute complete-text anthology recording; mark unresolved until current source is identified. |
| The Scadrian System Essay | 4 pages in the cited anthology edition (pp. 149–152). | No separate complete audiobook recording verified; anthology audio chapter/track duration not yet isolated. | Candidate 4-page anthology extent; runtime unresolved. |
| The Taldain System Essay | 4 pages in the cited anthology edition (pp. 367–370). | No separate complete audiobook recording verified; anthology audio chapter/track duration not yet isolated. | Candidate 4-page anthology extent; runtime unresolved. |
| The Selish System Essay | 4 pages in the cited anthology edition (pp. 15–18). | No separate complete audiobook recording verified; anthology audio chapter/track duration not yet isolated. | Candidate 4-page anthology extent; runtime unresolved. |
| The Threnodite System Essay | 4 pages in the cited anthology edition (pp. 415–418). | No separate complete audiobook recording verified; anthology audio chapter/track duration not yet isolated. | Candidate 4-page anthology extent; runtime unresolved. |
| The Rosharan System Essay | 4 pages in the cited anthology edition (pp. 533–536). | No separate complete audiobook recording verified; anthology audio chapter/track duration not yet isolated. | Candidate 4-page anthology extent; runtime unresolved. |
| The Drominad System Essay | 4 pages in the cited anthology edition (pp. 475–478). | No separate complete audiobook recording verified; anthology audio chapter/track duration not yet isolated. | Candidate 4-page anthology extent; runtime unresolved. |

The publisher describes the anthology as nine stories plus system essays, with several stories having been published individually elsewhere. The anthology audiobook is 22h31 overall and must not be assigned wholesale to each contained work: https://us.macmillan.com/books/9781427280633/arcanumunboundedthecosmerecollection/ and https://play.google.com/store/audiobooks/details?id=AQAAAEAGvDj8LM . Individual chapter boundaries are discoverable, but the precise complete-track durations for several included works still need reliable track-level extraction.

### Other short fiction with independently identifiable editions

| Work | Page evidence | Audio evidence | Disposition |
|---|---|---|---|
| The Emperor's Soul | The 2022 Tachyon 10th-anniversary paperback is listed at 192 pages (ISBN 9781616964023); the 2025 Dragonsteel paperback is 184 pages (ISBN 9781938570605), and the original Tachyon paperback is 175 pages (ISBN 9781616960926): https://speculativentory.com/works/the-emperors-s-soul . The 192-page edition is the current largest identified. | Gollancz/Recorded Books Angela Lin recording is listed as English, unabridged, 4h30; the 2012 Recorded Books version is 3h56 and the GraphicAudio full-cast version is 3h31: https://meta.audiosilo.app/works/the-emperors-soul . | 192 pages / 4h30 are the leading candidates; compare further English editions before finalizing. Current catalog audio (3h54) is shorter than the 4h30 unabridged recording. |
| Shadows for Silence in the Forests of Hell | Standalone Dragonsteel ebook is 89 pages (ISBN 9781938570087): https://books.apple.com/us/book/shadows-for-silence-in-the-forests-of-hell/id973606789 . | Audible Studios on Brilliance Audio / Kate Reading edition is listed as English, 2h09: https://app.thestorygraph.com/books/5425f1a2-e9ef-4a57-8bae-af663ca55780 . | 89 pages is the strongest standalone pagination candidate found. Current 2h20 exceeds the identified unabridged audio listing; runtime unresolved until current value's source is verified. |
| Mistborn: Secret History | Macmillan publisher candidate remains 240 pages (ISBN 9781250859143); UK Gollancz hardcover edition is 176 pages: https://us.macmillan.com/books/9781250859143/mistbornsecrethistory/ and https://readvslisten.com/verdicts/mistborn-secret-history-audiobook-vs-book . | Audible UK lists Michael Kramer, English, unabridged, 5h29: https://www.audible.co.uk/search/ref%3Dmn_anon-h_tseft?advsearchKeywords=Mistborn&author_author=Brandon+Sanderson . | 240 pages is the leading pagination candidate. Catalog audio 5h30 is one minute longer than the exact Audible listing; do not overwrite without verifying the catalog's current source. |

### White Sand: complete omnibus versus audio adaptation

- Dynamite's official 2024 omnibus trade paperback (ISBN 9781524122584) is 496 pages and explicitly collects all three volumes: https://dynamite.com/WHITE-SAND-OMNIBUS-TRADE-PAPERBACK/ . Simon & Schuster's distribution listing independently confirms the same ISBN and 496 pages: https://www.simonandschuster.net/books/Brandon-Sandersons-White-Sand-Omnibus/Brandon-Sanderson/9781524122584 .
- The hardcover omnibus (ISBN 9781524122577) is also catalogued at 496 pages: https://openlibrary.org/books/OL47291859M/Brandon_Sanderson%27s_White_Sand_Omnibus . The three original volumes are each listed at 160 pages, totalling 480 pages; the 496-page omnibus remains the higher candidate. Dynamite's official Volume 1 listing confirms 160 pages: https://dynamite.com/brandon-sanderson-s-white-sand-vol-1/ .
- The 504-page count reported by the Grand Comics Database for the hardcover appears to be a different physical-page counting convention; publisher pagination consistently reports 496. Use the publisher's declared extent for the display metric unless maintainers explicitly prefer physical leaf/page-count methodology.
- **Audio-adaptation exception (approved 2026-12-07):** Because no conventional narrated audiobook edition of the complete graphic novel was identified, include the complete GraphicAudio production as a separately typed **dramatized audio-adaptation runtime**, not as a standard audiobook runtime. GraphicAudio's official [White Sand Series Set](https://www.graphicaudio.net/white-sand-series-set.html) identifies a full-cast production containing all three volumes and gives an approximate total running time of 15 hours; the three official volume listings are each approximately five hours. The exact **15h41m** complete-set runtime is independently listed by [The StoryGraph](https://app.thestorygraph.com/books/21f2e690-1cd9-441f-9d47-f7bc4a4ad684/editions) and [Storytel](https://www.storytel.com/de/series/white-sand-54232), both identifying GraphicAudio and the three-volume set. Treat 15h41m as the leading complete adaptation-runtime candidate, with confidence qualified because the exact combined duration is corroborated by secondary catalogues rather than stated on the official set page.
- The Arcanum Unbounded audio only contains an excerpt and remains ineligible as a complete-work duration. Keep the current catalog's 14h value flagged for review: it is not supported as a conventional audiobook runtime, and it does not match the best identified adaptation candidate. Do not overwrite the catalog's generic duration field until the target model defines distinct duration types.

### Grouped Stormlight Lost Tales record: Elsecaller / King Lopen

- Dragonsteel's official Stormlight series page identifies *Elsecaller* and *King Lopen: The First of Alethkar* as two distinct stories from the 2024 Story Deck, written with different collaborators: https://www.brandonsanderson.com/pages/the-stormlight-archive-series .
- The paired print edition is a double-feature hardcover (ISBN 9781938570575), catalogued at 115 pages; the paired digital edition is catalogued at 117 pages (ISBN 9781938570650): https://app.thestorygraph.com/series-collections/330 . Community bibliographic references split the print extent into 48 pages for *Elsecaller* and 67 pages for *King Lopen*: https://coppermind.net/wiki/Elsecaller_%28short_story%29 and https://coppermind.net/wiki/King_Lopen_the_First_of_Alethkar .
- The record currently groups both stories. A combined 115-page print edition is a defensible measurement for the combined catalog record, but the stories are distinct works and should ideally become separate records if the catalog intends work-level measurements. No complete English audiobook recording was verified for either story; the existing 1h30 value remains unresolved.

### Deep-pass conclusions and remaining unresolved points

1. *White Sand* has a defensible 496-page omnibus candidate and a complete 15h41m GraphicAudio dramatized-adaptation candidate. Include the adaptation in a separate duration type; do not label it as a standard audiobook runtime.
2. *Elsecaller* and *King Lopen* are distinct works bundled in one double-feature edition. The combined print extent is 115 pages (117 digital); current grouped record semantics should be reviewed before any catalog correction. Audio remains unresolved.
3. Several short works have independent digital editions or identifiable anthology page spans. The current runtime values for The Hope of Elantris, The Eleventh Metal, Allomancer Jak, Shadows for Silence, and Mistborn: Secret History do not all match the longest clearly identified complete recording; each is left unresolved pending source verification rather than automatically replaced.
4. *The Emperor's Soul* has strong candidates of 192 pages and 4h30 unabridged audio, both exceeding the current catalog values.
5. The six system essays have edition-specific 4-page extents in the identified Arcanum Unbounded edition, but no independent audiobook recordings or individually isolated track durations have been verified.
6. No spoiler-bearing source text or plot information has been copied into this report or issue comments. No changes have been made to `src/data/books.json`.


## Cross-market pagination challenge — Mistborn editions (2026-12-07)

A focused UK-edition check shows that the largest publisher-listed page count is not always the US publisher candidate. These are English-language editions and therefore in scope.

| Work | Edition-specific pagination | Identifier / source | Comparison |
|---|---:|---|---|
| Mistborn: The Final Empire (UK title: *Mistborn*) | 672 pages | Gollancz ISBN 9780575089914: https://thecleevebookshop.co.uk/products/9780575089914 | Exceeds the 544-page Macmillan/Tor candidate. Strong UK publisher-edition candidate for maximum. |
| The Well of Ascension | 781 pages | Gollancz ISBN 9780575089938; confirmed by Open British National Bibliography: https://obnb.uk/p15361631-the-well-of-ascension | Exceeds the previously logged 640-page Macmillan candidate. Strong maximum candidate. |
| The Hero of Ages | 768 pages | Gollancz ISBN 9780575089945: https://www.londonreviewbookshop.co.uk/stock/the-hero-of-ages-mistborn-book-three-brandon-sanderson | Below the 784-page Macmillan/Tor candidate already identified; does not displace it. |
| The Alloy of Law | 416 pages | Macmillan/Tor ISBN 9780765368546: https://us.macmillan.com/books/9780765368546/thealloyoflaw/ | Exceeds the 336-page Gollancz candidate. |
| Shadows of Self | 464 pages | Macmillan/Tor ISBN 9780765378569: https://us.macmillan.com/books/9780765378569/shadowsofself/ | Exceeds the 384-page Gollancz candidate. |
| The Bands of Mourning | 528 pages | Macmillan/Tor ISBN 9780765378583: https://us.macmillan.com/books/9780765378583/thebandsofmourning/ | Exceeds the 448-page Gollancz candidate. |
| The Lost Metal | 784 pages | Macmillan/Tor ISBN 9780765391216: https://us.macmillan.com/books/9780765391216/thelostmetal/ | 2024 edition exceeds the 528-page 2022 edition and the 528-page UK paperback candidate. |

The pagination comparisons reinforce that we must compare actual English-language editions across markets rather than treating one publisher's edition as representative. These remain leading maxima candidates, not a claim that every possible English edition has been exhaustively enumerated.


## Maintainer-supplied Audible chapter-runtime evidence — 2026-12-07

**Evidence provenance:** The maintainer supplied a transcription of chapter/section runtimes visible in screenshots of the Audible edition [*Arcanum Unbounded: The Cosmere Collection*](https://www.audible.com/pd/B01K5Q6VWO) (Audible product ID **B01K5Q6VWO**). Audible's product page identifies it as an English-language, unabridged audiobook, narrated by Michael Kramer and Kate Reading, with a complete collection length of 22h31 and release date 2016-11-22: https://www.audible.com/pd/B01K5Q6VWO . The supplied chapter transcription is therefore tied to a reproducible product page; exact screenshot files are not attached. Story durations and postscripts remain itemized separately. Per the maintainer's runtime convention, the duration used for comparison with catalog audiobook lengths is **story plus postscript**.

### Story/novella section runtimes (postscript included in comparison value)

| Work / section | Story runtime | Postscript | Story + postscript | Audit interpretation |
|---|---:|---:|---:|---|
| The Emperor's Soul | 3h 54m 03s | 3m 51s | 3h 57m 54s | Combined duration is 3h57m54s, exceeding the current 3h54 catalog value; the separate 4h30 unabridged candidate remains longer and unresolved. |
| The Hope of Elantris | 45m 46s | 2m 32s | 48m 18s | Complete anthology story segment plus postscript is 48m18s; below catalog 52m. |
| The Eleventh Metal | 45m 16s | 1m 25s | 46m 41s | Complete anthology story segment plus postscript is 46m41s; replaces the earlier approximate discovery lead with exact section timing. |
| Allomancer Jak and the Pits of Eltania | 45m 57s | 2m 03s | 48m 00s | Complete anthology story segment plus postscript is 48m00s; catalog 1h18 remains unsupported by this evidence and requires source identification. |
| Mistborn: Secret History | 5h 55m 20s | 2m 42s | 5h 58m 02s | Full story segment spans two supplied screenshots and includes the epilogue. Longer than the previously identified 5h29 standalone Audible UK candidate; leading longest-recording candidate. |
| White Sand (excerpt) | 53m 24s | 2m 34s | 55m 58s | Explicitly an excerpt only; not eligible as a complete runtime for the grouped White Sand work. |
| Shadows for Silence in the Forests of Hell | 2h 07m 01s | 2m 32s | 2h 09m 33s | Complete anthology story segment plus postscript is 2h09m33s; slightly longer than the earlier 2h09 secondary listing, but below catalog 2h20. |
| Sixth of the Dusk | 2h 00m 22s | 2m 39s | 2h 03m 01s | Complete story segment candidate. This title is not currently a standalone record in the 35-record catalog scope; flag as a potential catalog coverage gap, not as an automatic addition. |
| Edgedancer | 5h 02m 59s | 2m 53s | 5h 05m 52s | Complete anthology story segment plus postscript is 5h05m52s; shorter than the 6h24 standalone audiobook candidate and the catalog's 6h26. |

The **Story + postscript** column is the governing audiobook-length comparison value for this audit, consistent with the convention used for other catalog audiobook lengths. Retain the story-only and postscript components as separate evidence fields, but compare the combined duration against catalog values. Do not include the anthology's separate preface or system-introduction tracks in an individual work's runtime.

### System introductions and preface (separate from story and essay records)

| Audible section | Runtime |
|---|---:|
| Preface | 4m 53s |
| The Selish System introduction | 4m 12s |
| The Scadrian System introduction | 4m 16s |
| The Taldain System introduction | 3m 15s |
| The Threnodite System introduction | 3m 34s |
| The Drominad System introduction | 2m 29s |
| The Rosharan System introduction | 4m 32s |

The six short system-introduction tracks are not automatically the same thing as the six system-essay catalog records. Keep the Audible track taxonomy distinct from the catalog's essay entries until the exact chapter labels/content boundaries are reconciled. The six introductions total 22m18s; with the 4m53s preface, front matter totals 27m11s.

### Arithmetic checks across the supplied transcription

- Nine story/novella sections (including the White Sand excerpt and Sixth of the Dusk) total **22h 10m 08s**, excluding postscripts.
- The nine associated postscripts total **23m 11s**.
- Story sections plus postscripts total **22h 33m 19s**.
- The six system introductions total **22m 18s**; with the preface, the front matter total is **27m 11s**.
- The supplied sections, postscripts, introductions, and preface total **23h 05m 23s**. This subtotal is a check of the transcription only; it is not asserted to equal the anthology audiobook's complete runtime because any remaining anthology material/track boundaries must be accounted for.

### Impact on current catalog candidates

- **Mistborn: Secret History:** update the candidate maximum from 5h29 to 5h58m02s (story plus postscript) based on the maintainer's direct chapter-level transcription. This is a complete-story candidate and appears longer than the previously identified standalone recording. The Audible product identity is now linked; retain the chapter transcription as maintainer-supplied evidence and verify full chapter coverage if further source evidence becomes available.
- **The Emperor's Soul:** 3h57m54s (story plus postscript) is the duration to compare against the catalog, but it does not displace the earlier 4h30 unabridged candidate if that listing is a complete eligible edition of the same work. Retain both leads until the Audible product identities, completeness, and edition boundaries are reconciled.
- **The Hope of Elantris, The Eleventh Metal, Allomancer Jak, Shadows for Silence, and Edgedancer:** replace the rough anthology runtime leads with these exact chapter-plus-postscript values for comparison: 48m18s, 46m41s, 48m00s, 2h09m33s, and 5h05m52s respectively. They are edition-specific evidence; do not overwrite catalog values automatically because the catalog values may represent another longer complete recording.
- **White Sand:** reinforces that the *Arcanum Unbounded* audio is an excerpt only and cannot establish the runtime for the complete three-volume/omnibus graphic novel.
- **Sixth of the Dusk:** appears as a complete story section in this audiobook but is absent as an individual record from the current 35-record scope. Record as a catalog completeness question for maintainer review.
- **System introductions:** do not conflate their 2–4 minute tracks with system essays currently represented as 15-minute entries. The latter require their own chapter/track identification.

**Coverage note:** Sixth of the Dusk appears in the supplied Audible collection as a complete story section but is not one of the current 35 catalog records. This is a potential catalog-completeness question for maintainer review; no new record is proposed in this audit.

No catalog values have been changed. This evidence is added to the audit report as a maintainer-supplied Audible chapter-runtime transcription pending exact edition metadata.
