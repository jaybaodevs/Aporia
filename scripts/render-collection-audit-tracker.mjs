import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const directory = resolve('docs/audits/collection-wide');
const inventory = JSON.parse(await readFile(resolve(directory, 'record-inventory.json'), 'utf8'));
const ideaReport = await readFile(resolve(directory, 'ideas.md'), 'utf8');
const ideaInventory = ideaReport.split('## Record-by-record inventory and source status')[1]?.split('## Issue register')[0] ?? '';
const partiallyReviewedIdeas = new Set([...ideaInventory.matchAll(/\|\s*[^|]*\(`([a-z0-9-]+)`\)[^|]*\|[^\n]*\*\*Partially reviewed:\*\*/g)].map((match) => match[1]));
const partialPhilosophers = new Set(inventory.records.filter((record) => record.kind === 'philosopher').map((record) => record.slug));

const issues = [
  ['PHI-AVICENNA-DATE', 'Medium', 'P2 · before next philosopher-content sync', 'Avicenna profile', 'Two biography paragraphs stated 980 as a settled birth year, while the cited SEP entry says the exact year cannot be determined and gives a range of estimates.', 'Corrected both paragraphs locally to preserve the approximate dating and uncertainty; regression test passes.', 'SEP §1 checked; other Avicenna claims remain unverified. Not migrated or published.'],
  ["PHI-HOBBES-LOCATOR","Medium","P2 before next philosopher-content sync","Thomas Hobbes profile","Earlier political citations used headings from a different or outdated SEP entry.","Added the current SEP Hobbes political-philosophy entry and replaced the affected locators with its section headings.","A locator regression checks the local source IDs and headings; the complete claim set remains unverified. Not synced or published."],
  ["PHI-AVICENNA-SOURCE","Low","P2 before next philosopher-content sync","Avicenna profile","The main SEP entry does not contain the cited metaphysics locator headings.","Added the SEP Ibn Sina metaphysics entry and corrected the affected citation locators.","A locator regression checks the local source ID and headings; the complete claim set remains unverified. Not synced or published."],
  ["LIB-01","High","P1 ? before next content release","Critique of Pure Reason","The original count was two words below the 5,000 substantive-word threshold.","Added one source-supported analytical paragraph; the shared count now reports 5,108 substantive words (5,112 raw).","Automated audit confirms the threshold; this is a depth metric, not academic approval. Local only."],
  ['IDEA-01', 'Medium', 'P2 · before next Idea-content sync', 'Ten Ideas (see ideas.md)', 'Malformed punctuation affected quoted terms, apostrophes, the Mind–body heading, and Republic locators.', 'Corrected locally; targeted unit regression passes.', 'Hosted content not migrated or published.'],
  ['QUOTE-ARISTOTLE', 'Medium', 'P2 · before quote-content sync', 'Featured quote: Aristotle', 'The existing record claimed Book I, chapter 10; the wording occurs at Book IX.9 (1170a).', 'Corrected local passage; slug preserved; regression passes.', 'Primary text checked; hosted quote version not compared.'],
  ['QUOTE-MARCUS', 'Medium', 'P2 · before quote-content sync', 'Featured quote: Marcus Aurelius', 'The existing record claimed Book II, §10; the wording occurs at Book III, §10.', 'Corrected local passage; slug preserved; regression passes.', 'Primary text checked; hosted quote version not compared.'],
  ['REL-ARISTOTLE', 'Medium', 'P2 · before next relationship sync', 'Aristotle → Nicomachean Ethics', 'Relationship must use the canonical work slug to resolve.', 'Current local target is valid; unit regression passes.', 'No hosted version comparison.'],
  ['PHI-DEPTH', 'Medium', 'P3 · editorial queue', '29 Philosopher profiles', 'Below prior flexible profile depth ranges; a content count alone does not establish inadequate scholarship.', 'Requires subject-by-subject editorial depth review.', 'No new prose added.'],
  ['PHI-HEADINGS', 'Medium', 'P3 · editorial queue', 'Eight Philosopher profiles', 'Nine exact repeated top-level heading instances make the contents structure less specific.', 'Review whether sections need distinct purposes or headings.', 'No wording changes made.'],
  ['PHI-WORDCOUNT', 'Medium', 'P3 · tracker reconciliation', 'Friedrich Nietzsche', 'Current count is 1,852 versus 1,891 in the prior tracker; the 39-word difference is unexplained.', 'Reconcile counting basis with the prior tracker.', 'Current source count is reproducible.'],
  ["PHI-REL-TARGETS","Medium","P2 - before Knowledge Network","Nietzsche profile","Three philosopher relation targets are not in the 35-record catalog.","Removed the three off-catalog navigable relations; the names remain in the existing sourced discussion prose.","Catalog relationship validation passes. No philosopher records added. Local only."],
  ["LIB-02","Medium","P2 before next Library metadata sync","Nicomachean Ethics","The linked PG #8438 translator conflicts with the old base translator and the separately cited Ross/MIT edition.","Aligned the reader metadata to D. P. Chase and clarified that the expansion cites Ross/MIT as a different edition.","PG #8438 was unavailable for direct inspection during this remediation; attribution was corroborated by an external catalog. Verify the PG title page when reachable. Local only."],
  ["LIB-03","Medium","P2 before next Library metadata sync","Republic; Symposium; Poetics","Reading actions lead to Project Gutenberg while the expansion citations refer to MIT-hosted texts.","Clarified visible reading editions and notes so the reader action is distinguished from the separately cited MIT text.","MIT translator metadata checked; PG source #1497 title page could not be independently confirmed in this pass. Local only."],
  ["LIB-04","Medium","P2 before next Library metadata sync","City of God, Volume I","Single-translator base metadata understated the composite translation credits.","Updated the visible translator and edition scope to describe Dods, Wilson, and J. J. Smith.","PG #45304 was inaccessible during this remediation; composite credit was corroborated by external catalogs. Verify the PG title page when reachable. Local only."],
  ["REL-TITLES","Medium","P2 - before Knowledge Network","18 relationships","Cached labels differed from canonical titles for targets that resolve in the local catalog.","Corrected all 18 cached target titles while retaining their target slugs.","Catalog relationship validation passes; relationship claim truth remains unverified. Local only."],
  ["IDEA-LOCATORS","Medium","P2 - editorial/source pass","30 Ideas","215 of 824 paragraph citations (26%) originally lacked a precise locator.","Added and source-checked locators for a first batch of 10 Nihilism citations; 205 of 824 (24.9%) still lack one.","The batch is limited to locators verified in IEP Nihilism and SEP Nietzsche; claim-level review remains partial. Local only."],
  ["IDEA-EDGE-TYPE","Medium","P2 - before Knowledge Network","Six Idea-to-Work relations","Six stored authored edges misrepresented how Ideas relate to works whose authors are philosophers.","Changed the six relation labels to discusses or developed, according to the existing edge note.","Catalog relation validation passes; no graph schema or hosted data changed. Local only."],
  ['IDEA-DEPTH', 'Medium', 'P3 · editorial queue', '19 Ideas under 1,500 words', 'Below the flexible standard-topic target; no per-entry depth tier is encoded.', 'Review against topic scope and source engagement, not word count alone.', 'No additional expansion in this audit.'],
  ['SOURCE-CLAIMS', 'Unassigned · evidence pending', 'P1 · before describing collection as verified', 'All 95 records', 'Citation wiring is structurally valid, but claim-to-source review is incomplete across all three collections.', 'Continue claim-level primary and scholarly source checks; log inaccessible sources Unverified.', 'No fabricated source was confirmed; exhaustive review not complete.'],
  ['ART-RIGHTS', 'Unassigned · evidence pending', 'P2 · before broad rights assurance', 'All portrait/artwork records', 'Local attribution/alt fields exist, but rights and chain-of-title evidence is incomplete for all assets.', 'Verify each source file and jurisdiction/edition-specific terms.', 'No comprehensive license or chain-of-title review.'],
  ['HOSTED-STATUS', 'Unassigned · access unavailable', 'P2 · before production parity claim', 'All 95 records', 'Static files do not establish Supabase publication, draft, UUID, or revision state.', 'Compare through an authorized read-only hosted catalog query.', 'No hosted query or mutation occurred.'],
  ["TECH-E2E","Low","P2 - before using suite as a release gate","Library Playwright tests","The previous run exposed an ambiguous author link and left the test process open after a targeted pass.","The author assertion now targets .work-profile__author; rerun the targeted and relevant suites to check clean process exit.","Do not treat an emitted test pass as suite success until Playwright exits with a complete summary."],
];

