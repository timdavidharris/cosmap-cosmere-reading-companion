# Product roadmap

This roadmap summarizes agreed priorities and a small number of exploratory directions. It is intentionally high-level: GitHub issues remain the source of truth for scope, acceptance criteria, status, and implementation handoff. No delivery dates or release commitments are implied.

## Now

- [#25 — Audit Cosmere catalog data against named sources](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/25): complete the evidence and review pass before changing catalog semantics or values.

## Next

### Catalog model and data work

The following work is sequenced; later steps depend on the preceding contract and validation work.

1. [#30 — Define and approve the target catalog domain model](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/30) — begin after the #25 findings have been reviewed.
2. [#31 — Add a machine-checkable catalog schema and validator](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/31) — follows the approved model.
3. [#32 — Migrate readiness to explicit required-prerequisite relationships](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/32) — follows #30 and #31.
4. [#33 — Add recommended-context and related-work relationships](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/33) — follows the approved relationship model and validator.
5. [#34 — Centralize spoiler metadata visibility independently of readiness](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/34) — follows the approved visibility vocabulary and contract.
6. [#35 — Model publications and work containment for acquisition guidance](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/35) — follows the work/publication model.
7. [#36 — Add provenance records and apply approved source-audit corrections](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/36) — uses reviewed #25 findings and the approved data contract.

### Independent maintenance

These focused improvements are accepted work but are not prerequisites for the catalog-model sequence; they can be scheduled independently:

- [#37 — Harden local progress persistence and account lifecycle coverage](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/37)
- [#38 — Fix table-view HTML escaping and add cross-view safety regression coverage](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/38)
- [#39 — Use npm ci for deterministic GitHub Actions installs](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/39)

## Later

- **Exploratory:** Revisit whether spoiler-sensitive catalog data should be delivered separately from the public client bundle. The current client-side safeguards are intended to reduce accidental disclosure, not provide a confidentiality boundary; any stronger delivery architecture requires a separate product and operational decision.

---

Keep this page current when agreed priorities or sequencing materially change. Do not copy issue descriptions here, list proposals as approved work, or use this page as a release history.
