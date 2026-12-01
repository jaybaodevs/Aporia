# Library collection audit

**Scope:** the 30 authored Library work records and their expanded editorial prose, editions, related entries, artwork references, and existing generated route output. This is a read-only local-source audit. The public release is static; this report does not claim that these local files match the hosted Supabase catalog.

**Status:** all 30 works now meet the substantive 5,000-word threshold after excluding the five manually recorded direct-quotation spans. *Critique of Pure Reason* was expanded with one source-supported analytical paragraph. One representative opening claim/source-locator pair was checked for each work; this does not clear remaining article claims. Full claim-by-claim academic review, complete external-edition verification, artwork ownership evidence, hosted publication state, and live browser/accessibility QA remain **unverified**. The expansion tracker still leaves research and editorial review open for all 30 works.

## Method and collection totals

Counted whitespace-delimited tokens in each record's authored `sections[].paragraphs[].text` and `sections[].subsections[].paragraphs[].text` in `resources/content/work-expansion.json`. This is the same article-prose scope used by `workArticleWordCount` in `resources/js/content/work-editorial.ts`. Excluded metadata, summary, headings, citations/references, edition notes, reading map, Reader's Companion, relationship cards, navigation/UI text, artwork credits, and the specific direct quotation spans listed below. A word inside scare quotes, a title, or a quoted technical term remains counted. No blanket balanced-quote stripping was used.

The authored article prose totals **157,620 raw words**. Subtracting **19 words of direct quotation** yields **157,601 substantive words**, a mean of **5,253.4** and median of **5,143.5**. The adjusted range is **5,011?6,702**. **30/30** clear 5,000. The result differs from the expansion tracker and UI counters because those count all prose tokens, including direct quotations.

Minutes below are `ceil(adjusted words / 250)`, consistent with the authored reading-time function. There are 549 top-level sections and 1,835 counted paragraphs (including subsection paragraphs). Each paragraph has one or more source references in the authored data; the records contain 89 distinct source entries (32 primary, 57 scholarly/contextual) and 3,628 inline citation markers. Citation presence and source existence do not establish that the cited passage supports every associated claim.

### Per-record inventory

`P/S/?` = primary / scholarly / contextual source entries, following the local inventory classification. Relations are the number of `relatedEntries` for the work. The local key `work:<slug>` is an audit key only; no stable database record ID is present in the checked-in work data.

