# Homepage Quote Rotation and Spotlight Layout

**Status:** Proposed for owner review  
**Date:** 28 November 2026

## Goal

Make the homepage quote spotlight a changing, source-checked feature and reshape its desktop layout to match the owner’s sketch, while preserving Aporia’s Classical Immersive Editorial design and static public-site architecture.

## Approved direction pending this design review

- Rotate among a curated set of published quotes once per minute.
- Synchronize the selected quote for all visitors using a UTC minute bucket.
- Use an editorial question section to help visitors enter the existing library.
- Reshape the quote spotlight into a two-column editorial composition based on the supplied sketch.

## Homepage quote spotlight

### Desktop composition

Use a two-column grid. The left column is narrow and holds the philosopher image above the philosopher’s name and relevant details. The right column is substantially wider and holds the quotation above its explanation/context. Place a “Learn more” link at the lower right, linking to the philosopher’s Aporia profile. Keep the source citation visible with the quote’s attribution/context.

The quote, speaker, image, source, context, and profile link must change together as one record. Retain readable line lengths, visible image credits, and the existing palette and typography. Avoid adding a card-heavy or SaaS-like visual treatment.

### Responsive behavior

At narrow widths, collapse the grid into one column in a clear reading order: image, quote, philosopher details, context and source, then “Learn more.” Do not crop essential text or hide the image credit. Keep the initial quote and its citation readable when JavaScript is unavailable.

### Rotation behavior

Choose the quote deterministically from the eligible published quote set using the current UTC minute number. This makes visitors see the same selection at the same time and avoids a timer-dependent drift. On page load, update the static fallback to the current selection; change selection at the next minute boundary. Do not add animation that delays or obscures reading, and honor reduced-motion preferences if any transition is introduced.

The published set must have at least two eligible quotes for rotation. If it has one, show that quote without claiming it rotates. If the set is empty or fails validation, preserve the existing build behavior of omitting the spotlight rather than rendering fabricated content.

## Quote content and administration

Support multiple published quote records in the existing content administration and static build pipeline. Each quote remains individually sourced and validated, with text, speaker, work, passage, translator, context, HTTPS source, credited artwork, and a link to the corresponding philosopher profile. Keep draft quotes private and include only published records in generated public output.

Quote selection order must be stable across builds (for example, a documented slug sort) so every visitor resolves a UTC minute to the same record. Do not use random selection or introduce a runtime public API.

## Question-led library links

Add a compact “Begin with a question” section using a small set of editorial prompts that link directly to existing idea entries. Initial candidates should be grounded in the current catalog, such as living well, examining belief, or the meaning of value. Each prompt must lead to a real generated page. This is a discovery aid, not a guided reading path, quiz, or new content collection.

## Scope and constraints

This is a proposed amendment to the current homepage specification, which currently limits the page to one quote spotlight and excludes a quotation browser. It does not authorize a quotation browser, new public accounts, runtime data fetching, analytics, personalized rotation, or unrelated site redesign. Preserve all current sourcing, rights, accessibility, static rendering, and content administration rules.

No hosted Supabase settings or production content should be changed as part of implementation. New quote records should be authored and reviewed through the existing local/admin workflow; deployment remains a separate decision.

## Acceptance criteria

- The desktop quote spotlight follows the supplied two-column structure and retains the site’s established visual language.
- The mobile layout presents every quote field, source, image credit, and profile link in a readable single-column order.
- At a given UTC minute, all clients with the same published quote set select the same quote; the quote changes on the next minute boundary.
- All quote fields and associated artwork/profile destination change atomically.
- The initial rendered quote is complete and readable without JavaScript.
- Only published, validated, source-checked quotes are eligible for rotation.
- The question prompts link to existing idea pages and do not imply a guided path.
- Existing public routes, search, content rendering, and administration remain intact.
- Type checking, build, relevant unit tests, and public-page browser checks pass before the implementation is called complete.

## Implementation considerations

The current content model exposes one `featuredQuote`, and the build adapter rejects more than one published `featured_quote`. Implementing rotation therefore requires a narrow content-contract change across the authored/static and Supabase build-time paths, plus admin support for multiple quote records. Keep that change limited to quote handling and verify content parity. The visual component should consume the selected quote without changing other page architecture.

## Rollback

Revert the homepage quote selection, spotlight layout, question section, and multi-quote content-contract changes together. The previous single-quote model and layout can then be restored from the parent revision. No database migration or hosted setting change is expected by this design; if implementation establishes that one is required, stop and revise the plan before proceeding.
