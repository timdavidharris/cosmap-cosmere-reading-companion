# Spoiler policy

This policy is mandatory for every person and agent working on CosMap. CosMap is intended to help readers at different stages of the Cosmere, so reader-facing disclosure must remain carefully gated. The maintainer has explicitly authorized this repository to contain full Cosmere spoilers in dedicated internal research artifacts.

## Default rule

Do not reveal, repeat, summarize, hint at, or unnecessarily inspect plot-sensitive information outside the context where it is needed. When uncertain whether a detail is a spoiler, treat it as one for reader-facing and ordinary development surfaces.

## Research artifacts

- Dedicated research artifacts in this repository may contain unrestricted Cosmere spoilers when the research is within the agreed task scope. Maintainer authorization for this repository is standing permission; do not ask again solely because a research finding contains spoilers.
- Clearly identify spoiler-bearing research files as internal research in their title or opening metadata. Keep them in an appropriate research/audit location rather than mixing findings into ordinary developer notes.
- Record actual findings, not only source URLs. Preserve the source URL, relevant section or locator, access date, research disposition, and uncertainty alongside each finding.
- Do not unnecessarily copy spoiler-bearing findings into issue or PR descriptions, commit messages, release notes, test output, or ordinary conversation. Refer to the research artifact and report only the implementation-relevant conclusion where possible.
- Research authorization does not authorize reader-facing disclosure. Any use of findings in application data or UI remains subject to the product's disclosure policy, catalog access boundary, and relevant review/tests.
- Inspect only the minimum source material needed for the research question. Stop reading when further detail is unnecessary.

## Development and testing

- Prefer structural inspection (field names, IDs, counts, dependency references, tests, and UI behavior) when it is sufficient; do not inspect lore text without a task need.
- Never use an unnecessary plot reveal as a test name, synthetic fixture value, screenshot, error message, or example in general technical documentation.
- Use synthetic names and values in regression tests where real spoiler-bearing names are not needed to verify behavior.
- Keep protected values out of logs, analytics, page titles, meta descriptions, and client-visible attributes when the reader has not met the disclosure threshold.

## Data and UI

- Locked content must not disclose protected connections, character details, or other gated information.
- Show only safe prerequisite titles and approved high-level hints before a reader has completed the relevant groundwork.
- Verify that card, table, search, empty-state, accessibility, metadata, and quick-navigation paths obey the same gating rules.
- Approved reading-path prerequisite relationships are a narrow exception: show dependent work titles under “Required for” for `required_prerequisite` relationships regardless of source-work completion, while keeping other relationship types and protected metadata gated as before.
- Do not infer that a title or relationship is safe merely because it appears in existing data.

## GitHub and communication

Apply spoiler protections to issue titles and bodies, comments, branch names, commit messages, PR titles and descriptions, review comments, screenshots, test output, and user-facing responses. These artifacts should describe research scope and implementation without reproducing findings unless the maintainer explicitly requests a spoiler-bearing discussion in that context.

Use broad descriptions such as “gated connection metadata” or “prerequisite validation.” Do not explain the plot reason behind a dependency in ordinary project coordination.

## If a spoiler is encountered

Do not repeat or amplify a spoiler outside the authorized research artifact. Continue only with the safe structural information needed for the task, and keep the actual finding in the designated research record.