| Work / slug | Raw → adjusted words | Margin to 5,000 | Min. | Sections / paragraphs | Sources P/S/? | Relations |
|---|---:|---:|---:|---:|---:|---:|
| Thus Spoke Zarathustra / `thus-spoke-zarathustra` | 5,146 → 5,144 | +144 | 21 | 13 / 59 | 1 / 1 / 0 | 3 |
| The Analects / `analects` | 5,077 → 5,077 | +77 | 21 | 14 / 59 | 1 / 1 / 0 | 3 |
| Apology / `apology` | 5,046 → 5,046 | +46 | 21 | 15 / 59 | 1 / 3 / 0 | 3 |
| The Republic / `republic` | 5,121 → 5,121 | +121 | 21 | 9 / 42 | 1 / 3 / 0 | 4 |
| Symposium / `symposium` | 5,046 → 5,046 | +46 | 21 | 9 / 43 | 1 / 2 / 0 | 3 |
| Nicomachean Ethics / `nicomachean-ethics` | 5,807 → 5,807 | +807 | 24 | 11 / 54 | 1 / 2 / 0 | 4 |
| The Poetics / `poetics` | 5,011 → 5,011 | +11 | 21 | 9 / 48 | 1 / 2 / 0 | 2 |
| The Enchiridion / `enchiridion` | 5,079 → 5,079 | +79 | 21 | 18 / 53 | 2 / 2 / 0 | 2 |
| Meditations / `meditations` | 5,073 → 5,073 | +73 | 21 | 19 / 56 | 2 / 2 / 0 | 3 |
| Confessions / `confessions-augustine` | 5,157 → 5,157 | +157 | 21 | 20 / 60 | 1 / 1 / 1 | 2 |
| The City of God, Volume I / `city-of-god-volume-one` | 5,032 → 5,032 | +32 | 21 | 15 / 45 | 1 / 1 / 0 | 1 |
| The Daodejing / `daodejing` | 5,133 → 5,133 | +133 | 21 | 16 / 48 | 1 / 2 / 0 | 1 |
| The Sayings of Mencius / `sayings-of-mencius` | 5,254 → 5,254 | +254 | 22 | 17 / 51 | 1 / 1 / 0 | 2 |
| The Dhammapada / `dhammapada` | 5,235 → 5,235 | +235 | 21 | 18 / 54 | 1 / 2 / 0 | 0 |
| The Song Celestial (Bhagavad Gita) / `bhagavad-gita-song-celestial` | 6,702 → 6,702 | +1,702 | 27 | 22 / 66 | 1 / 2 / 0 | 0 |
| The Upanishads selection / `upanishads-sacred-books-east` | 5,055 → 5,055 | +55 | 21 | 20 / 60 | 1 / 3 / 0 | 0 |
| Discourse on Method / `discourse-on-method` | 5,268 → 5,263 | +263 | 22 | 20 / 60 | 1 / 2 / 0 | 0 |
| Ethics / `ethics-spinoza` | 5,219 → 5,219 | +219 | 21 | 20 / 60 | 1 / 1 / 0 | 0 |
| An Enquiry Concerning Human Understanding / `enquiry-human-understanding` | 5,275 → 5,275 | +275 | 22 | 22 / 67 | 1 / 2 / 0 | 0 |
| Critique of Pure Reason / `critique-of-pure-reason` | 5,112 ? 5,108 | **+108** | 21 | 23 / 70 | 1 / 3 / 0 | 0 |
| A Vindication of the Rights of Woman / `a-vindication-of-the-rights-of-woman` | 5,323 → 5,323 | +323 | 22 | 25 / 75 | 1 / 2 / 0 | 0 |
| Utilitarianism / `utilitarianism-mill` | 5,607 → 5,607 | +607 | 23 | 23 / 69 | 1 / 2 / 0 | 2 |
| On Liberty / `on-liberty` | 5,316 → 5,316 | +316 | 22 | 24 / 72 | 1 / 2 / 0 | 2 |
| The Souls of Black Folk / `souls-of-black-folk` | 5,220 → 5,220 | +220 | 21 | 24 / 72 | 1 / 1 / 1 | 2 |
| Leviathan / `leviathan` | 5,101 → 5,101 | +101 | 21 | 23 / 73 | 1 / 2 / 0 | 3 |
| Second Treatise of Government / `second-treatise-of-government` | 5,052 → 5,052 | +52 | 21 | 23 / 73 | 1 / 2 / 0 | 3 |
| The Social Contract / `social-contract-rousseau` | 5,278 → 5,270 | +270 | 22 | 25 / 80 | 1 / 2 / 0 | 3 |
| The Communist Manifesto / `communist-manifesto` | 5,074 → 5,074 | +74 | 21 | 16 / 64 | 1 / 1 / 0 | 1 |
| On the Duty of Civil Disobedience / `on-the-duty-of-civil-disobedience` | 5,143 → 5,143 | +143 | 21 | 17 / 68 | 1 / 1 / 0 | 1 |
| Beyond Good and Evil / `beyond-good-and-evil` | 5,658 → 5,658 | +658 | 23 | 19 / 76 | 1 / 2 / 0 | 2 |

### Direct-quotation exclusions

These are the only spans deducted as verbatim philosophical text in the independent count. Counts use whitespace tokens. The paragraph/context locator names the exact section and the paragraph within that section; the listed citation locator is the primary-text locator in `work-expansion.json`.

| Work | Exact span excluded | Words | Article paragraph and context | Cited primary source locator |
|---|---|---:|---|---|
| Thus Spoke Zarathustra | `thou shalt` | 2 | “The three transformations and the work of freedom,” paragraph 1: the lion confronts the commanding phrase in the camel/lion/child discussion. The paragraph also quotes the title “On the Three Metamorphoses”; that title is retained. | `gutenberg-zarathustra`, Part I, “On the Three Metamorphoses” |
| Discourse on Method | `I think, therefore I am` | 5 | “The thinking self and the cogito,” paragraph 1: introduced as the Discourse’s famous conclusion, “often rendered” in English, and located in Part IV. | `veitch-discourse`, Part IV |
| Critique of Pure Reason | `All bodies are extended` | 4 | “Analytic and synthetic judgments,” paragraph 1: Kant’s example of an analytic judgment, contrasted with synthetic judgments. | `kant-meiklejohn-4280`, Introduction, IV–VII |
| The Social Contract | `forced to be free` | 4 | “Civil freedom, moral freedom, and obedience,” paragraph 3: the phrase introduces the risk of coercive readings. | `rousseau-social-contract-46333`, Book I, Chapters VII–VIII |
| The Social Contract | `forced to be free` | 4 | “Alienation, freedom, and the terms of the pact,” paragraph 4: Rousseau’s famous claim is revisited in its pact context. | `rousseau-social-contract-46333`, Book I, Chapters IV–VIII |
| **Total** |  | **19** | 5 occurrences across 4 works. |  |

Quoted terminology and scare quotes remain in the count. Examples include Locke’s “enough and as good,” Mill’s “harm to others,” and isolated Descartes/Kant technical phrases; these are short labels or terms, not reproduced passages. Titles, such as “On the Three Metamorphoses,” are also retained. This distinction is why the current raw counter overstates substantive depth by the 19 directly quoted words, while a counter that deletes every balanced quotation mark span would undercount.

