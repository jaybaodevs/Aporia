# Ideas Expansion: Current Status

Updated 29 November 2026. Word counts cover article section prose only; they exclude directory summaries, citation labels, metadata, and related-content notes. Counts use whitespace-separated words.

## Collection inventory

All 30 existing Idea slugs have authored editorial payloads. The existing short summaries, artwork, artwork credits, IDs, and routes remain in the catalog and are not replaced by the expansion source. No Idea, philosopher, or Work records were added.

| Slug | Words | Sections | Source entries |
|---|---:|---:|---:|
| `nihilism` | 1,492 | 12 | 4 |
| `ren` | 1,545 | 12 | 4 |
| `eudaimonia` | 1,535 | 13 | 6 |
| `virtue-ethics` | 1,525 | 12 | 5 |
| `stoicism` | 1,546 | 12 | 3 |
| `epicureanism` | 1,576 | 13 | 3 |
| `socratic-questioning` | 1,536 | 12 | 3 |
| `platonic-forms` | 1,536 | 12 | 3 |
| `philosophical-skepticism` | 1,530 | 11 | 4 |
| `empiricism` | 1,542 | 13 | 4 |
| `rationalism` | 1,507 | 11 | 3 |
| `mind-body-problem` | 1,307 | 11 | 4 |
| `free-will` | 1,258 | 11 | 2 |
| `social-contract` | 1,277 | 11 | 5 |
| `utilitarianism` | 1,274 | 11 | 3 |
| `categorical-imperative` | 1,298 | 11 | 2 |
| `existentialism` | 1,295 | 10 | 2 |
| `absurdism` | 1,316 | 10 | 3 |
| `bad-faith` | 1,307 | 10 | 4 |
| `feminist-philosophy` | 1,620 | 12 | 8 |
| `double-consciousness` | 1,137 | 8 | 3 |
| `dao` | 1,423 | 8 | 2 |
| `wu-wei` | 1,421 | 9 | 2 |
| `li-ritual-propriety` | 1,347 | 8 | 2 |
| `junzi` | 1,331 | 8 | 2 |
| `mencius-moral-sprouts` | 1,464 | 9 | 2 |
| `xunzi-human-nature` | 1,473 | 9 | 2 |
| `emptiness` | 1,430 | 9 | 2 |
| `dependent-origination` | 1,419 | 9 | 2 |
| `anatta-no-self` | 1,426 | 9 | 2 |

**Total:** 42,693 section words across 30 articles (1,423 average), 96 per-article source-list entries, and 67 distinct source IDs.

## Per-record status

- **Research:** Drafted for every slug against the linked scholarly and primary-text bibliography. Source links and citation structure were validated. Source reachability and valid citation IDs do not prove that a source supports every sentence; full sentence-by-sentence relevance review remains open.
- **Hosted publication:** The owner-confirmed batch publication ran on 29 November 2026. It promoted 30 Idea drafts (`imported: 30`, `skipped: 0`) and verified all 30 published (`verifiedPublished: 30`). Each prior published version is archived, not deleted. The command did not trigger a Vercel build.
- **Citations:** Paragraph citations resolve to a source listed for the article. Source locators and claim-level fit still need editorial review.
- **Relationships:** Philosopher, Idea, Work, and recommendation targets resolve to existing routes in automated validation. Review their scholarly basis during the continuing editorial pass.
- **Rendering:** A fresh static build using `APORIA_CONTENT_SOURCE=static` includes the authored Idea expansion; `tests/e2e/idea-profile.spec.ts` passed 4/4, including the 30-route sweep, responsive layout, and no-JavaScript rendering. Before batch publication, a local build using Vercel Production variables read the prior published Supabase catalog without writes; its public browser suite passed 97/97, including all 30 expanded philosopher profiles. The latest unit suite passed 61/61, and anonymous admin shell checks passed 3/3. Authenticated admin tests were not run because the isolated `.supabase-home` contains no managed local stack. The hosted content is now published, but the public site's static snapshot has not been rebuilt since publication. See the implementation audit for details.
- **Editorial review:** Sentence-level source-to-claim review remains open. The owner authorized publication; the articles should still be treated as introductory material rather than comprehensive coverage.

## Depth and follow-up

The brief defines flexible ranges: roughly 2,500-4,000 words for major concepts, 1,500-3,000 for standard topics, and 800-1,500 where a topic is narrow. The ten previously shortest entries (Ren, Eudaimonia, Virtue Ethics, Stoicism, Epicureanism, Socratic Questioning, Platonic Forms, Philosophical Skepticism, Empiricism, and Rationalism) now contain 1,507-1,576 words each. The collection overall is 1,137-1,620 words per article, so many entries remain below the flexible depth suggested for standard or major concepts. These are introductory published articles, not comprehensive coverage. Add depth only where the sources support useful context, competing arguments, and primary-text engagement; do not add filler to meet a number.

Recommended next work is a source-to-claim editorial review across the published collection, followed by further research-led expansion where warranted. Any additional Library records should be proposed separately; this phase intentionally links only existing Works.

## Hosted draft workflow

`npm.cmd run sync:ideas:hosted-drafts` compiles and validates the existing catalog, authenticates to the allowlisted hosted Aporia project as owner, preflights all records, and asks for an exact confirmation. It only calls `save_content_draft`; it does not publish. The confirmed sync saved 30 drafts and skipped 0.

`npm.cmd run publish:ideas:hosted` publishes only the 30 authored Idea records. Its preflight requires a matching existing owner draft for each Idea, refuses missing, differing, or ambiguous drafts, and asks for an exact confirmation. It calls the owner-checked `publish_content_version` RPC, archives prior published versions, and verifies all 30 current published payloads. The confirmed result was `imported: 30`, `skipped: 0`, `verifiedPublished: 30`. This batch command does not call the per-entry CMS Edge Function and does not trigger Vercel builds. If the local Idea payload changes again before a push, sync the updated payloads first.

The Vercel project currently has the required content-source environment variables scoped to Production only. A Preview deployment needs Preview-scoped values configured first. The public site is statically generated from published rows at build time, so a new Vercel build is still required for the published Idea articles to appear on the public site.
