# CosMap spoiler-protection policy

**Status: Maintainer-approved direction, 2026-12-11.** This policy replaces the detailed claim-level policy approved on 2026-12-08.
**Scope:** Product and engineering rules for preventing accidental spoilers in ordinary app use.
**Machine-readable companion:** [SPOILER_VISIBILITY_MATRIX.json](SPOILER_VISIBILITY_MATRIX.json)

This is the single source of truth for spoiler protection. Keep the policy intentionally small. Do not reintroduce claim-level review lifecycles, per-edge authorization, field-specific visibility taxonomies, or elaborate indirect-disclosure classifications without a concrete product need and explicit maintainer approval.

## 1. Product promise

CosMap is a practical reading companion, not a comprehensive spoiler-control system. It should help readers browse safely without requiring them to understand a complicated policy.

The goal is to prevent **accidental spoilers during ordinary app use**, not to guarantee secrecy against deliberate inspection. The catalog is delivered to the browser; spoiler gating is a presentation safeguard, not confidentiality or security.

Keep the product focused. Prefer omitting a questionable detail over inventing a complex rule to display it safely.

## 2. The work is the unit of protection

Use two ordinary disclosure levels:

- **Safe for everyone (public):** Basic catalog and reading-guidance information that is suitable for a newcomer.
- **Protected by a work (work):** Details that may spoil a particular work become visible when the reader explicitly marks that work complete.

New protected content belongs to its owning work. Completion of that work unlocks its protected details; it does not unlock details about other works.

Examples of information that may be protected include character information, detailed descriptions, and connections whose reveal belongs to a particular work. Do not create a separate authorization rule for each field or relationship when the owning work is sufficient.

### Rare cross-work exception

Use an explicit all-of requirement only when a detail genuinely depends on more than one work and revealing it after just one would itself be a spoiler.

- List the specific required work IDs.
- Every listed work must be explicitly marked complete.
- Keep this exception rare and explain its need in a spoiler-neutral way.
- Do not add implicit prerequisite, chronology, series, or recommendation dependencies.

If a sensible work association cannot be established, keep the detail hidden and ask for a maintainer decision rather than designing a new policy mechanism.

## 3. Completion and revocation

- Only an explicit reader completion record (or a supported, validated import that explicitly records completion) counts.
- In-progress, ready, unlocked, owned, or recommended status does not count.
- Readers may complete works out of order. Do not infer completion from prerequisites or reading order.
- Unmarking a work immediately hides details that depended on its completion.
- Invalid or malformed progress grants no additional visibility.
- There is no global spoiler opt-in or early-reveal bypass.

Reading readiness and spoiler protection remain separate product concepts. A required prerequisite can affect whether a work is recommended or ready to read; it does not silently authorize that work's protected details.

## 4. Content defaults and editorial judgment

- Basic bibliographic facts and broad, genuinely newcomer-safe guidance may be public.
- Details that belong to a particular work are protected by that work.
- New, uncertain, or unclassified detail defaults to hidden until it has a sensible work association and a spoiler-safe disposition.
- Do not expose a suggestive placeholder when the underlying detail is hidden.
- A teaser intended for everyone must be newly written and genuinely vague; do not redact or paraphrase an existing spoiler-bearing description to manufacture one.
- Do not confirm or deny reader theories or use future appearances as harmless hints.

This is an editorial classification, not a mandatory claim-by-claim approval workflow. Apply common sense at the work level. Factual confidence and source provenance remain separate: a fact being well sourced does not make it spoiler-safe, and a spoiler-safe statement is not thereby factually verified.

## 5. Relationships and derived information

Relationships are not a separate authorization system.

- A relationship or connection that reveals information about a particular work is protected by that work.
- A relationship that genuinely spans multiple works may use the rare all-of exception.
- Ordinary required-prerequisite guidance may remain visible as part of the existing reading-readiness experience, provided it does not reveal protected detail.
- Readiness semantics and spoiler disclosure remain distinct.
- Search, filters, sorting, grouping, counts, navigation, accessibility text, and other UI features must operate only on information currently allowed for the reader.

The practical rule is simple: if a derived result depends on hidden work-specific information, do not let that information influence the reader-facing result.

## 6. Implementation boundary

Keep one central catalog access boundary so the UI does not accidentally bypass work-based protection. The boundary should make a simple decision from:

1. the content's disclosure level (public or protected);
2. its owning work, or the rare explicit all-of work list; and
3. the reader's validated completed-work IDs.

Unknown or malformed disclosure metadata fails closed. Do not retain extra review-state machinery merely because it already exists; simplify it when the implementation is revised.

The full catalog remains client-delivered. Do not describe this boundary as confidentiality or access control.

## 7. Testing and release expectations

Use synthetic, spoiler-neutral fixtures. Test the behavior that matters:

- public information is available without completed works;
- protected information is hidden until its owning work is complete;
- completing one work does not reveal another work's details;
- the rare all-of exception requires every listed work;
- out-of-order explicit completion works;
- unmarking completion revokes dependent information;
- malformed progress and unknown disclosure metadata fail closed;
- hidden data does not affect search, filters, sorting, counts, navigation, accessibility, or rendered output;
- readiness behavior remains independent of spoiler authorization.

Keep test coverage proportional to the actual shared access boundary. Do not preserve a large test matrix for policy mechanisms that no longer exist.

## 8. Historical decision

The detailed policy approved on 2026-12-08 used independent factual and spoiler-review lifecycles on individual claims, per-edge authorization, several visibility thresholds, and extensive classification rules. That model is **superseded by the work-based policy above as of 2026-12-11**.

The earlier policy, implementation, tests, and audit artifacts remain available in Git history and the historical record of [issue #48](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/48). They are not current requirements. Reuse sound implementation foundations where helpful, but do not preserve complexity solely for compatibility with the superseded model.
