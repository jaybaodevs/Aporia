import { readFile, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';

const auditResult = spawnSync(process.execPath, ['scripts/library-expansion-audit.mjs'], { encoding: 'utf8' });
if (auditResult.error || auditResult.status !== 0) throw new Error('Could not run the fresh Library expansion audit.');
const audit = JSON.parse(auditResult.stdout);
const trackerPath = 'docs/content/LIBRARY-EXPANSION-TRACKER.md';
const lines = (await readFile(trackerPath, 'utf8')).split(/\r?\n/u);

const finalRows = {
  9: '| 9 | Meditations | `meditations` | 60 | 5,000+ | Long primary text, Casaubon edition record, and SEP references added; claim review pending | Existing Casaubon/Gutenberg link retained; Long added for comparison | Marcus Aurelius, Stoicism, and Enchiridion links added; verify | 5,073 words; review pending | Incomplete |',
  25: '| 25 | Leviathan | `leviathan` | 49 | 5,000+ | Hobbes primary text (Project Gutenberg 3207) and SEP political philosophy; every article paragraph has primary and scholarly citations | English text of the 1651 work; four-part chapter structure recorded; compare a critical edition where textual history or the Latin revision matters | Hobbes, social-contract idea, and Rousseau comparison linked; route and interpretation review pending | 5,101 words; final editorial review pending | Incomplete |',
  26: '| 26 | Second Treatise of Government | `second-treatise-of-government` | 57 | 5,000+ | Locke primary text (Project Gutenberg 7370) and SEP political philosophy; every article paragraph has primary and scholarly citations | Original English; Gutenberg text is based on a Macpherson-edited paperback but omits its introduction and notes; compare a critical edition | Locke and social-contract links added; route and interpretation review pending | 5,052 words; final editorial review pending | Incomplete |',
  27: '| 27 | The Social Contract | `social-contract-rousseau` | 55 | 5,000+ | Rousseau primary text (Project Gutenberg 46333) and SEP Rousseau scholarship; every article paragraph has primary and scholarly citations | G. D. H. Cole English translation in a volume that also contains Discourses; article scope is The Social Contract | Rousseau, social-contract idea, and Hobbes comparison linked; route and interpretation review pending | 5,278 words; final editorial review pending | Incomplete |',
  28: '| 28 | The Communist Manifesto | `communist-manifesto` | 64 | 5,000+ | Marx and Engels primary text (Project Gutenberg 61) and SEP Marx scholarship; every article paragraph has primary and scholarly citations | First published in German in 1848; Gutenberg links the 1888 Samuel Moore English translation edited by Engels | Marx profile linked; gender, empire, and historical-prediction review pending | 5,074 words; final editorial review pending | Incomplete |',
  29: '| 29 | On the Duty of Civil Disobedience | `on-the-duty-of-civil-disobedience` | 59 | 5,000+ | Thoreau primary text (Project Gutenberg 71) and SEP Civil Disobedience scholarship; every article paragraph has primary and scholarly citations | Original English essay first published in 1849 as Resistance to Civil Government; later title and reception are distinguished | Thoreau profile linked; historical context and later-use review pending | 5,143 words; final editorial review pending | Incomplete |',
  30: '| 30 | Beyond Good and Evil | `beyond-good-and-evil` | 59 | 5,000+ | Nietzsche primary text (Project Gutenberg 4363) and SEP Nietzsche moral/political philosophy; every article paragraph has primary and scholarly citations | Helen Zimmern translation reprinted from the 1909–1913 Complete Works; spelling and typography adaptations recorded | Nietzsche profile and Thus Spoke Zarathustra links added; translation and interpretation review pending | 5,658 words; final editorial review pending | Incomplete |',
};

for (let index = 0; index < lines.length; index += 1) {
  const match = /^\|\s*(\d+)\s*\|/u.exec(lines[index]);
  if (match && finalRows[Number(match[1])]) lines[index] = finalRows[Number(match[1])];
}

const baselineIndex = lines.findIndex((line) => line.startsWith('**Baseline:**'));
for (let index = 0; index < baselineIndex; index += 1) {
  if (lines[index].includes('| Leviathan, Second Treatise of Government, The Social Contract |') ||
      lines[index].includes('| The Communist Manifesto, On the Duty of Civil Disobedience, Beyond Good and Evil |')) {
    lines.splice(index, 1);
    index -= 1;
  }
}

const allExpanded = audit.works.map((work) => `*${work.title}* (${work.wordCount.toLocaleString('en-US')})`).join(', ');
const snapshotIndex = lines.findIndex((line) => line.startsWith('The latest static audit reports'));
if (snapshotIndex < 0) throw new Error('Tracker static-audit snapshot not found.');
lines[snapshotIndex] = `The latest static audit reports ${audit.total} existing works, ${audit.complete} at or above the numeric 5,000-word threshold, ${audit.incomplete} below it, and ${audit.totalSubstantiveWords.toLocaleString('en-US')} substantive article words. Every existing work now meets the numeric threshold: ${allExpanded}. The audit status measures article depth only; all articles remain editorially incomplete pending final claim-level source review, edition/access review, relationship/render review, and human editorial approval. These are local authored records, not hosted drafts.`;

const sourceIndex = lines.findIndex((line) => line.startsWith('Primary and scholarly references are present for all'));
if (sourceIndex < 0) throw new Error('Tracker source-coverage note not found.');
lines[sourceIndex] = 'Primary and scholarly references are present for all 30 numerically expanded articles; every article paragraph has inline source citations in the authored data. Batches nine and ten add Project Gutenberg primary editions with SEP scholarship for Hobbes, Locke, Rousseau, Marx, Thoreau, and Nietzsche. Citation presence is not a substitute for independently checking every claim against its cited passage. Edition/access, relationship, and final prose review remain open. The static route-output audit confirms that all authored paragraphs and citation markers appear in the built pages.';

const ledgerHeadingIndex = lines.findIndex((line) => line === '## Batch completion ledger');
if (ledgerHeadingIndex < 0) throw new Error('Batch completion ledger heading not found.');
const batchNineIndex = lines.findIndex((line, index) => index > ledgerHeadingIndex &&
  (line.includes('Remaining 6 works in plan order') || /^\|\s*9\s*\|/u.test(line)));
if (batchNineIndex < 0) throw new Error('Batch nine/ten ledger row not found.');
const existingBatchRows = /^\|\s*10\s*\|/u.test(lines[batchNineIndex + 1] ?? '') ? 2 : 1;
lines.splice(batchNineIndex, existingBatchRows,
  '| 9 | Leviathan, Second Treatise of Government, The Social Contract | 3/3 meet numeric depth; 0/3 fully reviewed | 5,101 / 5,052 / 5,278 words; primary plus SEP citations per paragraph; edition notes, structure, reading guidance, and documented catalog relations added |',
  '| 10 | The Communist Manifesto, On the Duty of Civil Disobedience, Beyond Good and Evil | 3/3 meet numeric depth; 0/3 fully reviewed | 5,074 / 5,143 / 5,658 words; primary plus SEP citations per paragraph; translation/publication history, structure, reading guidance, and documented catalog relations added |',
);

const latestHeader = lines.findIndex((line) => line.startsWith('| Work | Current substantive words |'));
if (latestHeader < 0) throw new Error('Latest article audit table not found.');
const existingRows = new Set(lines.slice(latestHeader + 1).filter((line) => line.startsWith('|')).map((line) => line.split('|')[1].trim()));
const newLatestRows = [
  '| Confessions | 5,157 | 21 min | Pusey primary text, Georgetown structure resource, and SEP | Incomplete pending claim and editorial review |',
  '| The City of God, Volume I | 5,032 | 21 min | Gutenberg primary volume and SEP | Incomplete pending claim and editorial review |',
  '| The Daodejing | 5,133 | 21 min | Legge primary text and SEP Laozi/Daoism entries | Incomplete pending claim-level, translation comparison, and editorial review |',
  '| The Sayings of Mencius | 5,254 | 22 min | Legge primary text and SEP | Incomplete pending claim, translation, relationship, and editorial review |',
  '| The Dhammapada | 5,235 | 21 min | Müller primary text and Buddhist ethics scholarship | Incomplete pending claim, translation, relationship, and editorial review |',
  '| The Song Celestial (Bhagavad Gita) | 6,702 | 27 min | Arnold primary text, IEP, and SEP | Incomplete pending claim, edition, relationship, and editorial review |',
  '| The Upanishads selection | 5,055 | 21 min | Gutenberg excerpt, IEP, and SEP | Incomplete pending claim, corpus scope, relationship, and editorial review |',
  '| Discourse on Method | 5,268 | 22 min | Veitch primary text and SEP | Incomplete pending claim, edition, relationship, and editorial review |',
  '| Ethics | 5,219 | 21 min | Elwes primary text and SEP | Incomplete pending claim, translation, relationship, and editorial review |',
  '| An Enquiry Concerning Human Understanding | 5,275 | 22 min | Hume primary text, SEP Hume, and SEP induction entry | Incomplete pending claim, edition, relationship, and editorial review |',
  '| Critique of Pure Reason | 5,002 | 21 min | Meiklejohn primary text and SEP | Incomplete pending A/B edition, claim, relationship, and editorial review |',
  '| A Vindication of the Rights of Woman | 5,323 | 22 min | Wollstonecraft primary text and SEP | Incomplete pending claim, edition, relationship, and editorial review |',
  '| Utilitarianism | 5,607 | 23 min | Mill primary text and SEP Mill | Incomplete pending claim, proof, justice, and editorial review |',
  '| On Liberty | 5,316 | 22 min | Mill primary text, SEP Mill, and SEP freedom of speech | Incomplete pending claim, harm-boundary, history, and editorial review |',
  '| The Souls of Black Folk | 5,220 | 21 min | Du Bois primary text, IEP, and Library of Congress context | Incomplete pending claim, historical, terminology, and editorial review |',
  '| Leviathan | 5,101 | 21 min | Hobbes primary text and SEP moral/political philosophy | Incomplete pending claim, edition/access, relationship, and editorial review |',
  '| Second Treatise of Government | 5,052 | 21 min | Locke primary text and SEP political philosophy | Incomplete pending claim, edition/access, relationship, and editorial review |',
  '| The Social Contract | 5,278 | 22 min | Cole primary text and SEP Rousseau | Incomplete pending claim, translation, relationship, and editorial review |',
  '| The Communist Manifesto | 5,074 | 21 min | Moore translation, Engels edition, and SEP Marx | Incomplete pending translation, historical, and editorial review |',
  '| On the Duty of Civil Disobedience | 5,143 | 21 min | Thoreau primary text and SEP Civil Disobedience | Incomplete pending historical, conceptual, and editorial review |',
  '| Beyond Good and Evil | 5,658 | 23 min | Zimmern translation and SEP Nietzsche moral/political philosophy | Incomplete pending translation, interpretation, and editorial review |',
].filter((line) => !existingRows.has(line.split('|')[1].trim()));
const latestEnd = lines.findIndex((line, index) => index > latestHeader && !line.startsWith('|'));
if (latestEnd < 0) throw new Error('End of latest article audit table not found.');
lines.splice(latestEnd, 0, ...newLatestRows);

const remainderIndex = lines.findIndex((line) => line.startsWith('The other 6 works') || line.startsWith('No existing work remains'));
if (remainderIndex < 0) throw new Error('Tracker remainder summary not found.');
lines[remainderIndex] = `No existing work remains below the 5,000-word threshold. Combined collection depth is ${audit.totalSubstantiveWords.toLocaleString('en-US')} words, ${ (audit.totalSubstantiveWords - 150000).toLocaleString('en-US') } above the 150,000-word minimum. This is a numeric and generated-route check, not final factual, edition, rights, or editorial approval.`;

const verificationHeading = '## Final local verification — 2026-11-29';
const verification = [
  verificationHeading,
  '',
  '- `npm run typecheck`: passed.',
  '- `npm run test:unit`: passed, 83/83 tests.',
  '- `APORIA_CONTENT_SOURCE=static npm run build`: passed (exit 0); existing `@supabase/auth-js` circular-dependency warning remains.',
  '- `node scripts/library-expansion-audit.mjs`: 30/30 works at 5,000+; 157,510 substantive article words.',
  '- `node scripts/verify-work-route-output.mjs`: passed for all 30 generated work routes, including all 21 new expansions; confirms title, every authored paragraph, paragraph citation markers, 5,000-word article bodies, and rendered external source links.',
  '- `npx playwright test tests/e2e/work-profile.spec.ts tests/e2e/library.spec.ts --workers=1`: all 59 test results were reported; 51 passed and 8 failed. All four work-profile tests passed. The failing existing checks concern philosopher profile content/mobile navigation, one search assertion, Analects metadata, the Library shelf threshold, attributed-work priority, and work cover artwork. The runner did not exit after reporting the results and was interrupted; the broader browser suite is not clean.',
  '- No Supabase sync, hosted draft save, publication, deployment, commit, or GitHub push was performed.',
  '',
];
const existingVerification = lines.findIndex((line) => line === verificationHeading);
if (existingVerification >= 0) lines.splice(existingVerification, lines.length - existingVerification, ...verification);
else lines.push('', ...verification);
await writeFile(trackerPath, lines.join('\n'));

const planPath = 'docs/superpowers/plans/2026-11-29-library-reading-room-expansion.md';
let plan = await readFile(planPath, 'utf8');
const updateHeading = '## Execution update — 2026-11-29, batches 9–10 and local verification';
const update = [
  updateHeading,
  '',
  '- Batch nine now has Leviathan (5,101 words), Second Treatise of Government (5,052), and The Social Contract (5,278). Batch ten now has The Communist Manifesto (5,074), On the Duty of Civil Disobedience (5,143), and Beyond Good and Evil (5,658). Each paragraph carries a primary-text and SEP citation; edition notes preserve the linked translation/publication scope.',
  '- Fresh audit: all 30 existing works meet 5,000 substantive words; total 157,510, exceeding the 150,000-word minimum by 7,510. Numeric completion is separate from final editorial approval; claim-level, edition/access, relation, and human review remain open in the tracker.',
  '- Typecheck passed; unit tests passed 83/83; explicit static-source production build passed with the existing Supabase auth-js circular-dependency warning. Static route-output verification confirms all authored article paragraphs and citations are present in all 30 generated pages, including the 21 newly expanded works.',
  '- The combined Library/work-profile Playwright run reported 51 passes and 8 existing failures among 59 tests; all four work-profile tests passed. The runner did not exit after reporting results and was interrupted. The broader browser suite remains non-clean and is documented in the tracker.',
  '- No Docker or WSL was used. No Supabase sync, draft save, publication, deployment, commit, or GitHub push was performed.',
  '',
].join('\n');
const updateIndex = plan.indexOf(updateHeading);
if (updateIndex >= 0) plan = plan.slice(0, updateIndex).trimEnd() + '\n\n' + update;
else plan = plan.trimEnd() + '\n\n' + update;
await writeFile(planPath, plan);
