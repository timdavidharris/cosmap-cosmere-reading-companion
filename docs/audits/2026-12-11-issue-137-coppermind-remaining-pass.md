# Issue #137 — remaining Coppermind roster lookup

_Date: 2026-12-11_

## Decision applied

Per the maintainer-approved research decision, use only a work-specific **Main Characters** section on the corresponding Coppermind work page. Do not infer entries from summaries, viewpoint lists, series pages, categories, or other sources. If no usable section is located, the work receives no character metadata for this pass.

Character names and plot-bearing source content are intentionally excluded from this public audit note.

## Focused lookup results

The following 11 applicable catalog works were the unresolved items from the initial catalogue inventory. Each received a focused Coppermind lookup for its own work page and the exact **Main Characters** section. The lookup did not surface a usable section for any of them.

| Catalog work ID | Work | Disposition |
|---|---|---|
| `words-of-radiance` | Words of Radiance | No usable work-specific section located; leave character metadata empty. |
| `secret-history` | Mistborn: Secret History | No usable work-specific section located; leave character metadata empty. |
| `edgedancer` | Edgedancer | No usable work-specific section located; leave character metadata empty. |
| `oathbringer` | Oathbringer | No usable work-specific section located; leave character metadata empty. |
| `dawnshard` | Dawnshard | No usable work-specific section located; leave character metadata empty. |
| `rhythm-of-war` | Rhythm of War | No usable work-specific section located; leave character metadata empty. |
| `wind-and-truth` | Wind and Truth | No usable work-specific section located; leave character metadata empty. |
| `allomancer-jak` | Allomancer Jak and the Pits of Eltania | No usable work-specific section located; leave character metadata empty. |
| `shadows-of-self` | Shadows of Self | No usable work-specific section located; leave character metadata empty. |
| `bands-of-mourning` | The Bands of Mourning | No usable work-specific section located; leave character metadata empty. |
| `lost-metal` | The Lost Metal | No usable work-specific section located; leave character metadata empty. |

## Lookup limitations

Coppermind's page content was not directly retrievable in the browser lookup. Search-indexed work-page results and focused title-plus-section searches were used instead. Search results sometimes surfaced chapter-summary pages or general work-page excerpts, but those are not substitutes for the requested work-page section. Accordingly, these dispositions mean **no usable section was located in this pass**, not that the pages have been proven never to contain such a section.

No character names were copied into this note. No catalog data was changed. The 11 works should remain without character metadata unless a future pass can directly inspect a usable work-specific **Main Characters** section.

## Completion

- [x] Focused lookup attempted for all 11 unresolved works.
- [x] No usable work-specific **Main Characters** section located.
- [x] Empty dispositions recorded for all 11 works.
- [x] System essays remain excluded from the applicable-work count.
- [x] No independent corroboration or roster inference performed.
- [x] No canonical catalog changes made.


## Second targeted lookup attempt

_Date: 2026-12-11_

A second pass used both exact Coppermind URL/title searches and exact-title-plus-**Main Characters** searches, with a different search index. This improved discovery of some Coppermind work pages, but it still did not expose a work-page **Main Characters** section for any of the 11 unresolved works.

- For two titles, the index primarily surfaced chapter-by-chapter summary pages. Their per-chapter character lists are explicitly not the work-level **Main Characters** list required by this issue, so they were not used.
- For one title, the actual Coppermind work page was surfaced, but the indexed excerpt did not establish whether a **Main Characters** section exists or provide that section. The page lead is not enough to accept a roster.
- For the remaining titles, results were absent or pointed to unrelated Arcanum/search pages rather than the required work-page section.

**Disposition unchanged:** no roster was accepted and no catalog metadata was added. This is still a search-index discovery limitation, not proof that the wiki pages lack the section. A direct, heading-only inspection of each Coppermind work page (without reading or copying the roster contents into public artifacts) would be needed to settle the remaining uncertainty.


## Third attempt: direct page-structure inspection

_Date: 2026-12-11_

A direct inspection was attempted using the Coppermind work-page URLs and the wiki's MediaWiki Action API endpoint. The intent was to request page section headings only, then retrieve only the required **Main Characters** section if present. The available browser retrieval service returned an inaccessible-page error for both the work pages and the API requests, so no page headings or roster contents could be inspected.

No character names or plot-bearing content were retrieved or recorded. No roster was accepted and no catalog metadata was added. This attempt confirms a tooling/access limitation; it does not establish whether any of the 11 pages contain the required section.

**Disposition remains unchanged:** leave all 11 works without character metadata until a source-access path permits the narrowly scoped inspection.


## Fourth attempt: alternate indexed-page retrieval

_Date: 2026-12-11_

I tried a different retrieval path: direct Coppermind page URLs through the web reader, then the alternate search index with page-specific **Main Characters** queries. The direct page reader still rejected the Coppermind URLs. The alternate index returned an indexed copy of one work page, but its exposed portion did not include a **Main Characters** section; its page-level find operation also failed because the underlying URL remained inaccessible. For the other works, the queries returned unrelated results, summaries, or Arcanum material rather than the required work-page section.

The indexed copy contains spoiler-bearing material outside the requested section. Per the repository spoiler policy, that material was not inspected further or used. No roster was accepted, no names were copied, and no catalog metadata was changed.

**Disposition unchanged:** all 11 works remain unresolved. The alternate retrieval route did not provide heading-level access or a verifiable work-specific roster.
