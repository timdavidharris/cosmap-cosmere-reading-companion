# Product roadmap

This roadmap summarizes agreed priorities and a small number of exploratory directions. It is intentionally high-level: GitHub issues remain the source of truth for scope, acceptance criteria, status, and implementation handoff. No delivery dates or release commitments are implied.

## Now — agree the spoiler contract

- [#48 — Define and approve CosMap's canonical spoiler-protection policy](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/48): finish the consolidated decisions and approve the authoritative policy and visibility matrix before broad catalog reclassification or content changes.

## Next — complete the catalog foundation

1. [#30 — Design the normalized catalog model and data-preserving migration plan](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/30): establish stable work/publication identities, typed measurements, relationships, and visibility metadata.
2. [#31 — Add a machine-checkable catalog schema and validator](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/31): validate the approved contract with spoiler-neutral diagnostics.
3. [#45 — Migrate the catalog to the approved JSON model](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/45): preserve every current value and relationship; do not mix in factual corrections or spoiler reclassification.
4. [#51 — Finalize the catalog migration and retire the legacy duplicate](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/51): accept equivalence and compatibility before removing the frozen legacy baseline.

## Then — verify and improve catalog data

- [#25 — Audit catalog data against named sources](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/25): resume after migration acceptance; finish factual and spoiler-safe review, including page counts and audiobook runtimes.
- [#35 — Model publications and work containment](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/35): support edition-aware measurements and collection containment.
- [#36 — Add provenance and apply approved corrections](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/36): record evidence and apply only reviewed corrections.
- [#42 — Apply audited publication-date corrections](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/42): apply approved precision-aware date changes after the model/validator are ready.
- Apply the approved #48 policy to every spoiler-bearing field and relationship; use focused follow-up issues only for confirmed implementation gaps.

## Reader-facing length preference

- [#52 — Add a user preference for displaying pages, audiobook runtime, or both](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/52): present verified measurements consistently without conflating standard audiobooks and dramatized adaptations.

## Independent maintenance

These accepted improvements are useful but do not block the catalog initiative:

- [#37 — Harden local progress persistence and account lifecycle coverage](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/37)
- [#38 — Fix table-view HTML escaping and add cross-view safety regression coverage](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/38): retain the independent escaping fix and align spoiler assertions with #48.
- [#39 — Use npm ci for deterministic GitHub Actions installs](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/39)
- [#41 — Update agent reference tools and clarify spoiler-data review policy](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/41): keep repository guidance consistent with the approved spoiler policy.

## Later

- **Exploratory:** Revisit whether spoiler-sensitive catalog data should be delivered separately from the public client bundle. Current client-side safeguards reduce accidental disclosure but are not a confidentiality boundary; stronger delivery requires a separate product and operational decision.

---

Keep this page current when agreed priorities or sequencing materially change. Do not copy issue descriptions here, list proposals as approved work, or use this page as a release history.
