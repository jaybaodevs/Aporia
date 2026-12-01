# Editorial and Academic Audit

**Scope:** 35 Philosopher profiles, 30 Ideas articles, 30 Library works, and the 10 homepage quote records.
**Status:** broad structural/editorial review completed; claim-level academic verification is partial. No article collection can be called fully academically verified on this evidence.

## Method and limits

The companion collection reports inspect each authored record’s structure, prose depth, citations, bibliography, relationships, classification, and artwork metadata. Targeted source passages were opened or checked against primary-text search results where available. A source URL, resolved citation ID, or locator string alone does not establish that an associated claim is supported. The work did not use plagiarism detection and did not inspect every cited passage for every claim.

Hosted drafts, published payloads, stable Supabase IDs, version history, and production deployment parity were not queried. The local files are the audit baseline. Rights conclusions are not legal advice; public-domain status can depend on jurisdiction, edition, and translation.

## Collection-wide editorial findings

| Collection | Coverage and metrics | Editorial/source status |
|---|---|---|
| Philosophers | 35 profiles; 46,035 section-prose words; mean 1,315.3; median 1,244; range 1,106-2,157. | All 35 received one biographical or central-philosophy claim spot-check against a cited scholarly source; other claims remain unverified. 29 profiles are below prior flexible depth guidance, and eight profiles have nine repeated top-level heading instances. Nietzsche count is 1,852 versus 1,891 in the prior tracker; 39-word variance remains unexplained. |
| Ideas | 30 articles; 42,693 section-prose words; mean 1,423.1; median 1,428; range 1,137-1,620. | All 30 received one central-claim and first-relation spot-check; other article claims remain unverified. 215/824 paragraph citations lack precise locators. Six Idea-to-Work edges use ambiguous `authored` type. Ten-record punctuation defect was corrected locally and regression-tested. |
| Library | 30 articles; 157,601 substantive words after documented quote exclusions; mean 5,253.4; median 5,143.5; range 5,011-6,702. | Each work received one representative lead-claim/source-locator spot-check; remaining article claims are unverified. All 30 meet the 5,000-word numeric threshold. Edition-route and translator descriptions were corrected locally; direct primary metadata checks remain open for three sources. |

Counts and their definitions are in the [Collection Inventory](collection-inventory.md). Philosopher and Idea “depth” figures are compared with prior editorial guidance and are not universal minimums. The 5,000-word Library requirement is the explicit threshold.

## Homepage quotation source checks

These checks establish the wording and passage against the named primary-text edition. They do not complete the collection-wide copyright review or establish that an English rendering is public domain in every jurisdiction.

