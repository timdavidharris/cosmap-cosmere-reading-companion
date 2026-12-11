# Teaser writing and review guide

This guide governs teaser copy prepared for #129/#130. Teasers are short, independently authored descriptions of the reading experience—not plot summaries, lore previews, or expanded versions of existing catalog metadata.

## Purpose

A teaser should help a reader understand the kind of experience a work offers. It may describe a distinctive combination of:
- Broad genre or subgenre flavor.
- Atmosphere and tone.
- Narrative approach, such as mystery, adventure, comedy, or introspection.
- High-level thematic interests.
- Reading feel, such as playful, tense, reflective, or expansive.

Use only the ingredients that genuinely distinguish the work. Do not pad copy with length, format, or generic claims such as “immersive fantasy adventure” when those details are already available elsewhere in the catalog. Avoid repeating the same sentence structure across multiple works.

## Hard content restriction: no named entities

A teaser must contain no proper names or named-entity references of any kind. This includes, without exception:

- Character names, aliases, titles used as identifiers, and indirect character identifiers.
- Artifact, weapon, object, creature, and other individually named entity references.
- Named organizations, factions, groups, species, and institutions.
- Named locations, regions, planets, systems, and other proper-noun settings.
- Distinctive descriptions that allow a reader to identify one of the above without the name.

Do not assume a name is safe because it appears in a work title, catalog field, public source, or previously visible metadata. The restriction applies to teaser text itself. Ordinary generic nouns (for example, “a city”, “a mystery”, or “a magical system”) are allowed only when they do not imply a specific protected entity or reveal.

## Prohibited content

- Plot events, twists, outcomes, chronology, or specific conflict details.
- Character identities, roles, relationships, or distinctive traits.
- Artifacts, named objects, named creatures, organizations, factions, or named places.
- Crossover specifics, future developments, or references to other works' characters or lore.
- Any wording copied, paraphrased, condensed, or repackaged from the existing `vibe` or `crossovers` fields.
- Claims that cannot be supported without consulting spoiler-bearing material.
- Descriptions that infer story content from a title alone.

## Research and drafting

- Prefer safe structural facts and spoiler-safe official editorial descriptions.
- If a more distinctive claim requires content research, inspect only the minimum source material needed and keep source notes separate from public-facing teaser text.
- Do not use spoiler-rich catalog fields as source material. In particular, do not mine `vibe`, `crossovers`, mood tags, relationship metadata, unlock hints, or character metadata.
- Do not paste source excerpts or plot explanations into issues, PRs, commits, tests, documentation, or ordinary development conversation.
- If a distinctive description cannot be supported safely, leave the teaser absent rather than inventing a claim.

## Style

- Aim for one concise sentence, generally 15–30 words.
- Write for readers, not catalog maintainers: communicate what the experience feels like and what kind of reader may enjoy it.
- Favor specificity of tone and narrative experience over length, format, or broad genre labels alone.
- Keep the copy independently authored, clear, and restrained; avoid hype and sales language.
- Vary sentence structure and vocabulary across the catalog.

## Verification and approval lifecycle

Each draft records three independent review states:
- `factualVerification` — remains `"pending"` until the teaser's experiential claims have been assessed against the agreed safe-content rules and review process. A maintainer may explicitly accept a process-based verification pass using the established drafting constraints and independent AI review (ChatGPT and Gemini) when the claims are deliberately limited to broad, non-plot-bearing reading-experience descriptions. Record that this is process-based acceptance; do not imply a separate source-by-source lore audit when one was not performed.
- `spoilerReview` — use `"approved"` only after the complete teaser text has been checked against the hard content restrictions and prohibited-content list in this guide.
- `approval` — records the maintainer's editorial acceptance of the copy; it does not substitute for factual verification or spoiler review.

A teaser is eligible for reader-facing display only when all three states are `"approved"`. Missing, malformed, disputed, draft, or partially reviewed content must remain unpublished. For this batch, the maintainer explicitly accepted process-based factual verification relying on the established teaser-generation rules and ChatGPT/Gemini review. All 34 populated teasers therefore have factual-verification approval, spoiler-review approval, and maintainer editorial approval. This records acceptance of the constrained review process, not a claim that every sentence received a separate source-by-source lore audit.

## Review checklist

For every teaser, confirm:
1. It offers useful information beyond existing length and format metadata.
2. It contains no proper names or named-entity references, including artifacts and indirect identifiers.
3. It contains no plot events, outcomes, relationship details, crossover clues, or chronology hints.
4. It is independently authored and does not reuse legacy descriptive fields.
5. Every factual or experiential claim is supported by safe source material, or the maintainer has explicitly accepted the documented process-based verification method for this constrained teaser batch.
6. Its tone and sentence structure add variety across the catalog.
7. Approval remains pending until the maintainer explicitly accepts it.
