import { makeIdea } from './factories';
import { encyclopediaSource as sep } from './references';

const baseIdeaEntries = [
  makeIdea({
    slug: 'eudaimonia',
    title: 'Eudaimonia',
    summary:
      'A Greek term often translated as flourishing or living well, central to ancient ethical inquiry.',
    context:
      'In Aristotle’s ethics, eudaimonia names the human good pursued over a complete life. It is not simply a passing feeling of happiness but a life of activity shaped by virtue and practical judgment.',
    interpretations:
      'Translations such as happiness, flourishing, and well-being each emphasize different aspects. Ancient schools disagree about which activities and conditions make a life go well.',
    sources: [sep('Aristotle’s Ethics', 'aristotle-ethics')],
  }),
  makeIdea({
    slug: 'virtue-ethics',
    title: 'Virtue Ethics',
    summary:
      'An approach to ethics that gives central attention to character, practical judgment, and the life a person is learning to lead.',
    context:
      'Virtue ethics asks what qualities help people respond well across changing situations. In ancient Greek philosophy, the question is closely connected to education, habits, friendship, and the aim of living well.',
    interpretations:
      'Virtue approaches differ about which traits matter, how they relate to rules and consequences, and whether one account of flourishing can fit every community. Modern versions also revise ancient views in light of their exclusions.',
    sources: [sep('Virtue Ethics', 'ethics-virtue')],
  }),
  makeIdea({
    slug: 'stoicism',
    title: 'Stoicism',
    summary:
      'An ancient philosophical tradition that links virtue with rational activity and a disciplined response to events.',
    context:
      'Stoic thinkers developed accounts of logic, nature, and ethics, treating philosophy as a way to understand and shape one’s judgments. Roman Stoics such as Epictetus and Marcus Aurelius are among its later influential voices.',
    interpretations:
      'Stoicism is often reduced to emotional suppression. The ancient tradition instead asks how judgments and attachments can be examined, though its ideas about nature, emotion, and civic duty remain open to debate.',
    sources: [sep('Stoicism', 'stoicism')],
  }),
  makeIdea({
    slug: 'epicureanism',
    title: 'Epicureanism',
    summary:
      'A school of thought that treats pleasure as central to a good life while recommending modest desires and freedom from fear.',
    context:
      'Epicurus and his followers connected ethics to an atomist account of nature. They argued that understanding the world could loosen anxieties about divine punishment and death.',
    interpretations:
      'Epicurean pleasure is not a call to constant indulgence. The school distinguishes kinds of desire and values friendship, bodily ease, and mental tranquility, although later critics disputed its account of pleasure.',
    sources: [sep('Epicurus', 'epicurus')],
  }),
  makeIdea({
    slug: 'socratic-questioning',
    title: 'Socratic Questioning',
    summary:
      'A practice of testing claims through questions, definitions, and examination of the reasons offered for them.',
    context:
      'In Plato’s dialogues, Socrates often asks an interlocutor to define a virtue, then tests proposed definitions against examples and implications. The method can expose uncertainty without supplying a final doctrine.',
    interpretations:
      'The dialogues differ in how they stage questioning and whether they reach a positive account. “Socratic method” is a later label, so it should not be mistaken for one fixed procedure used identically in every text.',
    sources: [sep('Socrates', 'socrates')],
  }),
  makeIdea({
    slug: 'platonic-forms',
    title: 'Platonic Forms',
    summary:
      'A family of arguments in Plato’s dialogues about stable objects of knowledge beyond changing sensible things.',
    context:
      'In several dialogues, Plato distinguishes things that change from what can be grasped through reasoning as stable and intelligible. The Form of the Good plays a special role in the Republic’s account of knowledge and education.',
    interpretations:
      'The dialogues do not state one uncontested theory of Forms. Readers disagree about their relation to ordinary objects, whether they are separate entities, and how different dialogues develop the idea.',
    sources: [sep('Plato’s Metaphysics', 'plato-metaphysics')],
  }),
  makeIdea({
    slug: 'philosophical-skepticism',
    title: 'Philosophical Skepticism',
    summary:
      'A range of approaches that question whether, or how, people can know the claims they ordinarily accept.',
    context:
      'Ancient skeptical schools use arguments about disagreement, perception, and reasoning to examine confidence in beliefs. Some skeptics suspend judgment; others use doubt to prompt further inquiry.',
    interpretations:
      'Skepticism is not one claim that nothing can be known. Its methods and conclusions differ across ancient and modern traditions, and a skeptical challenge may target particular kinds of knowledge rather than all belief.',
    sources: [sep('Ancient Skepticism', 'skepticism-ancient')],
  }),
  makeIdea({
    slug: 'empiricism',
    title: 'Empiricism',
    summary:
      'A family of views that gives experience an important role in the origin or justification of knowledge.',
    context:
      'Early modern empiricists such as Locke and Hume examine how ideas arise through sensation and reflection. Their work asks what experience can establish and where belief outruns the evidence available to us.',
    interpretations:
      'Empiricism does not mean that every question can be settled by observation alone. Philosophers disagree about the role of reason, innate capacities, and the structure that a mind brings to experience.',
    sources: [sep('Rationalism vs. Empiricism', 'rationalism-empiricism')],
  }),
  makeIdea({
    slug: 'rationalism',
    title: 'Rationalism',
    summary:
      'A family of views that gives reason a distinctive role in knowledge, sometimes beyond what sensory experience can provide.',
    context:
      'Rationalist philosophers argue that reasoning can disclose principles or truths not learned simply by collecting observations. Descartes, Spinoza, and Leibniz are often grouped in this tradition, despite important differences.',
    interpretations:
      'The label is broad and partly retrospective. Rationalists still rely on experience in many inquiries, while empiricists use reason; the debate concerns their limits and sources of authority.',
    sources: [sep('Rationalism vs. Empiricism', 'rationalism-empiricism')],
  }),
  makeIdea({
    slug: 'mind-body-problem',
    title: 'The Mind–Body Problem',
    summary:
      'A set of questions about how thought and experience relate to bodies and physical processes.',
    context:
      'Descartes’ distinction between thinking and extended substance is one influential framing of the problem. Later philosophers ask whether mental events are physical, depend on the brain, or require a different kind of explanation.',
    interpretations:
      'Dualism, physicalism, idealism, and other views offer different accounts, each facing questions about consciousness and causal interaction. The problem is not settled by noting that mental life correlates with brain activity.',
    sources: [sep('Dualism', 'dualism')],
  }),
  makeIdea({
    slug: 'free-will',
    title: 'Free Will',
    summary:
      'The problem of whether people can act freely and be responsible in a world shaped by causes and constraints.',
    context:
      'Debates about free will ask what kind of control or authorship an action requires. They also distinguish freedom from external interference, acting on one’s reasons, and being the ultimate source of a choice.',
    interpretations:
      'Compatibilists hold that responsibility can fit with causal determination; incompatibilists deny this, though they disagree about whether free will or determinism should be rejected. Social conditions and unequal power complicate the debate.',
    sources: [sep('Free Will', 'freewill')],
  }),
  makeIdea({
    slug: 'social-contract',
    title: 'Social Contract',
    summary:
      'A way of asking what could make political authority legitimate among people who must live under shared institutions.',
    context:
      'Contract theories use an imagined agreement or account of consent to examine the basis and limits of government. Hobbes, Locke, and Rousseau offer different accounts of the people, rights, and authority involved.',
    interpretations:
      'A contract may be a model for justification rather than an actual historical event. Critics ask whose consent is counted, what inequalities precede agreement, and whether consent alone can legitimate institutions.',
    sources: [sep('Contractarianism', 'contractarianism-contemporary')],
  }),
  makeIdea({
    slug: 'utilitarianism',
    title: 'Utilitarianism',
    summary:
      'A consequentialist family of ethical views that evaluates actions or rules by their effects on well-being.',
    context:
      'Classical utilitarians such as Bentham and Mill connect right action with promoting happiness or reducing suffering. The approach asks how the interests of different people should count in a moral decision.',
    interpretations:
      'Utilitarians disagree about what well-being consists in, which consequences matter, and whether acts or rules should be assessed. Critics worry about demandingness, rights, and whether aggregate benefit can justify unfair treatment.',
    sources: [sep('The History of Utilitarianism', 'utilitarianism-history')],
  }),
  makeIdea({
    slug: 'categorical-imperative',
    title: 'Categorical Imperative',
    summary:
      'Kant’s name for an unconditional moral requirement that does not depend on a person’s particular aims.',
    context:
      'Kant develops several formulations of the categorical imperative. One asks whether a maxim could be willed as a universal law; another asks that humanity be treated as an end and never merely as a means.',
    interpretations:
      'Kant scholars disagree about how the formulations relate and how they guide difficult cases. The principle is not a simple instruction to predict what would happen if everyone copied an action.',
    sources: [sep('Kant’s Moral Philosophy', 'kant-moral')],
  }),
  makeIdea({
    slug: 'existentialism',
    title: 'Existentialism',
    summary:
      'A diverse modern tradition concerned with freedom, responsibility, lived experience, and the meaning of human existence.',
    context:
      'Writers grouped as existentialists include Kierkegaard, Nietzsche, Beauvoir, and Sartre, though they differ sharply in religious commitments and methods. The label points to recurring questions rather than a single shared doctrine.',
    interpretations:
      'Some existentialist writing treats individual choice as central; other work emphasizes social and historical conditions that shape what choices are possible. Popular summaries can obscure this variety and its political dimensions.',
    sources: [sep('Existentialism', 'existentialism')],
  }),
  makeIdea({
    slug: 'absurdism',
    title: 'Absurdism',
    summary:
      'A response to the tension between people’s search for meaning and a world that may not provide a final answer.',
    context:
      'The absurd is associated especially with Albert Camus, who explores it through essays and fiction. He asks how people might live and act without appeal to a guaranteed ultimate meaning.',
    interpretations:
      'Absurdism is not simply the claim that nothing matters. Camus treats revolt, lucidity, and solidarity as possible responses, while commentators debate how his view relates to existentialism and political action.',
    sources: [sep('Existentialism', 'existentialism')],
  }),
  makeIdea({
    slug: 'bad-faith',
    title: 'Bad Faith',
    summary:
      'An existentialist term for forms of self-deception that deny the complexity of freedom and one’s situation.',
    context:
      'Sartre uses bad faith to describe ways people treat themselves as fixed things or as pure freedom in order to evade responsibility. Beauvoir’s ethics also examines how people obscure their freedom and their dependence on others.',
    interpretations:
      'The idea is not a label for every mistake or insincere statement. Interpretations differ on whether bad faith is conscious, how it relates to social roles, and how institutions shape the options people can imagine.',
    sources: [sep('Simone de Beauvoir', 'beauvoir'), sep('Existentialism', 'existentialism')],
  }),
  makeIdea({
    slug: 'feminist-philosophy',
    title: 'Feminist Philosophy',
    summary:
      'Philosophical work that examines gender, power, knowledge, and the social arrangements that shape people’s lives.',
    context:
      'Feminist philosophers question how concepts and institutions have been formed around unequal relations. Their work spans ethics, political philosophy, epistemology, metaphysics, and the history of philosophy.',
    interpretations:
      'There is no single feminist doctrine. Feminist traditions differ over gender, race, class, sexuality, colonial history, and how freedom and equality should be understood.',
    sources: [sep('Feminist Philosophy', 'feminist-philosophy')],
  }),
  makeIdea({
    slug: 'double-consciousness',
    title: 'Double Consciousness',
    summary:
      'Du Bois’s account of the divided experience produced by seeing oneself through a society shaped by anti-Black judgment.',
    context:
      'In The Souls of Black Folk, W. E. B. Du Bois describes a “two-ness” shaped by the history and institutions of the United States. The concept joins an account of inward experience to social and political conditions.',
    interpretations:
      'Readers debate how the idea has changed across Du Bois’s work and how it relates to later theories of identity. It should not be treated as a timeless psychological trait detached from racism and history.',
    sources: [sep('W. E. B. Du Bois', 'dubois')],
  }),
  makeIdea({
    slug: 'dao',
    title: 'Dao (道)',
    summary:
      'A Chinese term often rendered as way or path, with meanings that vary across texts and traditions.',
    context:
      'In the Laozi and Zhuangzi, dao can name a way of living, a pattern of nature, or what cannot be fully captured in language. Confucian and other Chinese texts use the term in related but distinct ways.',
    interpretations:
      'No single English gloss covers every use. Treating dao as only a cosmic substance or only a personal method can miss how a text connects language, conduct, nature, and political life.',
    sources: [sep('Laozi', 'laozi'), sep('Zhuangzi', 'zhuangzi')],
  }),
  makeIdea({
    slug: 'wu-wei',
    title: 'Wu Wei (無為)',
    summary:
      'A Daoist expression often rendered as non-action, pointing to action that does not force or overmanage a situation.',
    context:
      'The Laozi links wu wei with a way of acting that avoids contrivance and coercion. The phrase appears in discussions of self-cultivation and government, where restraint can allow people and processes to develop.',
    interpretations:
      '“Doing nothing” can be a misleading gloss if it suggests passivity. Translators and interpreters disagree about the balance between effortless action, political critique, and disciplined responsiveness.',
    sources: [sep('Laozi', 'laozi')],
  }),
  makeIdea({
    slug: 'li-ritual-propriety',
    title: 'Li (禮): Ritual Propriety',
    summary:
      'A Confucian term for ritual forms and patterns of conduct that help shape relationships and ethical character.',
    context:
      'In the Analects, li includes formal rites as well as the everyday practices through which respect and responsibility become visible. Confucius connects ritual with learning, music, and the cultivation of judgment.',
    interpretations:
      'Li is not only etiquette or mechanical rule-following. The text asks how inherited forms can express care and order, while leaving open when ritual becomes empty or should be reformed.',
    sources: [sep('Confucius', 'confucius')],
  }),
  makeIdea({
    slug: 'junzi',
    title: 'Junzi (君子)',
    summary:
      'A Confucian ideal of a cultivated person who develops ethical judgment and takes responsibility in social life.',
    context:
      'The term junzi once referred to a person of noble standing, but Confucian texts make moral cultivation central to the ideal. The Analects contrasts it with conduct driven only by narrow advantage.',
    interpretations:
      'The ideal is learned through practice and relationships rather than secured by birth alone. Its relation to social hierarchy and political authority remains a subject for careful historical interpretation.',
    sources: [sep('Confucius', 'confucius')],
  }),
  makeIdea({
    slug: 'mencius-moral-sprouts',
    title: 'Mencius and the Moral Sprouts',
    summary:
      'Mencius’s image for early capacities of moral response that can be cultivated into stable virtues.',
    context:
      'Mencius points to responses such as compassion and shame as beginnings of benevolence and righteousness. Like sprouts, these capacities require suitable conditions and attention to develop.',
    interpretations:
      'The image does not claim that every person already has a complete moral character or will behave well without help. Mencius’s arguments respond to debates about human nature and remain distinct from later Confucian theories.',
    sources: [sep('Mencius', 'mencius')],
  }),
  makeIdea({
    slug: 'xunzi-human-nature',
    title: 'Xunzi on Human Nature',
    summary:
      'Xunzi’s argument that untrained desires need education and ritual if people are to live together well.',
    context:
      'Xunzi contrasts spontaneous desires with the deliberate practices through which people learn ethical conduct. His essay on human nature argues for teaching, models, and ritual as forms of transformation.',
    interpretations:
      'The claim often translated as “human nature is bad” has a technical and disputed meaning. It does not deny that people can become good; it emphasizes the work and social institutions required for that change.',
    sources: [sep('Xunzi', 'xunzi')],
  }),
  makeIdea({
    slug: 'emptiness',
    title: 'Emptiness (Śūnyatā)',
    summary:
      'A Buddhist concept questioning whether things exist through fixed, independent natures of their own.',
    context:
      'Nāgārjuna’s Madhyamaka arguments connect emptiness with dependent arising: things and concepts depend on conditions and relations. The analysis challenges attempts to make them self-grounding.',
    interpretations:
      'Emptiness does not mean that nothing appears or that ordinary life has no consequences. Different Buddhist schools explain its scope and implications in distinct ways.',
    sources: [sep('Nāgārjuna', 'nagarjuna')],
  }),
  makeIdea({
    slug: 'dependent-origination',
    title: 'Dependent Origination',
    summary:
      'The principle that phenomena arise in dependence on causes and conditions rather than from themselves alone.',
    context:
      'Buddhist traditions use dependent origination to explain change, suffering, and the relations among events. Nāgārjuna draws on it to challenge claims that things have an independent essence.',
    interpretations:
      'Accounts of the principle differ across Buddhist texts and schools. It is not merely a theory that one event follows another; its ethical and metaphysical implications require attention to context.',
    sources: [sep('Nāgārjuna', 'nagarjuna')],
  }),
  makeIdea({
    slug: 'anatta-no-self',
    title: 'Anattā (No-Self)',
    summary:
      'A Buddhist teaching that questions whether a permanent, independent self can be found in experience.',
    context:
      'Early Buddhist analysis examines body, feeling, perception, dispositions, and consciousness as changing processes rather than a fixed self. The teaching is connected to liberation from attachment and suffering.',
    interpretations:
      'No-self should not be reduced to the claim that people do not exist or have no continuity. Buddhist traditions and modern scholarship debate how personal identity and responsibility work without a permanent essence.',
    sources: [sep('Nāgārjuna', 'nagarjuna'), sep('Buddha', 'buddha')],
  }),
];

export const ideaEntries = baseIdeaEntries;
