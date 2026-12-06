# Spoiler policy

This policy is mandatory for every person and agent working on CosMap. The maintainer is developing the app without having read the complete Cosmere; assume that unexpected details can spoil the reading experience.

## Default rule

Do not reveal, repeat, summarize, hint at, or unnecessarily inspect plot-sensitive information beyond what is essential for the task. When uncertain whether a detail is a spoiler, treat it as one.

## Development and research

- Prefer structural inspection (field names, IDs, counts, dependency references, tests, and UI behavior) over reading spoiler-bearing book descriptions, crossover notes, character references, or lore text.
- Do not open, quote, paste, or summarize spoiler-rich source passages in ordinary development conversations.
- If lore verification is essential, isolate the research and report only the minimum safe implementation conclusion. Do not relay the source's explanation.
- Never use a plot reveal as an example, test name, fixture, screenshot, commit detail, or documentation example.
- Keep any unavoidable sensitive research out of public issue/PR text and general developer notes. If a task cannot be completed without exposing a spoiler, pause and ask the maintainer to choose how to proceed.

## Data and UI

- Locked content must not disclose protected connections, character details, or other gated information.
- Show only safe prerequisite titles and approved high-level hints before a reader has completed the relevant groundwork.
- Verify that card, table, search, empty-state, accessibility, metadata, and quick-navigation paths obey the same gating rules.
- Do not infer that a title or relationship is safe merely because it appears in existing data.
- Avoid placing spoiler-bearing values in page titles, meta descriptions, analytics, logs, error messages, or client-visible attributes.

## GitHub and communication

Apply this policy to issue titles and bodies, comments, branch names, commit messages, PR titles and descriptions, review comments, release notes, screenshots, test output, and user-facing responses. Keep these artifacts spoiler-safe even when the source material is public or the maintainer has authorized research.

Use broad descriptions such as “gated connection metadata” or “prerequisite validation.” Do not explain the plot reason behind a dependency.

## If a spoiler is encountered

Stop reading at the first unnecessary reveal. Do not repeat it to explain what happened. Continue only with the safe structural information needed for the task, and tell the maintainer that spoiler-bearing material was encountered without describing it.
