import { readFile, writeFile } from 'node:fs/promises';

const trackerPath = 'docs/content/LIBRARY-EXPANSION-TRACKER.md';
const tracker = (await readFile(trackerPath, 'utf8')).split(/\r?\n/u);
const replacements = {
  22: '| 22 | Utilitarianism | `utilitarianism-mill` | 59 | 5,000+ | Mill primary text and SEP Mill scholarship cited paragraph by paragraph; claim-level review pending | Project Gutenberg ebook 11224, seventh edition (1879); original English, not a translation; compare critical editions where wording matters | Mill and utility-idea links added; verify relations and rendered route | 5,607 words; final editorial review pending | Incomplete |',
  23: '| 23 | On Liberty | `on-liberty` | 56 | 5,000+ | Mill primary text, SEP Mill, and SEP freedom-of-speech scholarship cited paragraph by paragraph; claim-level review pending | Project Gutenberg ebook 34901, Walter Scott edition with W. L. Courtney introduction; original English; historical scope and exclusions need review | Mill and Utilitarianism links added; verify relations and rendered route | 5,316 words; final editorial review pending | Incomplete |',
  24: '| 24 | The Souls of Black Folk | `souls-of-black-folk` | 51 | 5,000+ | Du Bois primary text and IEP scholarship cited paragraph by paragraph; Library of Congress context recorded; claim-level review pending | Project Gutenberg ebook 408; English text of the 1903 work; compare copy text with a scholarly edition and read period terminology in context | Du Bois and double-consciousness links added; verify relations and rendered route | 5,220 words; final editorial review pending | Incomplete |',
};
for (let index = 0; index < tracker.length; index += 1) {
  const match = /^\|\s*(\d+)\s*\|/u.exec(tracker[index]);
  if (match && replacements[Number(match[1])]) tracker[index] = replacements[Number(match[1])];
}

const snapshotIndex = tracker.findIndex((line) => line.startsWith('The latest static audit reports'));
if (snapshotIndex < 0) throw new Error('Tracker snapshot not found.');
tracker[snapshotIndex] = 'The latest static audit reports 30 existing works, 24 at or above the numeric 5,000-word threshold, 6 below it, and 126,547 total substantive article words. The 24 local records meeting the numeric target are: *Thus Spoke Zarathustra* (5,146), *The Analects* (5,077), *Apology* (5,046), *The Republic* (5,121), *Symposium* (5,046), *Nicomachean Ethics* (5,807), *The Poetics* (5,011), *The Enchiridion* (5,079), *Meditations* (5,073), *Confessions* (5,157), *The City of God, Volume I* (5,032), *The Daodejing* (5,133), *The Sayings of Mencius* (5,254), *The Dhammapada* (5,235), *The Song Celestial* (6,702), *The Upanishads selection* (5,055), *Discourse on Method* (5,268), *Ethics* (5,219), *An Enquiry Concerning Human Understanding* (5,275), *Critique of Pure Reason* (5,002), *A Vindication of the Rights of Woman* (5,323), *Utilitarianism* (5,607), *On Liberty* (5,316), and *The Souls of Black Folk* (5,220). Reading estimates use 250 words per minute. These are local authored records, not hosted drafts. Numeric depth is not editorial approval: all 24 remain incomplete pending claim-level review, edition/access verification, relationship/render review, and final editorial review.';

const sourceIndex = tracker.findIndex((line) => line.startsWith('Primary and scholarly references are present for all'));
if (sourceIndex < 0) throw new Error('Tracker source coverage note not found.');
tracker[sourceIndex] = 'Primary and scholarly references are present for all 24 numerically expanded articles, with paragraph-level citations recorded in each article. Batch eight uses Project Gutenberg primary texts with SEP scholarship for Mill and IEP scholarship for Du Bois; the Library of Congress is also recorded for historical context. Citation presence does not establish complete claim verification. Link accessibility, exact passage coverage, translation and edition choices, relationships, and full editorial review remain pending. The focused Library/work-profile Playwright run previously passed 49 of 58 tests and failed 9; investigate those existing card-navigation, profile/search, and work-profile expectation failures before claiming browser regression coverage.';

const batchHeader = tracker.findIndex((line) => line.startsWith('| Batch | Works | Complete | Notes |'));
if (batchHeader < 0) throw new Error('Tracker batch ledger not found.');
const oldBatch = tracker.findIndex((line) => line.startsWith('| 8–10 |'));
if (oldBatch >= 0) {
  tracker.splice(oldBatch, 1,
    '| 8 | Utilitarianism, On Liberty, The Souls of Black Folk | 3/3 meet numeric depth; 0/3 fully reviewed | Project Gutenberg primary texts and SEP/IEP scholarship cited paragraph by paragraph; claim, edition, route, and editorial verification remain |',
    '| 9–10 | Remaining 6 works in plan order | 0/6 | Research and write in two three-work groups |');
}

const latestRows = [
  '| Utilitarianism | 5,607 | 23 min | Mill primary text and SEP Mill | Incomplete pending claim, proof, justice, and editorial review |',
  '| On Liberty | 5,316 | 22 min | Mill primary text, SEP Mill, and SEP freedom of speech | Incomplete pending claim, harm-boundary, history, and editorial review |',
  '| The Souls of Black Folk | 5,220 | 21 min | Du Bois primary text, IEP, and Library of Congress context | Incomplete pending claim, historical, terminology, and editorial review |',
];
for (let index = tracker.length - 1; index >= 0; index -= 1) {
  if (latestRows.some((row) => row.split('|')[2].trim() === tracker[index].split('|')[2]?.trim())) tracker.splice(index, 1);
}
const latestHeader = tracker.findIndex((line) => line.startsWith('| Work | Current substantive words |'));
const latestEnd = tracker.findIndex((line, index) => index > latestHeader && !line.startsWith('|'));
if (latestHeader < 0 || latestEnd < 0) throw new Error('Latest authored article table not found.');
tracker.splice(latestEnd, 0, ...latestRows);

const remainder = tracker.findIndex((line) => line.startsWith('The other '));
if (remainder < 0) throw new Error('Tracker remainder summary not found.');
tracker[remainder] = 'The other 6 works remain below the 5,000-word threshold. Combined collection depth is 126,547 words, leaving 23,453 words to reach the 150,000-word minimum. This is a numeric audit only; it does not certify factual accuracy, source accessibility, translation suitability, rights, or editorial quality.';
await writeFile(trackerPath, tracker.join('\n'));

const planPath = 'docs/superpowers/plans/2026-11-29-library-reading-room-expansion.md';
const plan = await readFile(planPath, 'utf8');
const update = '\n- Batch eight now has Utilitarianism (5,607 words), On Liberty (5,316), and The Souls of Black Folk (5,220). Each record has paragraph-level citations, chapter-based structure, reader guidance, and links to existing philosopher/idea/work entries. Edition notes identify the Gutenberg seventh edition for Utilitarianism, the Walter Scott On Liberty edition, and the English 1903 Souls text with a scholarly-edition comparison caveat.\n- Batch-eight focused validation passes 11/11. Fresh static audit: 30 works, 24 at or above 5,000 words, 6 below, and 126,547 substantive words. Numeric depth is not editorial approval; claim-level, edition/access, relationship, route, and final review remain open.\n- Tracker updated before batch nine. No Supabase sync, draft save, publication, deployment, commit, or GitHub push was performed.\n';
if (!plan.includes('## Execution update')) throw new Error('Execution update heading not found.');
if (!plan.includes('Batch eight now has Utilitarianism')) await writeFile(planPath, plan.trimEnd() + update);
