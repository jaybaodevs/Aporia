import { readFile, writeFile } from 'node:fs/promises';

const path = 'resources/content/work-expansion.json';
const records = JSON.parse(await readFile(path, 'utf8'));
const record = records.find((item) => item.slug === 'communist-manifesto');
if (!record) throw new Error('The Communist Manifesto expansion must be authored before augmentation.');
const extra = [
  {
    heading: 'Crisis, concentration, and historical contingency',
    locator: 'Section I, “Bourgeois and Proletarians”',
    scholarly: 'Theory of History; Political Economy',
    paragraphs: [
      'The Manifesto connects capitalist expansion with crises of overproduction. Its phrase is deliberately paradoxical: a society can produce too much in relation to the market while many people lack what they need. The crisis is not simply a natural shortage or a sudden failure of individual character. It reflects a system in which production is organized for profitable exchange, so goods and productive capacities can coexist with unmet needs. This framework asks readers to investigate how purchasing power, investment, and ownership shape what gets produced and who can use it.',
      'Marx and Engels describe crises as recurrent pressures that expose the instability of bourgeois production. The pamphlet does not supply a systematic economic model or demonstrate a fixed cycle length. It offers a political interpretation of crisis: the same productive power that expands wealth can disrupt livelihoods and threaten the conditions of accumulation. Later economic scholarship and Marx’s own work elaborate issues that the Manifesto compresses. Readers should use the crisis passages as a thesis about structural tension, then consult specialized research before making claims about particular downturns.',
      'The authors connect the concentration of industry with the growth of a wage-dependent class, but concentration does not guarantee uniform political outcomes. Economic power may become more centralized while workers remain divided by craft, region, legal status, or access to organization. New technology can deskill some jobs and create others; political reforms can change the protections available to workers. The Manifesto’s account is strongest when it identifies pressures and tendencies, and less secure when read as a precise prediction that one social result must follow.',
      'This distinction between tendency and inevitability matters to the whole argument. Structural explanation can reveal why recurring conflicts are not merely accidental, while contingency keeps history open to action and institutional change. The pamphlet’s confidence encourages organizing, but a modern reader should not treat uncertainty as a defect to be hidden. The question is how political actors can respond to economic crises in ways that reduce avoidable harm, broaden democratic control, and account for people whose experiences do not fit the text’s simplified class picture.',
    ],
  },
  {
    heading: 'Reform, revolution, and political judgment',
    locator: 'Sections II and IV',
    scholarly: 'Political Theory; Historical Context',
    paragraphs: [
      'The Manifesto is often read as endorsing a sharp choice between reform and revolution. Its actual structure is more historically situated: it identifies political alliances, transitional demands, and the role of a movement in different national contexts. The authors do not present every reform as useless. Their criticism is that reforms which leave the underlying relations of class power untouched may relieve particular harms without changing the social structure that reproduces them. Evaluating that claim requires examining both immediate material effects and longer-term institutional consequences.',
      'Revolutionary language carries moral and practical stakes that the pamphlet’s rhetoric cannot settle on its own. A radical transformation can challenge entrenched domination, but political upheaval can also create new coercive institutions and expose vulnerable people to violence. The Manifesto argues that existing order is already structured by conflict; this does not by itself justify any tactic claimed in the name of emancipation. Questions about consent, democratic accountability, protection of dissent, and the transition of power require further political theory and historical evidence.',
      'Section IV’s attention to existing opposition parties shows that political judgment depends on context. The authors describe different relationships with democratic and national movements rather than proposing identical alliances everywhere. This is a reminder that a program can be translated into very different practices depending on institutions and social forces. The same principle can guard against treating the text as an instruction manual: later movements must answer to their own conditions and to the people affected by their choices.',
      'The durable issue is how to connect partial improvements with structural change. A reform may establish rights, reduce exploitation, or create space for organization; it may also stabilize an unjust system or exclude groups from its protections. The Manifesto provides a critical lens for asking who benefits and what relations remain, but it does not offer a single neutral metric for deciding every case. Readers should pair its suspicion of surface remedies with careful attention to concrete gains, losses, and the distribution of political voice.',
    ],
  },
];
for (const section of extra) {
  if (record.sections.some((item) => item.heading === section.heading)) continue;
  record.sections.push({
    heading: section.heading,
    paragraphs: section.paragraphs.map((text) => ({
      text,
      citations: [
        { sourceId: 'marx-engels-manifesto-61', locator: section.locator },
        { sourceId: 'sep-marx', locator: section.scholarly },
      ],
    })),
  });
}
await writeFile(path, `${JSON.stringify(records, null, 2)}\n`);
