# Internal audit: relocated free-text measurement notes

**Date:** 2026-12-12  
**Issue:** [#154 — Simplify the canonical catalog schema and retire legacy reading-path fields](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/154)  
**Purpose:** Preserve the free-text notes previously embedded in structured measurement entries while keeping the active reader-facing catalog limited to structured measurement and evidence metadata.

These notes are internal audit context, not reader-facing descriptions. Each entry retains its work ID, measurement type and array index, evidence identifier, source locator, and original audit date. The corresponding `notes` properties have been removed from `src/data/works.json`; no measurement values or structured provenance fields were changed.

## 1. `final-empire` — audio measurement

- **Original array index:** 0
- **Evidence ID:** 108-A04
- **Source:** https://readvslisten.com/series/mistborn-audiobook-vs-book
- **Original audit date:** 2026-12-10
- **Internal note:** The audit's selected 24h59 listing differs from the unexplained legacy duration; the legacy value is not retained as an alternative verified measurement.

## 2. `well-of-ascension` — audio measurement

- **Original array index:** 0
- **Evidence ID:** 108-A05
- **Source:** https://readvslisten.com/verdicts/the-well-of-ascension-audiobook-vs-book
- **Original audit date:** 2026-12-10
- **Internal note:** The selected 29h17 listing differs from the unexplained legacy duration; the legacy value is not retained as an alternative verified measurement.

## 3. `hero-of-ages` — audio measurement

- **Original array index:** 0
- **Evidence ID:** 108-A06
- **Source:** https://www.audible.com/search/ref%3Dsr_ab_1_1_1?qid=1346045460&searchAuthor=Brandon+Sanderson&sr=1-1
- **Original audit date:** 2026-12-10
- **Internal note:** The selected 27h45 listing differs from the unexplained legacy duration; the legacy value is not retained as an alternative verified measurement.

## 4. `secret-history` — audio measurement

- **Original array index:** 0
- **Evidence ID:** 108-A07
- **Source:** https://www.audible.com/pd/B01K5Q6VWO
- **Original audit date:** 2026-12-10
- **Internal note:** Maintainer-supplied anthology section transcription totals 5h58m02s including postscript; the unexplained legacy duration is not retained as an alternative verified measurement.

## 5. `white-sand` — audio measurement

- **Original array index:** 0
- **Evidence ID:** 108-AD01
- **Source:** https://www.graphicaudio.net/white-sand-series-set.html
- **Original audit date:** 2026-12-10
- **Internal note:** Official listing describes approximately 15 hours; 15h41 is the secondary-catalogue figure. Not a standard audiobook.

## 6. `hope-of-elantris` — audio measurement

- **Original array index:** 0
- **Evidence ID:** 108-A13
- **Source:** https://www.audible.com/pd/B01K5Q6VWO
- **Original audit date:** 2026-12-10
- **Internal note:** Maintainer-supplied anthology section transcription totals 48m18s including postscript; the unexplained legacy duration is not retained as an alternative verified measurement.

## 7. `shadows-for-silence` — audio measurement

- **Original array index:** 0
- **Evidence ID:** 108-A17
- **Source:** https://www.audible.com/pd/B01K5Q6VWO
- **Original audit date:** 2026-12-10
- **Internal note:** Maintainer-supplied anthology section transcription totals 2h09m33s including postscript; the unexplained legacy duration is not retained as an alternative verified measurement.

## 8. `elsecaller-lopen` — pages measurement

- **Original array index:** 0
- **Evidence ID:** 135-P01
- **Source:** https://www.dragonsteelbooks.com/products/elsecaller-king-lopen-story-deck-double-book
- **Original audit date:** 2026-12-11
- **Internal note:** Official publisher listing identifies the combined print volume as 144 pages. No standard audiobook runtime was found in the reviewed publisher/provider listings.

## 9. `allomancer-jak` — audio measurement

- **Original array index:** 0
- **Evidence ID:** 108-A26
- **Source:** https://www.audible.com/pd/B01K5Q6VWO
- **Original audit date:** 2026-12-10
- **Internal note:** Maintainer-supplied anthology section transcription totals 48m00s including postscript; the unexplained legacy duration is not retained as an alternative verified measurement.

## 10. `shadows-of-self` — audio measurement

- **Original array index:** 0
- **Evidence ID:** 108-A27
- **Source:** https://thebookmeadow.co.uk/authors/brandon-sanderson/audiobooks/
- **Original audit date:** 2026-12-10
- **Internal note:** The selected 12h57 listing differs from the unexplained legacy duration; the legacy value is not retained as an alternative verified measurement.

## 11. `bands-of-mourning` — audio measurement

- **Original array index:** 0
- **Evidence ID:** 108-A28
- **Source:** https://readvslisten.com/verdicts/the-bands-of-mourning-audiobook-vs-book
- **Original audit date:** 2026-12-10
- **Internal note:** The selected 15h01 listing differs from the unexplained legacy duration; the legacy value is not retained as an alternative verified measurement.

## 12. `tress` — audio measurement

- **Original array index:** 0
- **Evidence ID:** 108-A30
- **Source:** https://thebookmeadow.co.uk/authors/brandon-sanderson/audiobooks/
- **Original audit date:** 2026-12-10
- **Internal note:** The selected 12h31 listing differs from the unexplained legacy duration; the legacy value is not retained as an alternative verified measurement.

## 13. `yumi` — audio measurement

- **Original array index:** 0
- **Evidence ID:** 108-A31
- **Source:** https://play.google.com/store/audiobooks/details/Yumi_and_the_Nightmare_Painter_A_Cosmere_Novel?hl=en_US&id=AQAAAECiX14f7M
- **Original audit date:** 2026-12-10
- **Internal note:** The selected 14h43m24s listing replaces the unexplained legacy duration; the legacy value is not retained as an alternative verified measurement.

## 14. `fires-of-december` — pages measurement

- **Original array index:** 0
- **Evidence ID:** 108-P32
- **Source:** https://us.macmillan.com/books/9781250462657/thefiresofdecember/
- **Original audit date:** 2026-12-10
- **Internal note:** The audit notes a competing 452-page Dragonsteel hardcover listing; the selected 384-page official Tor edition remains the attributable representative edition.

## 15. `sunlit-man` — audio measurement

- **Original array index:** 0
- **Evidence ID:** 108-A33
- **Source:** https://play.google.com/store/audiobooks/details/The_Sunlit_Man_A_Cosmere_Novel?hl=en_US&id=AQAAAEBiz0yPPM
- **Original audit date:** 2026-12-10
- **Internal note:** The selected 11h11 listing differs from the unexplained legacy duration; the legacy value is not retained as an alternative verified measurement.

## 16. `isles-of-emberdark` — pages measurement

- **Original array index:** 0
- **Evidence ID:** 108-P35
- **Source:** https://us.macmillan.com/books/9781250415394/islesoftheemberdark/
- **Original audit date:** 2026-12-10
- **Internal note:** The audit notes a competing 465-page Dragonsteel hardcover listing; the selected 416-page official Tor edition remains the attributable representative edition.

