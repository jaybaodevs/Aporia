import { readFile, writeFile } from 'node:fs/promises';

const path = 'docs/content/LIBRARY-EXPANSION-TRACKER.md';
const lines = (await readFile(path, 'utf8')).split(/\r?\n/u);
const updates = {
  13: '| 13 | The Sayings of Mencius | sayings-of-mencius | 55 | 5,000+ | Legge primary text and SEP Mencius cited paragraph by paragraph; claim review pending | Legge/Gutenberg text retained; chapter and translation comparison pending | Mencius relationship added; validate rendered route | 5,254 words; editorial review pending | Incomplete |',
  14: '| 14 | The Dhammapada | dhammapada | 62 | 5,000+ | Müller primary text and Buddhist ethics scholarship cited paragraph by paragraph; claim review pending | Existing Müller/Gutenberg translation retained; Pali and translation scope review pending | Tradition and relationship review pending; validate rendered route | 5,235 words; editorial review pending | Incomplete |',
  15: '| 15 | The Song Celestial (Bhagavad Gita) | bhagavad-gita-song-celestial | 59 | 5,000+ | Arnold primary text, IEP and SEP references cited paragraph by paragraph; claim review pending | Arnold’s poetic translation and Mahabharata context distinguished; edition comparison pending | Related-entry and rendered route review pending | 6,702 words; editorial review pending | Incomplete |',
  16: '| 16 | The Upanishads (Sacred Books of the East) | upanishads-sacred-books-east | 56 | 5,000+ | Gutenberg primary source, IEP Upanishads, and SEP references cited paragraph by paragraph; claim review pending | Linked 1900 anthology contains selected Kauṣītaki Upanishad passages, not the full Upanishads or Müller’s complete SBE volume | Scope and rendered route review pending | 5,055 words; editorial review pending | Incomplete |',
  17: '| 17 | Discourse on Method | discourse-on-method | 52 | 5,000+ | Veitch primary text and SEP Descartes references cited paragraph by paragraph; claim review pending | 1637 Discourse distinguished from the separately published Dioptrics, Meteorology, and Geometry; translation review pending | Relationship and rendered route review pending | 5,268 words; editorial review pending | Incomplete |',
  18: '| 18 | Ethics | ethics-spinoza | 50 | 5,000+ | Elwes primary text and SEP Spinoza cited paragraph by paragraph; claim review pending | Existing Elwes/Gutenberg English translation retained; translation comparison pending | Relationship and rendered route review pending | 5,219 words; editorial review pending | Incomplete |',
  19: '| 19 | An Enquiry Concerning Human Understanding | enquiry-human-understanding | 51 | 5,000+ | Hume primary text, SEP Hume, and SEP induction entry cited paragraph by paragraph; claim review pending | Posthumous 1777 arrangement and Selby-Bigge editorial apparatus noted; original English, not a translation | Relationship and rendered route review pending | 5,275 words; editorial review pending | Incomplete |',
  20: '| 20 | Critique of Pure Reason | critique-of-pure-reason | 52 | 5,000+ | Meiklejohn primary text and SEP references on metaphysics, idealism, and reason cited paragraph by paragraph; claim review pending | 1781 A and 1787 B editions and Meiklejohn translation limitation noted; critical-edition comparison pending | Relationship and rendered route review pending | 5,002 words; editorial review pending | Incomplete |',
  21: '| 21 | A Vindication of the Rights of Woman | a-vindication-of-the-rights-of-woman | 60 | 5,000+ | Wollstonecraft primary text, SEP Wollstonecraft, and SEP Feminist Ethics cited paragraph by paragraph; claim review pending | 1792 English text and its 13-chapter structure noted; edition comparison pending | Relationship and rendered route review pending | 5,323 words; editorial review pending | Incomplete |',
};
for (let index = 0; index < lines.length; index += 1) {
  const match = /^\|\s*(\d+)\s*\|/u.exec(lines[index]);
  if (match && updates[Number(match[1])]) lines[index] = updates[Number(match[1])];
}

const snapshot = lines.findIndex((line) => line.startsWith('The latest static audit reports'));
if (snapshot < 0) throw new Error('Current implementation snapshot paragraph not found.');
lines[snapshot] = 'The latest static audit reports 30 existing works, 21 at or above the numeric 5,000-word threshold, 9 below it, and 110,570 total substantive article words. The 21 local records meeting the numeric target are: *Thus Spoke Zarathustra* (5,146), *The Analects* (5,077), *Apology* (5,046), *The Republic* (5,121), *Symposium* (5,046), *Nicomachean Ethics* (5,807), *The Poetics* (5,011), *The Enchiridion* (5,079), *Meditations* (5,073), *Confessions* (5,157), *The City of God, Volume I* (5,032), *The Daodejing* (5,133), *The Sayings of Mencius* (5,254), *The Dhammapada* (5,235), *The Song Celestial* (6,702), *The Upanishads selection* (5,055), *Discourse on Method* (5,268), *Ethics* (5,219), *An Enquiry Concerning Human Understanding* (5,275), *Critique of Pure Reason* (5,002), and *A Vindication of the Rights of Woman* (5,323). Reading estimates are calculated at 250 words per minute. These are local authored static records, not hosted drafts. Numeric depth is not editorial approval: all 21 remain incomplete pending claim-level review, edition/access verification, relationship/render review, and final editorial review.';
const sources = lines.findIndex((line) => line.startsWith('Primary and scholarly references are present for all'));
if (sources < 0) throw new Error('Source verification paragraph not found.');
lines[sources] = 'Primary and scholarly references are present for all 21 numerically expanded articles, with paragraph-level citations recorded in each article. Batch seven uses Project Gutenberg primary texts and SEP scholarship for Hume, Kant, and Wollstonecraft. Citation presence does not establish full claim verification. Link accessibility, exact passage coverage, translation choices, relationships, and complete editorial review remain pending. The focused Library/work-profile Playwright run previously passed 49 of 58 tests and failed 9; investigate those existing card-navigation, profile/search, and work-profile expectation failures before claiming browser regression coverage.';

