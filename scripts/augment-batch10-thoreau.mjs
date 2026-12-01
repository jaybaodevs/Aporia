import { readFile, writeFile } from 'node:fs/promises';

const path = 'resources/content/work-expansion.json';
const records = JSON.parse(await readFile(path, 'utf8'));
const record = records.find((item) => item.slug === 'on-the-duty-of-civil-disobedience');
if (!record) throw new Error('Thoreau expansion must be authored before augmentation.');
const additions = [
  {
    heading: 'Political obligation and the grounds of consent',
    primary: 'Opening and passages on obedience to law',
    scholarship: 'Features of civil disobedience; Justification',
    paragraphs: [
      'Thoreau’s essay challenges a common inference: because a person lives under a government, that person must owe obedience to every law it enacts. Residence and legal subjecthood may establish a practical relation, but they do not settle the moral quality of each command. The essay directs attention to what the state is doing and what a person’s conduct contributes. This distinction is especially important when appeals to consent are used to make political obligation appear automatic, even for people excluded from equal participation.',
      'Thoreau does not provide a systematic contract theory, and his account should not be mistaken for a complete argument that consent alone grounds legitimate government. He is more concerned with the limits of obedience when the state acts unjustly. Later political philosophers have developed accounts of consent, fair play, democratic obligation, and associative duties that frame the issue differently. Reading Thoreau alongside those theories shows how his refusal puts pressure on inherited obligations without resolving every reason people may have to sustain common institutions.',
      'The essay’s emphasis on conscience also raises the question of how public a reason must be before it can justify disobedience. A person may be sincere yet mistaken, and a private conviction can conflict with the equal rights of others. Contemporary theories often require that civil disobedience address shared political principles and remain open to public scrutiny. Thoreau’s case urges seriousness about the person’s judgment, while later scholarship helps articulate safeguards against treating sincerity as sufficient proof.',
      'Political obligation is therefore not a simple yes-or-no choice between submission and withdrawal. Citizens can obey some laws, challenge others, vote, petition, organize, or refuse cooperation in distinct ways. Thoreau emphasizes refusal at a moment when he believes ordinary participation is inadequate. The reader’s task is to identify what obligation is being challenged, what values support it, and whether an alternative form of action can protect both justice and the conditions of shared life.',
    ],
  },
  {
    heading: 'From personal witness to collective organization',
    primary: 'Passages on neighbors, action, and the state',
    scholarship: 'Role of civil disobedience; Justification',
    paragraphs: [
      'Thoreau’s writing moves from an individual decision toward an implied audience. He describes what he did so that readers must confront their own relation to the policy, not simply admire his character. This form of witness can unsettle the belief that injustice is someone else’s responsibility. It does not, by itself, create the coordination necessary to change a law. The movement from personal example to organized collective action requires communication, trust, shared goals, and attention to how participation is distributed.',
      'Collective organization changes the political meaning of refusal. When many people coordinate, noncooperation can impose practical costs on an unjust institution and make the scale of opposition visible. Organization can also help participants prepare for legal consequences and care for those who face them. Yet a collective strategy may demand discipline that conflicts with individual conscience, or it may let leaders claim authority without genuine accountability. The essay’s focus on the individual remains a useful check on movements that value unity over moral judgment.',
      'The risk of action is not evenly shared. People with secure income, social standing, or legal protection may be better able to withstand arrest than those who depend on precarious work or face discriminatory policing. A movement inspired by Thoreau should not ask others to bear costs that its organizers will not share. Ethical resistance requires practical support, informed consent, and space for people to decline a tactic without being treated as indifferent to justice.',
      'The Stanford account of civil disobedience describes a broad literature about its role in democratic societies. Such actions may appeal to public conscience, expose a breakdown in political representation, or force a neglected issue onto the agenda. Thoreau contributes the insistence that a single person need not wait for permission to stop participating in serious wrongdoing. Collective theory adds a further demand: connect that refusal to the agency and judgment of the community facing the harm.',
    ],
  },
  {
    heading: 'Conscience, nonviolence, and the public character of protest',
    primary: 'Discussion of conscience, force, and refusal',
    scholarship: 'Features of civil disobedience; Responses to civil disobedience',
    paragraphs: [
      'Thoreau’s essay is frequently placed in a tradition of nonviolent resistance, but the relation should be stated with care. His central action is refusal to pay a tax and his argument condemns unjust state force; it does not set out a complete doctrine of nonviolence with rules for every situation. Later activists developed disciplined nonviolent methods, public training, and collective strategies in contexts shaped by their own movements. The essay is part of that reception history, not a substitute for it.',
      'Nonviolence can serve ethical and strategic purposes. It may limit harm, make repression visible, and invite observers to judge the state’s response. It is not a guarantee that authorities will respond fairly or that a protest will succeed. A movement may face force despite its restraint, and the demand to remain nonviolent can be applied unequally to those already exposed to violence. Careful analysis asks who sets the standard and whether it protects the people at risk.',
      'Publicity is another debated feature. A visible refusal can clarify the policy being opposed and make the resister answerable for their reasons. Yet visibility may expose participants to retaliation, while clandestine actions may be the only available response under authoritarian conditions. Contemporary definitions often emphasize public lawbreaking, but scholars disagree about which features are necessary. Thoreau’s text makes its own action public through writing; it does not provide a universal rule about disclosure before, during, or after resistance.',
      'The essay’s moral force depends partly on its willingness to make the conflict legible. Thoreau names what he opposes and describes the personal consequence of refusal. This is different from assuming that any disruptive act will communicate its own meaning. Protest needs interpretation: participants explain the injustice, audiences interpret the action, and institutions respond in ways that can obscure or clarify the dispute. Public reasoning does not eliminate conflict, but it gives a community grounds on which to assess resistance.',
    ],
  },
  {
    heading: 'Thoreau’s legacy without a single lineage',
    primary: 'Essay as a whole; publication and reception context',
    scholarship: 'Thoreau; History of civil disobedience',
    paragraphs: [
      'The essay’s later influence is real but not a simple chain of direct transmission. Readers and activists have selected different elements: the priority of conscience, the refusal to cooperate, the willingness to accept imprisonment, or the critique of majority rule. Gandhi and Martin Luther King Jr. are often named in accounts of its influence, but their political philosophies and movements cannot be reduced to Thoreau’s text. Each adapted ideas within distinct religious, colonial, racial, and legal contexts.',
      'The term civil disobedience itself gained a broader meaning after Thoreau. The contemporary concept often identifies a public breach of law undertaken to change policy, while the essay’s title and argument developed through posthumous editorial history. That shift shows how a work can become a resource for debates its author did not formulate in the same terms. It also warns against presenting one title or definition as the only historically authentic reading.',
      'Thoreau’s reception has sometimes elevated him as a universal champion of conscience while neglecting the political agency of abolitionists and enslaved people who confronted slavery directly. The essay’s condemnation of slavery matters, but a responsible historical account distinguishes the writer’s protest from the broader movements that challenged the institution. It also asks whose voices a canon preserves and how retrospective celebration can make a complex political struggle appear to depend on a single famous individual.',
      'A productive legacy is therefore plural and critical. Thoreau helps readers see that legality can coexist with injustice and that ordinary acts can sustain public power. Later movements contribute organized analysis, collective discipline, and more explicit attention to structural exclusion. The strongest use of the essay keeps both contributions in view: the responsibility of the individual not to outsource conscience, and the responsibility of political action to be accountable to people whose freedom is at stake.',
    ],
  },
];
for (const addition of additions) {
  if (record.sections.some((item) => item.heading === addition.heading)) continue;
  record.sections.push({
    heading: addition.heading,
    paragraphs: addition.paragraphs.map((text) => ({
      text,
      citations: [
        { sourceId: 'thoreau-civil-disobedience-71', locator: addition.primary },
        { sourceId: 'sep-civil-disobedience', locator: addition.scholarship },
      ],
    })),
  });
}
await writeFile(path, `${JSON.stringify(records, null, 2)}\n`);
