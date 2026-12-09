# Product roadmap

This roadmap summarizes agreed priorities and a small number of exploratory directions. It is intentionally high-level: GitHub issues remain the source of truth for scope, acceptance criteria, status, and implementation handoff. No delivery dates or release commitments are implied.

## Now — establish the canonical content baseline

- [#59 — Define and establish a clean canonical content baseline](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/59): inventory existing content and agree on the retain/revise/replace/remove/defer boundary and rebuild strategy. Preserve the normalized catalog, stable work identifiers, and all reader progress; this issue is planning-only and does not authorize bulk edits or reclassification.

## Next — implement the approved spoiler-safety model

- [#48 — Define and approve CosMap's canonical spoiler-protection policy](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/48): the canonical policy, visibility matrix, and independent review lifecycle are approved; the read-only structural catalog/access-path audit is complete in merged PR #61. Use the audit findings and the #59 baseline decision to scope focused implementation issues. No catalog reclassification or broad content rewrite is implied by the audit.
- [#57 — Define independent factual verification and spoiler-review lifecycle](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/57): completed and closed; its review lifecycle is part of the approved specification baseline.
- [#41 — Update agent reference tools and clarify spoiler-data review policy](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/41): remaining reference-resource and agent-guidance work; keep any policy wording aligned with the approved #48 source of truth.

## Next — continue the normalized-catalog work

The model, validator, data migration, and legacy-catalog retirement are complete (#30, #31, #45, and #51). The remaining work builds on that foundation:

1. [#32 — Migrate readiness to explicit required-prerequisite relationships](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/32): migrate readiness to the typed required-prerequisite contract while preserving existing progress behavior.
2. [#33 — Add recommended-context and related-work relationships](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/33): implement non-gating relationship types independently of #32 where possible. Keep reader-facing explanations, labels, counts, links, navigation, and real relationship population gated on the applicable #48 policy/matrix and audit approvals.
3. [#42 — Apply audited publication-date corrections with explicit precision](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/42): apply only the date dispositions already reviewed and approved in #25; preserve year-, month-, and day-level precision. This focused correction does not need to wait for the entire source audit.
4. [#25 — Audit catalog data against named sources](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/25): currently paused for the spoiler-policy rollout. Resume only after the relevant #48 gates and a separate maintainer decision; do not treat migration equivalence as factual verification.
5. [#35 — Model publications and work containment](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/35): implement the approved publication/containment model after the required source evidence is reviewed.
6. [#36 — Add provenance records and apply approved source-audit corrections](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/36): add structured provenance and apply only maintainer-approved findings after #25 review and the model/validator foundation.

## Reader-facing length preference

- [#52 — Add a user preference for displaying pages, audiobook runtime, or both](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/52): add the Pages / Audiobook / Both presentation preference using verified typed measurements. Keep standard audiobook and dramatized adaptation runtimes distinct.

## Independent maintenance

These accepted improvements can be scheduled separately and do not block the catalog initiative:

- [#37 — Harden local progress persistence and account lifecycle coverage](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/37)
- [#39 — Use npm ci for deterministic GitHub Actions installs](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/39)

## Later

- **Exploratory:** Revisit whether spoiler-sensitive catalog data should be delivered separately from the public client bundle. Current client-side safeguards reduce accidental disclosure but are not a confidentiality boundary; stronger delivery requires a separate product and operational decision.

---

Keep this page current when agreed priorities or sequencing materially change. Do not copy issue descriptions here, list proposals as approved work, or use this page as a release history.
