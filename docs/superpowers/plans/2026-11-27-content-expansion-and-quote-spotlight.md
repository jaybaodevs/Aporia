# Content Expansion and Homepage Quote Spotlight

Date: 27 November 2026
Status: Complete (27 November 2026)

## Goal

Expand Aporia to at least 30 philosophers, 30 philosophical ideas, and 30 catalogued works. Add one full-viewport homepage section that presents a carefully attributed Socrates quotation in the two-part composition shown in the owner’s sketch. Preserve the approved Classical Immersive Editorial direction and static React architecture.

The request authorizes this single homepage quotation feature; it does not add a quote browser or other learning features.

## Architecture

Continue using typed, file-authored records in `resources/js/content/library.ts`. Collection routes, search, static rendering, and build validation remain derived from the same catalog. No server, database, deployment provider, dependency, or user account is added.

The quote spotlight is a semantic homepage component with a local portrait asset, `blockquote`, source/translation details, a brief contextual explanation, attribution, and a link to the Socrates profile. On wide screens it uses a portrait column and a wider quote/details column, with a minimum block size of one small viewport height. At phone sizes the content stacks and grows naturally so the text remains visible.

## Content and editorial scope

- Preserve the current six records and add enough records to reach at least 30 in each kind.
- Include material across Greek, Roman, Chinese, Indian, Islamic, Jewish, and modern European and African diasporic traditions; do not present any one tradition as universal.
- Keep all prose original, concise, contextual, and source-backed. Distinguish uncertain attributions, composite texts, and later interpretation from secure authorship.
- Give each work a named edition or translator, composition/publication context, external reading destination, and jurisdiction-aware rights note.
- Verify every source and reading destination. Do not infer an edition, translator, date, quotation, or public-domain status from a search snippet.
- Curate the homepage “places to begin” to six entries rather than rendering the expanded catalog there. Limit detail-page “Continue exploring” links to four entries and prioritize the author’s work where available.
- For the quote, identify the speaker as Socrates as represented by Plato, cite *Apology* 38a and Benjamin Jowett’s translation, and explain the courtroom context without claiming a verbatim historical transcript.
- Use the Commons photograph “Bust of Socrates,” attributed to Joseolgon and licensed CC BY 4.0. Keep an on-page credit and link to its file page and license. Prefer a locally served, appropriately sized image so the published site does not depend on a remote image host.

## Work plan

### 1. Add failing acceptance tests

In Playwright, assert that each collection has at least 30 entries and that a late-added entry opens directly and after refresh. Assert that search finds a late-added record and that all 90+ records are emitted as route HTML.

Add homepage checks for the exact quotation, its speaker/context, image credit, local image load, “Learn more” route, bounded six-item featured list, and one-viewport desktop section height. At phone widths, verify stacked readable content, no clipping, and no horizontal overflow.

Run only the new tests first and confirm they fail because the catalog and quote section are not present yet.

### 2. Expand the typed catalog

Add sourced philosopher, idea, and work records with stable unique ASCII slugs. Keep the six existing entries intact. Extend build validation to reject a catalog that drops below 30 entries of any required kind. Confirm every work has complete translation and rights metadata and every URL is HTTPS.

### 3. Add the spotlight and keep catalog surfaces curated

Add the local credited portrait and a reusable, accessible quote-spotlight component. Place the full-height feature between the current opening section and the collection navigation. Use existing semantic color/type tokens and restrained editorial styling; do not add animation or a component library.

Curate homepage entries and cap related-entry lists so the 90+ record collection remains browseable without turning every page into an unbounded list.

### 4. Verify the generated static release

Run typecheck, production build, focused browser checks, and the full existing Playwright suite in Microsoft Edge. Inspect the home, collection pages, Socrates quote context, representative new details, and search at 320, 390, 768, and 1440 CSS-pixel widths. Check generated route files, local asset loading, page errors, and direct deep-link/refresh behavior.

Treat “deployment-ready” as a verified static `dist/` artifact that includes the generated route pages and local assets. Do not deploy or choose a host/domain; the hosting decision remains a separate owner choice.

### 5. Record the result

Only after checks pass, update the content standards/decision and implementation records with the final entry totals, source/rights approach, quote/photo credits, commands run, actual outcomes, and any remaining host-specific work. Do not mark unrelated proposed accessibility work complete.

## Acceptance criteria

- At least 30 unique, sourced records exist for each of the three collection kinds.
- Each work page identifies its linked edition/translator and carries an accurate rights caveat.
- Search, collection shelves, direct routes, refresh, and generated HTML include new records.
- Homepage “places to begin” stays at six entries; each detail-page continuation list is capped at four.
- The single homepage quote uses the verified Jowett wording and the *Apology* 38a citation, with a contextual note and a direct Socrates-page link.
- The portrait credit identifies Joseolgon, the CC BY 4.0 license, and the Wikimedia file page.
- The desktop quote feature spans at least one viewport height; its mobile version remains unclipped and readable.
- Typecheck, build, and full Playwright checks pass, and the actual `dist/` output is inspected.
- No dependency is installed, no host is selected, and no deployment is published.

## Research references checked before implementation

- Stanford Encyclopedia of Philosophy, [Socrates](https://plato.stanford.edu/entries/socrates/), for the attribution/context of the *Apology* statement.
- Plato, [*Apology*, translated by Benjamin Jowett, Project Gutenberg eBook 1656](https://www.gutenberg.org/ebooks/1656), including the 38a passage and edition details.
- Wikimedia Commons, [“Bust of Socrates” file page](https://commons.wikimedia.org/wiki/File:Bust_of_Socrates.jpg), for the photographed Vatican bust, author credit (Joseolgon), and CC BY 4.0 license.
- Project Gutenberg records and reading texts checked for each chosen title before catalog entry; cite those individual records on the corresponding work pages.
## Completion record — 27 November 2026

- Final catalog: 35 philosophers, 30 ideas, and 30 works (95 records), each available through a generated collection and detail route.
- The quote section uses the wording in Plato’s Apology 38a in Benjamin Jowett’s translation, identifies Socrates as represented by Plato, and gives trial context without claiming a verbatim transcript.
- The local Socrates portrait has visible Joseolgon credit and direct Wikimedia Commons and CC BY 4.0 links.
- Homepage recommendations remain at six entries; detail continuation lists are capped at four and author-associated works appear first.
- Verified with npm.cmd run typecheck and npm.cmd run build. The full Microsoft Edge suite completed with 44 passing browser checks.
- Browser review covered the full-screen desktop section and stacked phone version. All 95 catalog routes loaded directly; the portrait and quote attribution links were present.
- The Impeccable detector returned an empty findings list.
- No packages were added. Vercel is selected as the root-mounted static host; the user will connect the GitHub repository and deploy separately.