The phrase “I think, therefore I am” is treated as a direct English rendering of the cogito and excluded, but its exact match to the linked Veitch edition remains **unverified**; the article itself calls it “often rendered” and points to Part IV. The primary locator is retained so an editor can check the exact edition wording.

## Bibliography, edition, and reading access

`resources/js/content/works.ts` (plus the two original entries in `resources/js/content/library.ts`) supplies bibliographic fields such as `author`, `attribution`, `originalTitle`, `compositionDate`, `translator`, `readingHref`, `readingLabel`, and rights note. `resources/content/work-expansion.json` supplies each expansion’s edition note, source records, paragraph citations, structure, and relationships. All 30 articles cite a primary text and at least one scholarly or contextual reference. The table below shows source entries present locally; its sampled claim checks are documented in the spot-check table that follows.

| Work | Reading action / edition recorded | Primary source and representative scholarly/context source |
|---|---|---|
| Zarathustra | Thomas Common; Project Gutenberg | [PG 1998](https://www.gutenberg.org/ebooks/1998); [SEP: Nietzsche](https://plato.stanford.edu/entries/nietzsche/) |
| Analects | James Legge; Project Gutenberg | [PG 3330](https://www.gutenberg.org/ebooks/3330); [SEP: Confucius](https://plato.stanford.edu/entries/confucius/) |
| Apology | Benjamin Jowett; Project Gutenberg | [PG 1656](https://www.gutenberg.org/ebooks/1656); [SEP: Socrates](https://plato.stanford.edu/entries/socrates/), Plato, and Plato’s shorter ethical works |
| Republic | Benjamin Jowett; Project Gutenberg #1497 in base record | [MIT Internet Classics Archive text](https://classics.mit.edu/Plato/republic.html); [SEP: Plato’s Ethics and Politics in The Republic](https://plato.stanford.edu/entries/plato-ethics-politics/) |
| Symposium | Benjamin Jowett; Project Gutenberg | [MIT Internet Classics Archive text](https://classics.mit.edu/Plato/symposium.html); [SEP: Plato on Friendship and Eros](https://plato.stanford.edu/entries/plato-friendship/) |
| Nicomachean Ethics | Base record identifies D. P. Chase for PG #8438; the expansion cites W. D. Ross / MIT as a separate translation | [PG #8438](https://www.gutenberg.org/ebooks/8438); [MIT Internet Classics Archive, W. D. Ross](https://classics.mit.edu/Aristotle/nicomachaen.html); [SEP: Aristotle Ethics](https://plato.stanford.edu/entries/aristotle-ethics/) |
| Poetics | S. H. Butcher; Project Gutenberg | [MIT Internet Classics Archive text](https://classics.mit.edu/Aristotle/poetics.html); [SEP: Aristotle’s Aesthetics](https://plato.stanford.edu/entries/aristotle-aesthetics/) |
| Enchiridion | Thomas Wentworth Higginson; Project Gutenberg | [PG 45109](https://www.gutenberg.org/ebooks/45109); [MIT Internet Classics Archive text](https://classics.mit.edu/Epictetus/epicench.html); SEP Epictetus |
| Meditations | Meric Casaubon reading action; George Long comparison source | [PG 2680](https://www.gutenberg.org/ebooks/2680); [MIT Internet Classics Archive, Long](https://classics.mit.edu/Antoninus/meditations.html); SEP Marcus Aurelius |
| Confessions | E. B. Pusey; Project Gutenberg | [PG 3296](https://www.gutenberg.org/ebooks/3296); [SEP: Augustine](https://plato.stanford.edu/entries/augustine/); [Georgetown, O’Donnell introduction](https://faculty.georgetown.edu/jod/augustine/introconf.html) |
| City of God, Volume I | Marcus Dods shown in base translator field; expanded note records composite credits | [PG 45304, Volume I](https://www.gutenberg.org/ebooks/45304); SEP Augustine |
| Daodejing | James Legge; Project Gutenberg | [PG 216](https://www.gutenberg.org/ebooks/216); [SEP: Laozi](https://plato.stanford.edu/archives/spr2026/entries/laozi/) |
| Sayings of Mencius | James Legge; Project Gutenberg anthology | [PG 10056](https://www.gutenberg.org/ebooks/10056); [SEP: Mencius](https://plato.stanford.edu/entries/mencius/) |
| Dhammapada | F. Max Müller; Project Gutenberg | [PG 2017](https://www.gutenberg.org/ebooks/2017); SEP Buddha and Buddhist ethics |
| Bhagavad Gita / Song Celestial | Edwin Arnold poetic translation; Project Gutenberg | [PG 2388](https://www.gutenberg.org/ebooks/2388); [IEP: Bhagavad Gita](https://iep.utm.edu/bhagavad-gita/) |
| Upanishads selection | F. Max Müller translation in a 1900 anthology; Project Gutenberg | [PG 12894](https://www.gutenberg.org/ebooks/12894); [IEP: Upanisads](https://iep.utm.edu/upanisad/) |
| Discourse on Method | John Veitch; Project Gutenberg | [PG 59](https://www.gutenberg.org/ebooks/59); [SEP: Descartes’ Method](https://plato.stanford.edu/entries/descartes-method/) |
| Ethics (Spinoza) | R. H. M. Elwes; Project Gutenberg | [PG 3800](https://www.gutenberg.org/ebooks/3800); [SEP: Spinoza](https://plato.stanford.edu/entries/spinoza/) |
| Enquiry Concerning Human Understanding | Original English; Selby-Bigge editorial apparatus | [PG 9662](https://www.gutenberg.org/ebooks/9662); [SEP: Hume](https://plato.stanford.edu/entries/hume/), induction |
| Critique of Pure Reason | J. M. D. Meiklejohn; Project Gutenberg | [PG 4280](https://www.gutenberg.org/ebooks/4280); [SEP: Kant’s Critique of Metaphysics](https://plato.stanford.edu/entries/kant-metaphysics/) |
| Vindication of the Rights of Woman | Original English; Project Gutenberg | [PG 3420](https://www.gutenberg.org/ebooks/3420); [SEP: Wollstonecraft](https://plato.stanford.edu/entries/wollstonecraft/) |
| Utilitarianism | Original English; 1879 seventh edition in reading record | [PG 11224](https://www.gutenberg.org/ebooks/11224); [SEP: Mill](https://plato.stanford.edu/entries/mill/) |
| On Liberty | Original English; Walter Scott edition / W. L. Courtney introduction | [PG 34901](https://www.gutenberg.org/ebooks/34901); SEP Mill and freedom of speech |
| Souls of Black Folk | Original English; 1903 work | [PG 408](https://www.gutenberg.org/ebooks/408); [IEP: W. E. B. Du Bois](https://iep.utm.edu/web-dubois/); Library of Congress biography |
| Leviathan | Original English; 1651 text | [PG 3207](https://www.gutenberg.org/ebooks/3207); [SEP: Hobbes’s Moral and Political Philosophy](https://plato.stanford.edu/entries/hobbes-moral/) |
| Second Treatise of Government | Original English; PG text notes Macpherson-edited source copy | [PG 7370](https://www.gutenberg.org/ebooks/7370); [SEP: Locke’s Political Philosophy](https://plato.stanford.edu/entries/locke-political/) |
| Social Contract | G. D. H. Cole; Project Gutenberg | [PG 46333](https://www.gutenberg.org/ebooks/46333); [SEP: Rousseau’s Social Contract](https://plato.stanford.edu/entries/rousseau/) |
| Communist Manifesto | Samuel Moore translation; Friedrich Engels edition noted | [PG 61](https://www.gutenberg.org/ebooks/61); [SEP: Marx](https://plato.stanford.edu/entries/marx/) |
| Civil Disobedience | Original English; later title recorded | [PG 71](https://www.gutenberg.org/ebooks/71); [SEP: Civil Disobedience](https://plato.stanford.edu/entries/civil-disobedience/) |
| Beyond Good and Evil | Helen Zimmern; Project Gutenberg | [PG 4363](https://www.gutenberg.org/ebooks/4363); SEP Nietzsche moral/political philosophy |

### Representative claim/source spot-check

For each work, I checked the opening editorial paragraph against its cited primary-text locator and one cited scholarly/context source. “Supported” applies only to that sampled claim. It does not clear later paragraphs, every citation, or all author/date claims. The local `readingHref` fields were inspected, but the table is not a live-app navigation or accessibility test. Remaining unverified areas for every row include later expansion claims and their source matches, full edition history and disputed attribution beyond the notes below, live rendering, artwork rights, and hosted publication state.

| Work / slug | Claim and primary-text locator checked | Source check and result | Remaining Unverified |
|---|---|---|---|
| Zarathustra / `thus-spoke-zarathustra` | Literary, dramatic form; [PG 1998, Prologue and Part I](https://www.gutenberg.org/files/1998/1998-h/1998-h.htm), including “On the Three Metamorphoses” | [SEP: Nietzsche](https://plato.stanford.edu/entries/nietzsche/) discusses Nietzsche’s difficult literary writing. Core framing supported. | Edition history and other interpretive claims. |
| Analects / `analects` | Received twenty-book collection; [PG 3330, Books I–XX](https://www.gutenberg.org/cache/epub/3330/pg3330-images.html) | [SEP: Confucius](https://plato.stanford.edu/entries/confucius/) discusses the transmitted twenty chapters and competing accounts of compilation. Supported. | Exact formation chronology. |
| Apology / `apology` | Plato’s literary presentation of Socrates’ trial defense; [PG 1656, 17a–18a](https://www.gutenberg.org/ebooks/1656) | [SEP: Socrates](https://plato.stanford.edu/entries/socrates/) covers the Socratic problem; [SEP: Plato’s shorter ethical works](https://plato.stanford.edu/entries/plato-ethics-shorter/) discusses the *Apology*. Supported; the article appropriately avoids claiming a verbatim transcript. | The historical speech’s exact wording. |
| Republic / `republic` | Dialogue and city–soul inquiry; [MIT text, Books II–IV, 368c–445e](https://classics.mit.edu/Plato/republic.html) | [SEP: Republic](https://plato.stanford.edu/entries/plato-ethics-politics/) supports the structural and interpretive framing. Core claim supported; edition-note mismatch described below. | Exact metadata for PG #1497 and later article claims. |
| Symposium / `symposium` | Nested oral-report frame; [MIT text, 172a–174a](https://classics.mit.edu/Plato/symposium.html) and [PG #1600 frame](https://www.gutenberg.org/files/1600/1600-h/1600-h.htm) | [SEP: Plato on Friendship and Eros](https://plato.stanford.edu/entries/plato-friendship/) supports the work’s setting and interpretive frame. Supported; edition-note mismatch described below. | Claims about the historical Diotima or later speeches. |
| Nicomachean Ethics / `nicomachean-ethics` | Inquiry begins from actions and goods; [PG #8438, Book I, Chapter I](https://www.gutenberg.org/files/8438/8438-h/8438-h.htm) | [SEP: Aristotle’s Ethics](https://plato.stanford.edu/entries/aristotle-ethics/) supports the human-good framing. Core claim supported; PG identifies D. P. Chase, not the base field’s Peters, and expansion cites Ross/MIT. | Which edition the page should describe and further translation-dependent claims. |
| Poetics / `poetics` | Broad inquiry into poetic art, with tragedy and epic emphasized; [MIT text, chapters 1–5](https://classics.mit.edu/Aristotle/poetics.html) | [SEP: Aristotle’s Aesthetics](https://plato.stanford.edu/entries/aristotle-aesthetics/) discusses the treatise’s plan, mimesis, and genres. Supported; edition-note mismatch described below. | Textual completeness and disputed interpretations beyond the sampled claim. |
| Enchiridion / `enchiridion` | Short handbook form; [PG #45109, §I](https://www.gutenberg.org/files/45109/45109-h/45109-h.htm) | [SEP: Epictetus](https://plato.stanford.edu/entries/epictetus/) says the *Encheiridion* abridges the *Discourses* and discusses Arrian’s transmission role. Supported. | Exact handbook compilation history and other ethical interpretations. |
| Meditations / `meditations` | Self-directed reflections rather than a public treatise; [PG #2680, Books I–XII](https://www.gutenberg.org/files/2680/2680-h/2680-h.htm) | [SEP: Marcus Aurelius](https://plato.stanford.edu/entries/marcus-aurelius/) describes the *Meditations* as written to and for Marcus himself. Supported. | Dating of individual notes and claims beyond the cited passage. |
| Confessions / `confessions-augustine` | First-person recollection as philosophical and religious writing; [PG #3296](https://www.gutenberg.org/ebooks/3296) | [SEP: Augustine](https://plato.stanford.edu/entries/augustine/) describes the *Confessiones* as first-person philosophy and distinguishes its late antique setting. Supported. | Full structural and theological interpretation. |
| City of God, Volume I / `city-of-god-volume-one` | Volume I covers Books I–XIII; [PG #45304, title page and contents](https://www.gutenberg.org/cache/epub/45304/pg45304-images.html) | Primary volume confirms scope and composite translator credits; [SEP: Augustine](https://plato.stanford.edu/entries/augustine/) supplies broader context. Supported; base translator field is incomplete as described below. | Full argument across the 22-book work. |
| Daodejing / `daodejing` | Traditional Laozi attribution and layered textual history; [PG #216, chapters 1–81](https://www.gutenberg.org/files/216/216-h/216-h.htm) | [SEP: Laozi](https://plato.stanford.edu/archives/spr2026/entries/laozi/) discusses attribution, textual history, and early manuscripts. Supported. | Precise date and formation of the received arrangement. |
| Sayings of Mencius / `sayings-of-mencius` | Dialogues, debates, and remembered sayings; [PG #10056, 1A1 and book divisions](https://www.gutenberg.org/cache/epub/10056/pg10056.html.utf8) | [SEP: Mencius](https://plato.stanford.edu/entries/mencius/) discusses the received collection and its compilation/revision. Supported. | Exact chronology of compilation. |
| Dhammapada / `dhammapada` | Pali verse collection and caution about historical attribution; [PG #2017, contents and numbered verses](https://www.gutenberg.org/cache/epub/2017/pg2017-images.html) | [SEP: Buddha](https://plato.stanford.edu/entries/buddha/) discusses limits of reconstructing the historical Buddha. Caution is supported. | Title etymology and verse-level attribution were not verified against Dhammapada-specific scholarship. |
| Bhagavad Gita / `bhagavad-gita-song-celestial` | Arjuna–Krishna dialogue within an epic battle; [PG #2388, Chapters I and XVIII](https://www.gutenberg.org/cache/epub/2388/pg2388-images.html) | [IEP: Bhagavad Gita](https://iep.utm.edu/bhagavad-gita/) discusses its Mahabharata setting and eighteen chapters. Supported. | Later interpretive disagreements and Arnold translation choices. |
| Upanishads selection / `upanishads-sacred-books-east` | Linked text is a selection, not the complete corpus; [PG #12894, anthology contents and Kausitaki section](https://www.gutenberg.org/cache/epub/12894/pg12894-images.html) | [IEP: Upanishads](https://iep.utm.edu/upanisad/) discusses the diversity of texts. PG confirms the anthology/editor, Müller translation, and selected passages. Supported. | Selection history against a critical edition. |
| Discourse on Method / `discourse-on-method` | Six-part Discourse distinguished from three accompanying essays; [PG #59, Parts I–VI](https://www.gutenberg.org/files/59/59-h/59-h.htm) | [SEP: Descartes’ Method](https://plato.stanford.edu/entries/descartes-method/) and [SEP: Descartes](https://plato.stanford.edu/entries/descartes/) support publication context. Core claim supported. | Exact match of “I think, therefore I am” to Veitch’s wording remains Unverified. |
| Ethics / `ethics-spinoza` | Five-part argument from metaphysics toward mind, affects, and freedom; [PG #3800, Parts I–V](https://www.gutenberg.org/files/3800/3800-h/3800-h.htm) | [SEP: Spinoza](https://plato.stanford.edu/entries/spinoza/) supports the metaphysical and ethical framing. Supported. | Interpretive claims beyond the sampled overview. |
| Enquiry Concerning Human Understanding / `enquiry-human-understanding` | Inquiry into understanding and belief; [PG #9662, Sections I–XII](https://www.gutenberg.org/files/9662/9662-h/9662-h) | [SEP: Hume](https://plato.stanford.edu/entries/hume/) and [SEP: Problem of Induction](https://plato.stanford.edu/entries/induction-problem/) support its epistemic and inductive concerns. Supported. | Detailed editorial history and later claims. |
| Critique of Pure Reason / `critique-of-pure-reason` | 5,112 ? 5,108 | **+108** | 21 | 23 / 70 | 1 / 3 / 0 | 0 |
| Vindication / `a-vindication-of-the-rights-of-woman` | Education and virtue as moral-political arguments; [PG #3420, Introduction and Chapters 1–13](https://www.gutenberg.org/cache/epub/3420/pg3420.html) | [SEP: Wollstonecraft](https://plato.stanford.edu/entries/wollstonecraft/) supports the educational and political framing. Supported. | Later interpretive claims. |
| Utilitarianism / `utilitarianism-mill` | Happiness, pleasures, moral rules, and justice; [PG #11224, Chapters I–V](https://www.gutenberg.org/files/11224/11224-h/11224-h.htm) | [SEP: Mill](https://plato.stanford.edu/entries/mill/) and [SEP: Utilitarianism’s history](https://plato.stanford.edu/entries/utilitarianism-history/) support the representative interpretation. Supported. | The specific seventh-edition date was not independently verified. |
| On Liberty / `on-liberty` | Legal and social coercion; [PG #34901, Chapters I–V](https://www.gutenberg.org/files/34901/34901-h/34901-h.htm) | [SEP: Mill](https://plato.stanford.edu/entries/mill/) supports the liberty framing; PG text confirms five-chapter structure and Courtney introduction. Supported. | Full interpretation of later chapters. |
| Souls of Black Folk / `souls-of-black-folk` | Mixed literary, historical, and philosophical structure; [PG #408, Forethought, Chapters I–XIV, Afterthought](https://www.gutenberg.org/cache/epub/408/pg408-images.html) | [IEP: Du Bois](https://iep.utm.edu/web-dubois/) discusses the work’s structure and double consciousness. Supported. | Broader historical claims and contested interpretations. |
| Leviathan / `leviathan` | Argument begins with sensation and proceeds toward political order; [PG #3207, Part I, Chapter I and text-preparation note](https://www.gutenberg.org/cache/epub/3207/pg3207-images.html) | [SEP: Hobbes](https://plato.stanford.edu/entries/hobbes-moral/) supports the political-philosophical framing. PG says its text derives from a Pelican edition based on the first edition. Supported. | Full edition comparison and Parts III–IV interpretation. |
| Second Treatise / `second-treatise-of-government` | Natural freedom/equality and the origins of political power; [PG #7370, Book II, Chapter I, §§4–8](https://www.gutenberg.org/files/7370/7370-h/7370-h.htm) | [SEP: Locke’s Political Philosophy](https://plato.stanford.edu/entries/locke-political/) supports natural rights, consent, and political authority. Supported. | Exact editorial source-copy history and later interpretations. |
| Social Contract / `social-contract-rousseau` | Legitimate authority, association, and freedom; [PG #46333, Book I, Chapters I–IX](https://www.gutenberg.org/files/46333/46333-h/46333-h.htm) | [SEP: Rousseau](https://plato.stanford.edu/entries/rousseau/) supports the political-philosophy framing. Supported. | Exact Cole wording for the excluded quotation and contested readings. |
| Communist Manifesto / `communist-manifesto` | Political-pamphlet rhetoric and opening Preamble; [PG #61, Preamble](https://www.gutenberg.org/files/61/61-h/61-h.htm) | [SEP: Marx](https://plato.stanford.edu/entries/marx/) supports historical and political context. Supported. | Full historical-audience and prediction claims. |
| Civil Disobedience / `on-the-duty-of-civil-disobedience` | Title history and 1849 publication; [PG #71, title/publication note](https://www.gutenberg.org/cache/epub/71/pg71-images.html) | [SEP: Civil Disobedience](https://plato.stanford.edu/entries/civil-disobedience/) supplies conceptual context; PG explicitly gives original title “Resistance to Civil Government.” Supported. | Later movement influence claims. |
| Beyond Good and Evil / `beyond-good-and-evil` | Opening critique of philosophers’ assumptions about truth; [PG #4363, Preface and §§1–4](https://www.gutenberg.org/files/4363/4363-h/4363-h.htm) | [SEP: Nietzsche’s Moral and Political Philosophy](https://plato.stanford.edu/entries/nietzsche-moral-political/) cautions against flattening Nietzsche into a systematic doctrine. Supported. | Contested interpretive readings and claims beyond the opening. |

### Edition/access findings

- **Corrected locally - Nicomachean Ethics:** the base translator now identifies D. P. Chase for PG #8438, and the edition note distinguishes it from the separate W. D. Ross/MIT translation. PG #8438 was inaccessible during this remediation, so direct title-page confirmation remains pending; the translator attribution was corroborated by a secondary catalog.
- **Corrected locally - Republic, Symposium, Poetics:** reading actions and visible edition notes now identify the Project Gutenberg destination and distinguish the MIT text as a separate citation. The exact metadata of PG #1497 remains unverified because its title page could not be independently checked in this pass.
- **Corrected locally - City of God, Volume I:** base metadata now credits the composite translation (Dods, Wilson, and J. J. Smith) and identifies Volume I / Books I-XIII. PG #45304 was inaccessible during this remediation; composite credit was corroborated by external catalogs, pending direct title-page verification.
- **Scope disclosed — Upanishads:** the work title is broad, but `editionNote` identifies the Gutenberg text as selected Kauṣītaki passages in the 1900 anthology, not the complete Upanishads or a complete Müller volume. This disclosure is present; exact anthology attribution and completeness were not independently checked against a complete critical source in this pass.
- The remaining edition descriptions generally identify a named translation or original-English edition and caution readers about historical translation choices. These are authored claims, not independent verification. Many are nineteenth-century translations; translation-specific public-domain status and modern-edition equivalence remain unverified.
- The generic action text is “Read the linked edition at Project Gutenberg” for records constructed through `makeWork`; the direct route is the authored `readingHref`. An external source reference in `sources[]` is not itself the reading action. Link reachability and whether every linked record provides the described complete readable edition were not checked for every work.
- `makeWork` states that Project Gutenberg identifies the edition as public domain in the United States and warns that status varies by jurisdiction and edition. This caveat is displayed. The legal status of each translation in every relevant jurisdiction was not determined.

## Content and bibliographic review status

Authorship, original-title, composition/date, translator/editor, and work-form fields were inspected across all 30 base records. The expansions describe transmission/form distinctions for many records (dialogue and reported speech in Plato; compilation and anthology boundaries for Mencius and Upanishads; Arrian’s role for the Enchiridion; retrospective narrative for Augustine; edition history for Kant/Hume; and original-English versus translated works). Those distinctions are editorially useful. This pass did not independently verify all dates, authorship traditions, disputed attribution, textual histories, or each article interpretation against a scholarly edition. Mark these claim groups **unverified**, not passed.

Every article paragraph has an inline source ID and locator, with at least one primary-text source and at least one scholarly/contextual source per work. All referenced source IDs resolved to the record’s local `sources[]` list. This verifies citation wiring and locator presence only. The tracker at `docs/content/LIBRARY-EXPANSION-TRACKER.md` says claim-level review is pending; that remains the correct status. A link that resolves, or a locator string that exists, is not evidence that the cited passage supports the claim. No claim-by-claim source map, comprehensive quote-attribution check, plagiarism screening, or semantic-repetition review was completed. A static scan found no exact duplicate article paragraphs; it does not detect paraphrase or conceptual repetition.

## Related records

There are 52 cited `relatedEntries` across 22 works. The 8 works with no documented related entries are Dhammapada, Bhagavad Gita, the Upanishads selection, Discourse on Method, Spinoza’s Ethics, Hume’s Enquiry, Critique of Pure Reason, and Vindication of the Rights of Woman. This is a count, not a finding that those records need more links. Relation targets resolve against local catalog slugs, relations carry citations, and there were no exact duplicate source/target/type rows in the checked-in work data. The claims supporting those edges were not verified against source passages.

The current relation shape records `targetKind`, `targetSlug`, `targetTitle`, `relation`, `note`, and citations. It has no explicit direction/symmetry, verification status, editorial-review status, or stable target record ID. Treat the current data as editorial related-content records, not verified graph edges for the future network.

## Artwork and rendered editorial access

All 30 expected local files `public/images/works/<slug>.svg` exist. `workArtwork` in `resources/js/content/artwork.ts` builds a per-work alt string (“Original cover artwork for [title] by [author].”) and visible credit (“Original cover artwork by Aporia.”). The existing `dist/library/works/<slug>/index.html` artifacts contain route-specific work pages, article paragraphs, citation markers, reading map, and artwork references for the 30 slugs. This is static-file inspection only; no JavaScript-disabled browser session or manual assistive-technology review was run.

The code attributes the covers to Aporia and labels them original, but the artwork creation/ownership record is not in the work record or artwork helper. This verifies rendered attribution, not chain of title or licensing. Image proportions, responsive rendering, broken-image fallback, and the deployed artwork were not manually checked.

The page now renders the count as **5,108 substantive words / 21 min** for *Critique of Pure Reason*. The shared utility excludes the four-word direct quotation and derives reading time from that substantive total. Raw/excluded detail is available to explain the difference.

## Findings and remaining status

| ID | Severity | Work / area | Finding | Status |
|---|---|---|---|---|
| LIB-01 | **High** | Critique of Pure Reason | Original article was 4,998 substantive words, two below the minimum. | Locally corrected to 5,108 substantive words with one source-supported paragraph; audit confirms threshold. Not synced or published. |
| LIB-02 | **Medium** | Nicomachean Ethics | Former translator metadata conflicted with the reading action and separate Ross/MIT source. | Local metadata now distinguishes D. P. Chase/PG from Ross/MIT; PG primary metadata remains inaccessible for direct verification. |
| LIB-03 | **Medium** | Republic, Symposium, Poetics | Former edition notes did not distinguish MIT scholarship text from PG reading action. | Local reading descriptions clarified. Exact PG #1497 metadata remains unverified. |
| LIB-04 | **Medium** | City of God, Volume I | Former single-translator field omitted composite credits. | Local metadata now represents composite translator credits and Books I?XIII scope; direct PG title-page check remains pending. |
| LIB-05 | **Unverified** | All works | One representative opening claim and source locator per work was checked in the table above; remaining article claims, authorship/date accuracy beyond checked passages, and interpretation have not had full independent review. | Keep all academic/editorial statuses open beyond the documented spot-check. |
| LIB-06 | **Unverified** | All works | Local record does not encode stable database ID, draft/published state, or revision information; hosted catalog was not queried. | Hosted publication and revision state unknown. |
| LIB-07 | **Unverified** | All covers | Per-work artwork file, alt text, and Aporia credit are present; independent proof of artwork authorship/rights is absent from the inspected data. | Attribution rendered; ownership evidence not checked. |
| LIB-08 | **Unverified** | All reading links | Local hrefs and labels are recorded and selected linked text was checked; full availability, exact destination edition for all works, live navigation/rendering, and jurisdiction-specific reuse status were not checked for every work. | Do not claim full access/rights verification. |
| LIB-09 | **Unverified** | Related entries | Targets and local citations resolve, but relation truth, direction, symmetry, and review status are not represented or source-verified. | Not ready to treat as verified knowledge-network edges. |

One analytical paragraph was added to *Critique of Pure Reason* to satisfy the substantive depth threshold. Local work metadata for four works was also corrected. These content changes remain local; sync/migrate affected Library content before the next push. This audit does not certify the hosted catalog or full editorial/academic quality of the 30 works.