| Quote | Source and passage checked | Result and local status |
|---|---|---|
| Socrates, “The unexamined life is not worth living.” | Plato, *Apology* 38a, Jowett; [Project Gutenberg 1656](https://www.gutenberg.org/files/1656/1656-h/1656-h.htm). | Wording and passage match the dialogue. Attribution remains qualified as “Socrates, as represented by Plato,” not a verified trial transcript. |
| Epictetus, “Of things some are in our power, and others are not.” | *Enchiridion* I, Long; [Project Gutenberg 10661](https://www.gutenberg.org/files/10661/10661-h/10661-h.htm). | Wording and opening locator match the named translation. |
| Laozi, “The highest excellence is like (that of) water.” | *Tao Teh King* VIII.1, Legge; [Project Gutenberg 216](https://www.gutenberg.org/cache/epub/216/pg216-images.html). | Wording and chapter locator match Legge. Attribution appropriately notes the traditional association and layered authorship. |
| Marcus Aurelius, “Short then is the time which every man lives.” | *Meditations* III.10, Long; [Project Gutenberg 15877](https://www.gutenberg.org/files/15877/15877-h/15877-h.htm). | The exact passage is Book III, section 10. Local metadata was corrected from Book II to Book III. The stable quote slug still contains `ii-10` to preserve the existing identity. |
| Augustine, “Our heart is restless, until it repose in Thee.” | *Confessions* I.1, Pusey; [Project Gutenberg 3296](https://www.gutenberg.org/cache/epub/3296/pg3296-images.html). | Exact wording appears within the longer prayerful sentence. The work and passage attribution are accurate. |
| Nietzsche, “One must still have chaos in one, to give birth to a dancing star.” | *Thus Spake Zarathustra*, Prologue §5, Common; [Project Gutenberg 1998](https://www.gutenberg.org/files/1998/1998-h/1998-h.htm). | Wording and locator match the translation; the line is spoken by Zarathustra, as the displayed attribution notes. |
| David Hume, “Custom, then, is the great guide of human life.” | *An Enquiry Concerning Human Understanding*, V.I; [Project Gutenberg 9662](https://www.gutenberg.org/cache/epub/9662/pg9662-images.html). | Wording and section context match. The accompanying context avoids presenting this as an endorsement of all social customs. |
| Confucius, “Is it not pleasant to learn with a constant perseverance and application?” | *Analects* I.1, Legge; [Project Gutenberg 4094](https://www.gutenberg.org/files/4094/4094-h/4094-h.htm) and [Wikisource, Book I](https://en.wikisource.org/wiki/The_Chinese_Classics/Volume_1/Confucian_Analects/Book_1). | Wording and locator match Legge. “As recorded in the Analects” appropriately identifies the compiled textual tradition. |
| René Descartes, “I was a substance whose whole essence or nature consists only in thinking.” | *Discourse on the Method*, Part IV, Veitch; [Project Gutenberg 59](https://www.gutenberg.org/files/59/59-h/59-h.htm). | The wording is an excerpt from the Part IV argument and is not a standalone slogan. |
| Aristotle, “Happiness is a kind of Working.” | *Nicomachean Ethics* IX.9 (1170a), Chase; [Project Gutenberg 8438](https://www.gutenberg.org/files/8438/8438-h/8438-h.htm). | The passage is Book IX, chapter 9, not Book I, chapter 10. Local metadata was corrected; the old slug is retained for identity stability. “Working” is Chase’s dated rendering, as the context explains. |

Direct opens of some Gutenberg pages intermittently returned HTTP 503 during this audit; the exact wording and locator were checked using available primary-text indexing/snippets where needed. This is not a successful live-link or uptime test for every source URL.

## Citation, originality, and rights findings

- No unresolved citation source IDs were found in the local structured records. This is a structural result, not a claim-support result.
- The Idea article set has 824 paragraph citations; 215 lack a precise locator. Only 15 Ideas list at least one primary text. Each of the 30 records received one central-claim and first-relation spot-check; remaining claims and most paragraph-level support remain open.
- The Philosopher set has locally structured sources for every expansion. Each of the 35 profiles received one biography or central-claim spot-check; remaining claims and passages remain open. The Hobbes locator and Avicenna source-locator issues are documented in the philosopher report.
- Library records have primary and scholarly/context sources wired to every article paragraph. All passage-to-claim support, work dates, attribution traditions, and detailed textual interpretations remain unverified apart from specifically noted examples and quote locators.
- No fabricated source was confirmed during the structural pass. The source catalog was not exhaustively validated against every publisher, edition, or cited claim, so this is not a collection-wide “none exist” finding.
- Exact paragraph string scans found no duplicate Library prose; this does not detect paraphrase, generic filler, unsupported interpretation, or conceptual repetition. Philosopher and Idea reports document overlapping topics for editorial review. No plagiarism scan was run.
- The quote audit above reviewed the 10 homepage entries. It did not review every quotation or excerpt in all 95 articles. Translation-specific copyright and jurisdictional reuse status remain unverified.
- Local artwork metadata and file associations are present as described in the collection reports. This does not establish chain of title for original Aporia illustrations or re-verify every external image license.

## Evidence-backed corrections recorded in the local tree

1. Restored malformed quotation marks, apostrophes, dashes, and section locators in ten Idea records. A focused unit test checks the affected strings and the intended Republic locators.
2. Corrected the Aristotle featured quote locator to *Nicomachean Ethics* IX.9 (1170a), retaining its existing slug.
3. Corrected the Marcus Aurelius featured quote locator to *Meditations* III.10, retaining its existing slug.
4. The Aristotle profile relationship points to the valid `nicomachean-ethics` work slug and has a unit regression check.
5. Corrected Avicenna's prose to mark the birth year as uncertain, based on the cited SEP account; an added unit regression covers the correction.

These are local source changes only. No Supabase publication, migration, or deployment occurred.

## Disposition

This audit establishes a reproducible inventory and identifies correction and review work. It does **not** establish that all 95 articles are academically verified, that all citations support nearby claims, that all artwork/translation rights are cleared worldwide, or that the hosted catalog matches local source. See the [Issue and Resolution Tracker](issue-resolution-tracker.md) for record-level review status and remaining work.
