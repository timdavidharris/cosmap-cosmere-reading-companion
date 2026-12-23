# Cartographer's Atlas preview review guide

## Open and exit the preview

- Standard experience: open the application normally, with no `design-preview` query parameter.
- Atlas preview: append `?design-preview=atlas` to the application URL. If the URL already has query parameters, add it with `&design-preview=atlas`.
- Exit: use **Return to standard CosMap** in the preview notice, or remove the `design-preview=atlas` parameter.

The preview is opt-in. It does not change the default experience or persist a design preference.

## What to compare

Use the same browser, theme, viewport, and reading progress for both views.

| Surface | Atlas trial direction |
| --- | --- |
| Identity and navigation | Evergreen identity, editorial wordmark, restrained compass-like geometry |
| Journey overview | Open journal-like layout, quieter progress and achievement presentation |
| Library and discovery | Clearer editorial hierarchy, understated tabs and controls |
| Book cards and details | Serif book titles, finer rules, less repetitive rounded-card framing |
| Reading relationships | Copper-accented required groundwork and green-accented optional context |
| Table/list view | Matching relationship containers while retaining the existing table structure |
| Dialogs and secondary surfaces | Retain the existing interaction patterns and accessible controls |

## Review checklist

- Compare the standard and Atlas views in light and dark themes.
- Check narrow/mobile and desktop widths.
- Exercise search, filters, sorting, tabs, card/table/timeline switching, shelf actions, progress controls, achievements, and disclosures.
- Confirm required groundwork remains distinct from optional recommended context.
- Inspect locked and completed states without copying protected metadata into screenshots or notes.
- Check keyboard focus, reduced motion, readable contrast, and table semantics.
- Confirm the standard view is unchanged when the parameter is absent.

## Implementation boundaries

This is an evaluation build only. The trial reuses the existing catalog and rendering paths; it does not change catalog values, reading logic, progress persistence, authentication, or spoiler policy. No external font or asset dependency is introduced. Do not make Atlas the default unless the maintainer separately approves an adoption plan.
