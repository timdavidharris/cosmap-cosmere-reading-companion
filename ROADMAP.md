# Product roadmap

This roadmap summarizes agreed priorities and a small number of exploratory directions. GitHub issues remain the source of truth for scope, acceptance criteria, status, and implementation handoff. No delivery dates or release commitments are implied.

## Now — simplify spoiler protection

[#48 — Maintain CosMap's canonical spoiler policy and scoped release gates](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/48) now follows the maintainer-approved work-based model:

- Newcomer-safe catalog information is public.
- Details that may spoil a particular work unlock when the reader explicitly marks that work complete.
- A rare cross-work detail may require explicit completion of every listed work.
- Reading readiness remains independent from spoiler authorization.
- The central catalog access boundary, explicit completion, out-of-order reading, revocation, and fail-closed handling remain.

The earlier claim-level review lifecycle, per-edge authorization, and elaborate visibility matrix are superseded. The current documentation revision is the first step. After it is reviewed, perform a focused runtime/data impact audit and create small follow-up work for removing obsolete machinery. Do not rewrite unrelated catalog, publication, provenance, or progress foundations.

The large feature/48-spoiler-policy branch is an integration/history branch, not a release train. Promote independently reviewed, safe changes with their actual dependencies; do not merge the branch wholesale.

## Next — catalog model and evidence improvements

These workstreams remain distinct and may progress independently when their own acceptance criteria and relevant safety checks pass.

1. [#35 — Model publications and work containment](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/35): establish publication/containment and typed measurement semantics. Use synthetic structures first; populate real records only from reviewed #25 evidence. Do not add per-claim or per-edge spoiler authorization.
2. [#36 — Add provenance records and apply approved source-audit corrections](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/36): own factual evidence/provenance and approved corrections. Keep provenance independent from spoiler authorization.
3. [#42 — Apply audited publication-date corrections with explicit precision](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/42): apply only approved date dispositions, coordinating multi-publication cases with #35 and provenance with #36.
4. [#52 — Add a user preference for displaying pages, audiobook runtime, or both](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/52): consume typed measurement semantics from #35 and support partial data.

**Parallel evidence stream:** [#25 — Audit Cosmere catalog data against named sources](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/25) remains the factual research source of truth. Its evidence informs implementation but does not itself authorize catalog corrections or spoiler disclosure.

## Independent documentation and maintenance

These items do not block independently safe catalog improvements:

- [#41 — Update agent reference tools and clarify spoiler-data review policy](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/41): check for remaining duplicated agent guidance after the policy simplification.
- [#37 — Harden local progress persistence and account lifecycle coverage](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/37)
- [#39 — Use npm ci for deterministic GitHub Actions installs](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/39)

## Later

- **Exploratory:** Revisit whether spoiler-sensitive catalog data should be delivered separately from the public client bundle. Current client-side safeguards reduce accidental disclosure but are not a confidentiality boundary; stronger delivery requires a separate product and operational decision.

---

Keep this page current when agreed priorities or sequencing materially change. Do not copy issue descriptions here, list proposals as approved work, or use this page as a release history.
