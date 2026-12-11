# Product roadmap

This roadmap summarizes agreed priorities and a small number of exploratory directions. GitHub issues remain the source of truth for scope, acceptance criteria, status, and implementation handoff. No delivery dates or release commitments are implied.

## Now — reader-focused catalog, delivered incrementally

[#120 — Deliver the reader-focused Cosmere catalog incrementally](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/120) coordinates the product outcome. Work is organized around useful reader-facing capabilities, not one all-or-nothing catalog release.

### Evidence and factual review

[#25 — Coordinate practical evidence review for the Cosmere catalog](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/25) coordinates focused evidence handoffs:

- [#107 — Relationship-edge evidence](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/107) feeds required-prerequisite and non-gating relationship decisions.
- [#108 — Page-length and audiobook-runtime evidence](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/108) uses one reasonably credible source per applicable measurement; exhaustive edition comparisons and universal maxima are not required.
- [#109 — Chronology, era, world, and work classifications](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/109) feeds classification and work-identity decisions.
- [#110 — Character and cross-work claim evidence](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/110) feeds claim-level provenance and spoiler review.
- [#111 — Editorial metadata review](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/111) reviews descriptions, hints, mood, and editorial taxonomy.

Evidence work proceeds by focused handoff. The entire #25 audit is not a prerequisite for unrelated safe features. Unknown or unresolved claims remain omitted/hidden.

### Canonical catalog implementation

[#104 — Coordinate implementation of the canonical catalog model](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/104) coordinates:

- [#32 — Required-prerequisite readiness](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/32).
- [#33 — Recommended-context and related-work relationships](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/33).
- [#35 — Publications, containment, and typed measurements](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/35).
- [#36 — Provenance and approved corrections](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/36), including [#42 — Publication-date corrections](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/42).

[#52 — Pages / Audiobook / Both preference](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/52) is a reader-facing feature that consumes the typed measurement contract and supports partial data.

### Spoiler-safety is a standing requirement, not a blanket release train

[#48 — Maintain CosMap's canonical spoiler policy and scoped release gates](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/48) remains the authoritative policy and protection initiative. Every feature meets the policy requirements relevant to its data and disclosure surfaces. Independently safe features may ship when their own acceptance criteria and scoped safety checks pass; they do not wait for unrelated audits or full candidate migration.

Shared access-boundary changes, sensitive claim disclosures, relationship changes, and bulk candidate activation retain appropriately stronger verification and explicit maintainer approval. The policy is not weakened to permit incremental releases.

Do not merge the 249-commit `feature/48-spoiler-policy` integration branch wholesale. Promote only scoped changes after dependency and regression review. The candidate baseline remains inactive until an explicit cutover decision.

## Independent maintenance

These issues do not block catalog releases:

- [#37 — Harden local progress persistence and account lifecycle coverage](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/37)
- [#39 — Use npm ci for deterministic GitHub Actions installs](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/39)
- [#41 — Update agent reference tools and clarify spoiler-data review policy](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/41)

## Later

- **Exploratory:** Revisit whether spoiler-sensitive catalog data should be delivered separately from the public client bundle. Current client-side safeguards reduce accidental disclosure but are not a confidentiality boundary; stronger delivery requires a separate product and operational decision.

---

Keep this page current when agreed priorities or sequencing materially change. Do not copy issue descriptions here, list proposals as approved work, or use this page as a release history.