const ledger = lines.findIndex((line) => line === '## Batch completion ledger');
if (ledger < 0) throw new Error('Batch completion ledger not found.');
const batchRows = [
  '| 5 | Sayings of Mencius, Dhammapada, Bhagavad Gita | 3/3 meet numeric depth; 0/3 fully reviewed | Primary and scholarly citations added; claim, edition, translation, and editorial verification remain |',
  '| 6 | Upanishads selection, Discourse on Method, Ethics | 3/3 meet numeric depth; 0/3 fully reviewed | Edition scope for the Gutenberg Upanishads selection clarified; claim, edition, relationship, and editorial verification remain |',
  '| 7 | Enquiry Concerning Human Understanding, Critique of Pure Reason, A Vindication of the Rights of Woman | 3/3 meet numeric depth; 0/3 fully reviewed | Primary and SEP citations added paragraph by paragraph; claim, edition/access, relationship, route, and editorial verification remain |',
  '| 8–10 | Remaining 9 works in plan order | 0/9 | Research and write in three-work groups |',
];
const batchTableHeader = lines.findIndex((line) => line.startsWith('| Batch | Works | Complete | Notes |'));
if (batchTableHeader < 0) throw new Error('Batch table not found.');
const batchTableEnd = lines.findIndex((line, index) => index > batchTableHeader && !line.startsWith('|'));
lines.splice(batchTableHeader + 2, batchTableEnd - (batchTableHeader + 2), ...batchRows);
const latestRows = [
  '| The Sayings of Mencius | 5,254 | 22 min | Legge primary text and SEP | Incomplete pending claim, translation, relationship, and editorial review |',
  '| The Dhammapada | 5,235 | 21 min | Müller primary text and Buddhist ethics scholarship | Incomplete pending claim, translation, relationship, and editorial review |',
  '| The Song Celestial (Bhagavad Gita) | 6,702 | 27 min | Arnold primary text, IEP, and SEP | Incomplete pending claim, edition, relationship, and editorial review |',
  '| The Upanishads selection | 5,055 | 21 min | Gutenberg excerpt, IEP, and SEP | Incomplete pending claim, corpus scope, relationship, and editorial review |',
  '| Discourse on Method | 5,268 | 22 min | Veitch primary text and SEP | Incomplete pending claim, edition, relationship, and editorial review |',
  '| Ethics | 5,219 | 21 min | Elwes primary text and SEP | Incomplete pending claim, translation, relationship, and editorial review |',
  '| An Enquiry Concerning Human Understanding | 5,275 | 22 min | Hume primary text, SEP Hume, and SEP induction entry | Incomplete pending claim, edition, relationship, and editorial review |',
  '| Critique of Pure Reason | 5,002 | 21 min | Meiklejohn primary text and SEP | Incomplete pending A/B edition, claim, relationship, and editorial review |',
  '| A Vindication of the Rights of Woman | 5,323 | 22 min | Wollstonecraft primary text and SEP | Incomplete pending claim, edition, relationship, and editorial review |',
];
for (let index = lines.length - 1; index >= 0; index -= 1) {
  if (latestRows.includes(lines[index])) lines.splice(index, 1);
}
const latestTableHeader = lines.findIndex((line) => line.startsWith('| Work | Current substantive words |'));
const latestTableEnd = lines.findIndex((line, index) => index > latestTableHeader && !line.startsWith('|'));
if (latestTableHeader < 0 || latestTableEnd < 0) throw new Error('Latest authored article table not found.');
lines.splice(latestTableEnd, 0, ...latestRows);
const remainder = lines.findIndex((line) => line.startsWith('The other '));
if (remainder < 0) throw new Error('Collection remainder paragraph not found.');
lines[remainder] = 'The other 9 works remain below the 5,000-word threshold. Combined collection depth is 110,570 words, leaving 39,430 words to reach the 150,000-word minimum. This is a numeric audit only; it does not certify factual accuracy, source accessibility, translation suitability, rights, or editorial quality.';

await writeFile(path, lines.join('\n'));
