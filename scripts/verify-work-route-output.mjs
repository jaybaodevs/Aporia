import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = process.cwd();
const records = JSON.parse(await readFile(resolve(root, 'resources/content/work-expansion.json'), 'utf8'));
const originalNine = new Set([
  'thus-spoke-zarathustra', 'analects', 'apology', 'republic', 'symposium', 'nicomachean-ethics', 'poetics', 'enchiridion', 'meditations',
]);

function decodeEntities(value) {
  return value.replace(/&(?:amp|lt|gt|quot|apos|nbsp);|&#(?:x[\da-f]+|\d+);/giu, (entity) => {
    const named = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&apos;': "'", '&nbsp;': ' ' };
    if (named[entity.toLowerCase()]) return named[entity.toLowerCase()];
    const hex = /^&#x([\da-f]+);$/iu.exec(entity);
    const numeric = /^&#(\d+);$/u.exec(entity);
    const codePoint = hex ? Number.parseInt(hex[1], 16) : Number(numeric?.[1]);
    return Number.isFinite(codePoint) ? String.fromCodePoint(codePoint) : ' ';
  });
}

function textFromHtml(markup) {
  return decodeEntities(markup.replace(/<[^>]*>/gu, ' ')).replace(/\s+/gu, ' ').trim();
}

const failures = [];
const output = [];
for (const record of records) {
  const routePath = resolve(root, 'dist/library/works', record.slug, 'index.html');
  let html;
  try {
    html = await readFile(routePath, 'utf8');
  } catch {
    failures.push(`${record.slug}: generated route file is missing`);
    continue;
  }

  const proseStart = html.indexOf('class="philosopher-profile__prose work-profile__prose"');
  const structureStart = html.indexOf('id="work-structure"', proseStart);
  const proseEnd = structureStart >= 0 ? structureStart : html.indexOf('id="work-sources"', proseStart);
  const prose = proseStart >= 0 && proseEnd > proseStart ? html.slice(proseStart, proseEnd) : '';
  const renderedProse = textFromHtml(prose);
  const words = record.sections.reduce((total, section) => total + section.paragraphs.reduce((subtotal, paragraph) => subtotal + paragraph.text.trim().split(/\s+/u).filter(Boolean).length, 0), 0);
  const citationCount = (prose.match(/class="profile-inline-citation"/gu) ?? []).length;
  const expectedParagraphs = record.sections.reduce((total, section) => total + section.paragraphs.length, 0);
  const h1 = /<main\b[^>]*>[\s\S]*?<h1\b[^>]*>([\s\S]*?)<\/h1>/iu.exec(html)?.[1];
  const sourceStart = html.indexOf('id="work-sources"');
  const sourceEnd = html.indexOf('</section>', sourceStart);
  const sourceHtml = sourceStart >= 0 && sourceEnd > sourceStart ? html.slice(sourceStart, sourceEnd) : '';
  const externalSources = (sourceHtml.match(/<a\b[^>]*href="https:\/\//giu) ?? []).length;
  const missingParagraphs = record.sections.flatMap((section) => section.paragraphs).filter((paragraph) => !renderedProse.includes(textFromHtml(paragraph.text))).length;

  if (!h1 || !textFromHtml(h1)) failures.push(`${record.slug}: static title heading is missing`);
  if (words < 5000) failures.push(`${record.slug}: rendered article has ${words} words; expected at least 5,000`);
  if (missingParagraphs) failures.push(`${record.slug}: ${missingParagraphs} authored article paragraphs are absent from the built route`);
  if (citationCount < expectedParagraphs) failures.push(`${record.slug}: rendered citation markers ${citationCount} do not cover ${expectedParagraphs} article paragraphs`);
  if (externalSources < record.sources.length) failures.push(`${record.slug}: only ${externalSources} of ${record.sources.length} external sources are rendered`);
  output.push({ slug: record.slug, words, articleParagraphs: expectedParagraphs, renderedCitations: citationCount, externalSources, newExpansion: !originalNine.has(record.slug) });
}

if (records.length !== 30) failures.push(`content catalog has ${records.length} work expansions; expected 30`);
if (output.filter((record) => record.newExpansion).length !== 21) failures.push('expected exactly 21 newly expanded work routes');
if (failures.length) {
  console.error(failures.join('\n'));
  process.exitCode = 1;
} else {
  const count = output.filter((record) => record.newExpansion).length;
  const wordTotal = output.reduce((total, record) => total + record.words, 0);
  console.log(`Verified ${output.length} built static work routes (${count} new expansions): ${wordTotal.toLocaleString('en-US')} authored article words are present; all 5,000-word thresholds, paragraph citation markers, and external source links are present.`);
  for (const record of output.filter(({ newExpansion }) => newExpansion)) console.log(`${record.slug}: ${record.words} authored words; ${record.articleParagraphs} paragraphs present; ${record.renderedCitations} inline citations`);
}
