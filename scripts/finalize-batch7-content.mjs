import { readFile, writeFile } from 'node:fs/promises';
const path = 'resources/content/work-expansion.json';
const records = JSON.parse(await readFile(path, 'utf8'));
const hume = records.find((entry) => entry.slug === 'enquiry-human-understanding');
const kant = records.find((entry) => entry.slug === 'critique-of-pure-reason');
if (!hume || !kant) throw new Error('Hume and Kant base records must exist.');
const cite = (text, primaryId, primaryLocator, scholarlyId, scholarlyLocator) => ({ text, citations: [
  { sourceId: primaryId, locator: primaryLocator }, { sourceId: scholarlyId, locator: scholarlyLocator },
] });

const kantFixes = [
  {
    heading: 'Mathematics, construction, and intuition',
    paragraphs: [
      ['kant-meiklejohn-4280', 'Introduction and Transcendental Aesthetic', 'sep-kant-metaphysics', 'Synthetic a priori judgments and mathematics'],
      ['kant-meiklejohn-4280', 'Introduction and Transcendental Aesthetic', 'sep-kant-metaphysics', 'Synthetic a priori judgments and mathematics'],
      ['kant-meiklejohn-4280', 'Transcendental Aesthetic', 'sep-kant-transcendental-idealism', 'Space and time; interpretations'],
    ],
  },
  {
    heading: 'The Amphiboly and the limits of comparison',
    paragraphs: [
      ['kant-meiklejohn-4280', 'Transcendental Analytic, Amphiboly of Reflective Concepts', 'sep-kant-metaphysics', 'Transcendental Analytic and critique of metaphysics'],
      ['kant-meiklejohn-4280', 'Transcendental Analytic, Amphiboly of Reflective Concepts', 'sep-kant-metaphysics', 'Transcendental Analytic'],
      ['kant-meiklejohn-4280', 'Transcendental Analytic, Amphiboly of Reflective Concepts', 'sep-kant-transcendental-idealism', 'Appearances and Things in Themselves'],
    ],
  },
];
for (const fix of kantFixes) {
  const section = kant.sections.find((item) => item.heading === fix.heading);
  if (!section || section.paragraphs.length !== fix.paragraphs.length) throw new Error('Unexpected Kant section: ' + fix.heading);
  section.paragraphs.forEach((paragraph, index) => {
    const [sourceId, locator, scholarlyId, scholarlyLocator] = fix.paragraphs[index];
    paragraph.citations = [{ sourceId, locator }, { sourceId: scholarlyId, locator: scholarlyLocator }];
  });
}
if (!hume.sections.some((section) => section.heading === 'Scientific reasoning and the practice of inquiry')) hume.sections.push({
  heading: 'Scientific reasoning and the practice of inquiry',
  paragraphs: [
    cite('Hume’s discussion of reasoning is especially useful when read against the practice of experimental inquiry. He does not claim that careful investigators should abandon observations because induction lacks a demonstrative foundation. Rather, the Enquiry examines how experience, comparison, and custom make the practice possible and how evidence can discipline expectation. The investigator observes regularities, notices exceptions, and revises beliefs, even though no argument can guarantee that the same patterns must continue forever.', 'hume-enquiry-9662', 'Sections IV–VI', 'sep-hume', 'Epistemology and probability'),
    cite('This distinction helps explain why Hume can criticize a foundational argument while still valuing science. The absence of a proof that nature will remain uniform is not the same as evidence that a particular prediction is poorly supported. A belief may be rationally more credible than its alternatives because it fits a large, varied body of experience. Hume’s account asks what kind of confidence such support warrants, not whether all beliefs share the certainty of mathematics.', 'hume-enquiry-9662', 'Sections IV–VI', 'sep-induction', 'Hume’s argument and interpretations'),
    cite('The practice of inquiry also involves selecting relevant comparisons. A single observed conjunction may be accidental; many consistent observations across circumstances provide a different degree of support. Hume’s account of probability provides resources for this distinction without converting observation into a logical entailment. Readers can see an enduring methodological lesson: evidence can be strong without being conclusive, and acknowledging that difference is not a reason to treat all explanations as equally plausible.', 'hume-enquiry-9662', 'Sections VI and VII', 'sep-hume', 'Probability and causation'),
    cite('Hume’s naturalism thus leaves room for practical standards even while it questions ultimate foundations. Scientists and ordinary reasoners can compare evidence, track reliability, and correct for known sources of error. These operations depend on habits of mind, but that dependence does not itself settle whether the beliefs they produce are justified. The Enquiry makes the issue visible: a complete account must explain both why inquiry works well enough to guide life and why it never achieves the certainty that metaphysics promises.', 'hume-enquiry-9662', 'Sections V–VI and XII', 'sep-hume', 'Epistemology and scepticism'),
  ],
});
if (!hume.sections.some((section) => section.heading === 'Hume on testimony and the limits of authority')) hume.sections.push({
  heading: 'Hume on testimony and the limits of authority',
  paragraphs: [
    cite('Hume’s treatment of testimony belongs to his broader account of evidence. People rely on reports because experience shows that some speakers and institutions are more reliable than others. Yet testimony remains vulnerable to error, interest, memory, and social enthusiasm. A report should therefore be assessed in relation to the witness’s credibility, the circumstances of observation, and the evidence that could independently support or challenge it.', 'hume-enquiry-9662', 'Section X, Of Miracles', 'sep-hume', 'Testimony and religion'),
    cite('This approach does not mean that only direct personal observation counts as knowledge. Much of what people reasonably believe comes from other people, and Hume’s analysis presupposes that testimony can carry weight. His question is comparative: when a report conflicts with a very stable body of experience, what degree of evidence would be needed to rationally accept it? The answer depends on the strength of both the regularity and the testimony, not on an unconditional rule against extraordinary reports.', 'hume-enquiry-9662', 'Section X, Parts I–II', 'sep-hume', 'Testimony and religion'),
    cite('Hume’s examples also invite reflection on intellectual authority. Repetition and cultural prestige can make a claim feel familiar without adding independent evidence. A reader should ask whether witnesses are genuinely independent, whether a report has been checked, and whether an alternative explanation accounts for the same facts. These questions extend beyond religious controversy, although the Enquiry’s historical discussion should not be mistaken for a comprehensive modern theory of misinformation or social knowledge.', 'hume-enquiry-9662', 'Section X', 'sep-hume', 'Epistemology and testimony'),
  ],
});
await writeFile(path, JSON.stringify(records, null, 2) + '\n');