function escapeCell(value) { return String(value ?? '').replaceAll('|', '\\|').replaceAll('\n', ' '); }
function academicStatus(record) {
  if (record.kind === 'philosopher') return partialPhilosophers.has(record.slug) ? 'Partially reviewed; one claim spot-checked, other claims unverified' : 'Unverified';
  if (record.kind === 'idea') return partiallyReviewedIdeas.has(record.slug) ? 'Partially reviewed; other claims unverified' : 'Unverified';
  return 'Partially reviewed; lead claim/edition spot-checked, other claims unverified';
}
const rows = inventory.records.map((record) => {
  const kindName = record.kind === 'work' ? 'Library' : record.kind === 'idea' ? 'Idea' : 'Philosopher';
  return `| \`${escapeCell(record.id)}\` | ${escapeCell(record.title)} | ${kindName} | ${record.substantiveSectionWords.toLocaleString('en-US')} | ${record.articleSections} | ${record.sources} | ${record.relationshipCount} | Inventoried; record structure checked | ${academicStatus(record)} | ${escapeCell(record.artwork)} | Draft/published/version unknown | In review |`;
});

const markdown = [
  '# Issue and Resolution Tracker',
  '',
  `Generated from the local audit inventory on ${new Date().toISOString().slice(0, 10)}. It covers ${inventory.recordCount} authored local records. The static inventory has no stable hosted IDs or version state; hosted status remains unverified.`,
  '',
  'Severity and implementation priority are separate. `P1` means resolve before the next content release; `P2` means resolve before the dependent content sync, production claim, or knowledge-network work; `P3` means planned editorial review. “Unassigned” means evidence is insufficient to classify a confirmed defect. A structural inventory is not an academic pass.',
  '',
  '## Issue register',
  '',
  '| Issue ID | Severity | Priority | Record / scope | Evidence and impact | Resolution / next action | Verification and limits |',
  '|---|---|---|---|---|---|---|',
  ...issues.map((issue) => `| ${issue.map(escapeCell).join(' | ')} |`),
  '',
  '## Per-record status',
  '',
  'All records have been individually enumerated and counted from local authored source. “In review” means the record is not marked as passed: the source-to-claim, editorial, artwork-rights, or hosted-version work remains incomplete. See the collection-specific reports for record-specific observations and evidence.',
  '',
  '| Local record key | Title | Type | Body words | Sections | Source entries | Relations | Structural status | Academic status | Artwork status | Hosted draft / publication / revision | Overall review status |',
  '|---|---|---|---:|---:|---:|---:|---|---|---|---|---|',
  ...rows,
  '',
  '## Correction and verification log',
  '',
  '- **IDEA-01:** local punctuation and locator repair in ten Ideas; focused regression test passes. No Supabase sync or publication.',
  '- **QUOTE-ARISTOTLE:** local passage corrected to *Nicomachean Ethics* IX.9 (1170a); old slug preserved; regression test passes.',
  '- **QUOTE-MARCUS:** local passage corrected to *Meditations* III.10; old slug preserved; regression test passes.',
  '- **REL-ARISTOTLE / REL-TITLES / PHI-REL-TARGETS / IDEA-EDGE-TYPE:** local relation targets and titles are validated against the catalog; invalid Idea-to-Work labels are normalized and off-catalog Nietzsche targets removed. Unit regression passes.',
  '- **PHI-HOBBES-LOCATOR / PHI-AVICENNA-SOURCE:** local SEP source records and section locators corrected; focused citation metadata regression added. Claim-level support is not fully reviewed.',
  '- **LIB-01 / LIB-02 / LIB-03 / LIB-04:** local substantive count and edition/translator metadata corrected; Library audit and source-access limits are documented.',
  '- **IDEA-LOCATORS:** verified locators added to 10 Nihilism citation instances; 205/824 citations remain without precise locators.',
  '- Full typecheck, unit suite, isolated static build, and its route/artifact scan results are recorded in [Technical QA](technical-qa.md). Browser verification was partial; it did not produce a complete Library test-suite result.',
  '',
  '## Release disposition',
  '',
  'The collection is **not audit-complete or academically verified**. Local fixes remain unsynced; source-claim, edition evidence, rights, hosted publication parity, and complete browser verification remain open. Do not use this tracker as proof that a record is publish-ready solely because it renders or has citations. No hosted publication, migration, deployment, commit, or push was performed.',
  '',
].join('\n');

await writeFile(resolve(directory, 'issue-resolution-tracker.md'), markdown, 'utf8');
process.stdout.write(JSON.stringify({ records: rows.length, partiallyReviewedIdeas: partiallyReviewedIdeas.size, issues: issues.length }) + '\n');
