import { readFile, writeFile } from 'node:fs/promises';
const path = 'resources/content/work-expansion.json';
const records = JSON.parse(await readFile(path, 'utf8'));
const record = records.find((entry) => entry.slug === 'a-vindication-of-the-rights-of-woman');
if (!record) throw new Error('Wollstonecraft record must exist.');
const cite = (text, locator, sourceId, scholarlyLocator) => ({ text, citations: [
  { sourceId: 'wollstonecraft-vindication-3420', locator },
  { sourceId, locator: scholarlyLocator },
] });
const additions = [
  {
    heading: 'Schooling as a public institution',
    primaryLocator: 'Chapter 12, On National Education',
    scholarlyId: 'sep-wollstonecraft',
    scholarlyLocator: 'Civic equality and education',
    paragraphs: [
      'Wollstonecraft’s national education proposal treats schooling as an institution that can alter the relations among social groups. Education should not simply prepare children to reproduce the status distinctions they inherit. Shared instruction can make common interests more visible and allow girls and boys to develop capacities in a more equal setting. The proposal reflects a political belief that education helps form citizens and can weaken customs that present privilege as natural.',
      'Her educational plan also contains practical assumptions about public funding, family life, and the organization of schools that belong to its historical moment. It should be read as a reform proposal rather than a timeless institutional design. The key philosophical claim is that public education carries moral consequences: it distributes opportunities to think, judge, and participate. A society that educates only some of its members cannot plausibly claim that everyone’s later capacities have been fairly tested.',
      'Wollstonecraft’s proposal raises questions about how schooling might balance common education with differences in circumstance and need. What makes education genuinely equal: identical instruction, equal access to resources, or an institution designed to counter existing disadvantage? The book does not settle these questions in current policy terms, but it makes exclusion a political decision rather than a neutral custom. That shift remains one of its central contributions to thinking about education.',
    ],
  },
  {
    heading: 'Universal principles and particular histories',
    primaryLocator: 'Introduction and Chapters 1–4',
    scholarlyId: 'sep-feminist-ethics',
    scholarlyLocator: 'Wollstonecraft and feminist ethics',
    paragraphs: [
      'Wollstonecraft appeals to principles that apply to humankind while writing from a particular national and revolutionary context. Her language of reason and rights claims general reach, but her examples and proposals arise from British institutions and debates over French reform. Reading the work historically clarifies the targets of her criticism and prevents anachronistic simplification. It also allows a reader to ask whether the universal standard is applied consistently to people whose experiences differ from those Wollstonecraft most often discusses.',
      'The universal language is both a source of the book’s force and a point for critical examination. By arguing that women share the capacities that ground moral duties, Wollstonecraft challenges exclusion from the category of full persons. At the same time, her account of education and social virtue reflects assumptions about family, class, and respectable conduct. Later readers can ask whom those norms include and whether they leave enough room for different forms of agency and collective life.',
      'This tension is not resolved by declaring the text either wholly universal or merely a product of its time. Its arguments can be assessed at two levels: what Wollstonecraft explicitly proposes in her setting and what follows from the principles she uses. Some implications exceed her own prescriptions; others remain limited by them. This layered reading respects the historical author while making room for philosophical criticism and continued debate.',
    ],
  },
];
for (const addition of additions) {
  if (!record.sections.some((section) => section.heading === addition.heading)) {
    record.sections.push({
      heading: addition.heading,
      paragraphs: addition.paragraphs.map((text) => cite(text, addition.primaryLocator, addition.scholarlyId, addition.scholarlyLocator)),
    });
  }
}
await writeFile(path, JSON.stringify(records, null, 2) + '\n');
