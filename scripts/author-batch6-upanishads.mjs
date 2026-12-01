import { readFile, writeFile } from 'node:fs/promises';

const file = 'resources/content/work-expansion.json';
const records = JSON.parse(await readFile(file, 'utf8'));
const primary = 'wilson-kaushitaki-selection';
const iep = 'iep-upanishads';
const personhood = 'sep-indian-personhood';
const language = 'sep-language-india';

const sections = [
  {
    heading: 'A careful account of this particular selection',
    primaryLocator: 'The Upanishads: Kaushitaki-Upanishad selections', scholarlyLocator: 'The Upanishads and the Vedas',
    paragraphs: [
      'The work linked in this Library is not a complete collection of the Upanishads. Project Gutenberg ebook 12894 is a 1900 anthology edited by Epiphanius Wilson, containing selections from several religious traditions. Its Upanishad section identifies Max Müller as translator and presents passages from the Kauṣītaki Upanishad under headings including “The Couch of Brahman,” “Knowledge of the Living Spirit,” and “Life and Consciousness.” The profile therefore treats those passages as its primary object. It does not claim to summarize every Upanishad or the full Sanskrit source text.',
      'This distinction matters because “the Upanishads” names a diverse body of texts composed and transmitted across a long period, not one book by one author. The anthology’s title and its shortened contents can make a reader think they are viewing a representative or complete set. They are not. The IEP overview describes thirteen major Upanishads and many additional works that use the name. The linked item gives only a small excerpted window into this field, so this article makes the boundary visible before turning to the selected teaching.',
      'The anthology also combines ancient material with a turn-of-the-century editorial frame. Its headings and introductory claims reflect choices made by translators, editors, and publishers long after the Sanskrit text took shape. A modern reading should distinguish what the selected passage says from what the 1900 anthology says about India, religion, or “Eastern” thought. The primary text remains valuable for close reading, but its physical and editorial form is part of the evidence. The article will identify that form rather than treating the digital file as a transparent copy of an unmediated ancient work.',
    ],
  },
  {
    heading: 'What the word Upanishad can and cannot tell us',
    primaryLocator: 'The Upanishads: Introduction', scholarlyLocator: 'The Upanishads and the Vedas',
    paragraphs: [
      'The word Upanishad has often been explained as instruction received by sitting near a teacher, though its etymology and historical force are not reducible to one simple gloss. The term is associated with teachings embedded in Vedic traditions and with philosophical inquiry into self, reality, knowledge, and release from death or rebirth. That broad description is useful, but it should not be imposed on every passage as though all texts share one doctrine or one literary form. The IEP emphasizes that the corpus includes varied styles and voices.',
      'Some Upanishadic passages are dialogues; others are ritual explanations, enigmatic images, lists, or compressed instructions. The selected Kauṣītaki material includes visionary description and accounts of life and consciousness. Calling all of this “mysticism” can make the reasoning disappear, while calling it a uniform philosophical system can make its differences disappear. It is better to ask what each passage is doing: explaining a path, testing a claim, presenting a cosmic image, or drawing a listener toward a conclusion that is not expressed as a modern proposition.',
      'The term also has a history of classification. Vedic traditions understand Upanishads as part of authoritative revelation, while historians study their composition, transmission, and relationship to earlier ritual literature. These approaches answer different questions and should not be confused. A historical account of multiple authorship does not settle a practitioner’s view of sacred authority; a theological account of authority does not remove questions about textual development. The collection’s own arrangement is one layer in this history, and the Library invites readers to notice how names and categories shape what they expect to find.',
    ],
  },
  {
    heading: 'Kauṣītaki and the limits of historical certainty',
    primaryLocator: 'The Upanishads: Kaushitaki-Upanishad selections', scholarlyLocator: 'The Upanishads and the Vedas',
    paragraphs: [
      'The Kauṣītaki Upanishad belongs to an early Vedic group often dated broadly within the first millennium BCE. Exact dates, stages of composition, and relations among textual layers are scholarly questions, not facts that the nineteenth-century anthology resolves. The IEP places the Kauṣītaki among the older prose Upanishads and distinguishes it from later works in the Vedic corpus. Such broad periodization helps readers situate the text while leaving open the complexity of oral composition, recitation, and later written transmission.',
      'The excerpted form complicates historical reading further. A heading in the anthology may gather a passage for modern readers without preserving all the original divisions or context. The selected text’s three topical headings should not be assumed to correspond exactly to three independent ancient chapters. For detailed textual scholarship, a reader needs a fuller edition with Sanskrit, variant readings, and specialist notes. Here, the excerpts are read as a nineteenth-century English selection from an older tradition, and claims about the complete Kauṣītaki are stated only when supported by broader scholarship.',
      'Historical caution is not skepticism for its own sake. It is a way of respecting the distance between the present reader, the translator, the editor, and the communities that preserved the text. The work’s antiquity does not mean it was static, and its transmission does not make every line unusable. It means that the evidence arrives through a history. Readers can still analyze the arguments and images in the available translation while keeping composition dates provisional and distinguishing the anthology’s own statements from more recent historical scholarship.',
    ],
  },
  {
    heading: 'Dialogue as a way of teaching',
    primaryLocator: 'The Couch of Brahman; Knowledge of the Living Spirit', scholarlyLocator: 'The Upanishads as Philosophy',
    paragraphs: [
      'Upanishadic instruction frequently takes place through a speaker and a listener rather than through an impersonal sequence of definitions. A teacher may answer a question indirectly, offer an image, or ask the student to recognize what a first answer has missed. The dramatic exchange makes understanding something that happens between people. It also provides a way to display uncertainty: a listener can be curious, mistaken, or not yet ready to grasp the point. The Kauṣītaki selection’s visionary and instructional passages reward attention to this setting.',
      'Dialogue does not guarantee equality between the speakers. The teacher may control what is asked, what counts as an adequate answer, and when instruction is complete. A reader should therefore notice the authority built into the scene, not imagine that every exchange is an open debate among equals. At the same time, the form can preserve a question that a summary would erase. The identity of the listener, the order of instruction, and the change from one image to another can reveal what kind of knowledge the passage values.',
      'This teaching form also makes the text less like a textbook than many modern summaries imply. Its philosophical content is carried by narrative, metaphor, repetition, and instruction. One can reconstruct an argument from these features, but a reconstruction is an interpretive act. The reader should separate what the translation explicitly says from the claims inferred from its arrangement. This approach allows the passage to be both literary and philosophical: its style is not decoration around an argument but part of how the argument becomes intelligible.',
    ],
  },
  {
    heading: 'The Couch of Brahman',
    primaryLocator: 'The Couch of Brahman', scholarlyLocator: 'Ātman and Brahman',
    paragraphs: [
      'The opening selection presents a visionary journey toward Brahman’s couch, populated by places, guardians, a hall, a throne, and attendants. The imagery turns knowledge into an approach: the knower does not merely receive a definition but travels through a symbolic architecture. Elements of ordinary experience, including perception and the senses, appear transformed into features of a cosmic court. The passage asks the reader to imagine how knowledge of Brahman changes the meaning of the world one inhabits.',
      'Müller’s English text explains several names in parentheses, linking the throne with perception and the attendants with mental or sensory faculties. Those glosses make the image interpretable, but they are translator’s choices and may reflect a particular reading of the Sanskrit. A modern reader should not treat every parenthetical explanation as an uncontroversial feature of the ancient text. The image can be read closely at two levels: as a description of a sacred destination and as a symbolic account of the faculties through which a person encounters experience.',
      'The couch is not an ordinary reward for social rank or material achievement. The passage associates access with knowing, and its language of arrival makes knowledge a transformative orientation. Still, the image is not simply an allegory with one key for every detail. Lists of lakes, rivers, doors, and attendants may carry ritual or cosmological associations that are not recoverable from the English excerpt alone. It is better to preserve some ambiguity than to manufacture a complete symbolic code. The passage’s philosophical force lies partly in how it links knowing with a changed relation to life and reality.',
    ],
  },
  {
    heading: 'Perception and the architecture of the image',
    primaryLocator: 'The Couch of Brahman', scholarlyLocator: 'Ātman and Brahman',
    paragraphs: [
      'The visionary court gives faculties such as perception, mind, and sight a place in the landscape. This arrangement suggests that access to Brahman is not detached from embodied experience: the seeker approaches through the very powers by which ordinary life is perceived and understood. At the same time, those faculties are not presented as ultimate in themselves. The image invites the reader to consider whether the senses are independent authorities or participants in a more comprehensive order of knowledge.',
      'The passage’s spatial language turns an abstract inquiry into a scene of movement. The learner goes toward a destination, encounters its structure, and is received by figures whose names are explained through intellectual or sensory terms. Spatial metaphors can make metaphysics graspable, but they also create risks. A reader may take the destination literally in a way the text does not require, or flatten a living religious image into a schematic diagram. Attention to both the devotional and philosophical dimensions keeps the passage from being reduced to either a map of heaven or a puzzle in symbolism.',
      'The scene further raises a question about the relation between knowing and becoming. To know Brahman appears to alter where one belongs and how one is received. Knowledge is therefore not merely the accumulation of correct statements. It has an existential consequence. The text does not provide a modern account of cognition, and its imagery should not be translated directly into psychology. Yet the passage can still prompt a philosophical question: what changes in a person when a claim about ultimate reality is understood as something that reorganizes one’s relation to perception, identity, and the world?',
    ],
  },
  {
    heading: 'Prāṇa and the coordination of life',
    primaryLocator: 'Knowledge of the Living Spirit; Life and Consciousness', scholarlyLocator: 'The Self',
    paragraphs: [
      'Prāṇa is commonly translated as breath or life-breath, but in the selected text it can refer to a principle of life that coordinates bodily and mental faculties. It should not be confused with oxygen in a modern physiological explanation, nor treated as a single term with the same meaning in every Indian tradition. The passages ask which faculty is primary and what makes a living person more than a set of separate functions. Breath becomes a way of thinking about the dependence of speech, sight, hearing, and mind on a sustaining life.',
      'The text imagines faculties competing or depending on one another, using narrative and analogy to make their relation visible. If a sense withdraws or fails, the person may remain alive; if the life-principle departs, the other powers no longer function in the same way. The point is not a laboratory demonstration. It is an argument about priority and integration expressed through a traditional account of the body. A modern reader can examine whether the comparison supports the conclusion while recognizing that its explanatory vocabulary belongs to a different intellectual history.',
      'The image of breath also connects individual life to a broader order. In Vedic settings, breath, wind, sacrifice, and cosmic processes can be related through correspondences. The selection presents the inner life not as an isolated private possession but as a point of connection with a reality larger than the individual. That connection may be understood ritually, cosmologically, or metaphysically depending on the interpretive tradition. The article avoids equating these readings, because the English excerpt and its nineteenth-century glosses do not settle every question about the Sanskrit concept.',
    ],
  },
  {
    heading: 'The senses are powerful but not self-sufficient',
    primaryLocator: 'Knowledge of the Living Spirit', scholarlyLocator: 'The Self',
    paragraphs: [
      'Speech, sight, hearing, and mind make ordinary experience possible, but the text asks whether any one of them can explain the life of the person as a whole. By giving these faculties a voice or role in the passage, the narrative turns a philosophical problem into a contest. Their importance is acknowledged even as their dependence is exposed. A faculty can perform its function without being the ultimate source of the living unity that allows its function to matter.',
      'This argument can be compared with modern questions about whether perception, language, or cognition is fundamental, but the comparison should be careful. The Upanishadic passage is not an early neuroscience theory and does not report controlled experiments. It reasons through a traditional model of life, consciousness, and the senses. Modern readers can ask what evidence its analogies provide, while also noticing the different background assumptions about body and self. The value of comparison lies in sharpening the difference, not pretending that ancient and modern vocabularies are interchangeable.',
      'The passage’s hierarchy of faculties also raises a question about impairment and personhood. If speech, vision, or hearing is absent, does that make a person less fully human? The narrative’s point appears to be that no single faculty exhausts life; it should not be turned into a ranking of people by their bodily capacities. Ethical use of a metaphysical text requires attention to how its claims might be applied to embodied persons. Readers can distinguish the argument about explanatory dependence from any unsupported judgment about whose life is valuable.',
    ],
  },
  {
    heading: 'Consciousness and the living self',
    primaryLocator: 'Life and Consciousness', scholarlyLocator: 'The Self; Ātman and Brahman',
    paragraphs: [
      'The selection’s discussion of consciousness asks what makes experience belong to a living subject. The English phrase “living spirit” can obscure the range of meanings in the source text; the passage connects life, awareness, and the self through the term prajñātman in Müller’s rendering. It explores whether speech, sight, hearing, or thought can be treated as the deepest identity of a person. The answer shifts attention from a particular capacity toward the principle through which capacities are experienced and coordinated.',
      'A distinction between the knower and the known appears in many philosophical traditions, but the Upanishadic treatment does not map neatly onto modern theories of consciousness. The text’s concern includes metaphysical questions about what survives bodily change and how knowledge relates to liberation. Its image of an inner principle is not simply the claim that each person has a private mental object hidden behind experience. Readers should ask how the passage uses the language of self, breath, and awareness rather than importing a modern Cartesian picture without argument.',
      'The idea of a witnessing or sustaining self also has a long and contested afterlife. Some later Vedanta interpretations make the relation between ātman and Brahman central, while Buddhist schools reject a permanent, indivisible self. The IEP and SEP overviews emphasize that Indian philosophical traditions do not agree on personhood. The Kauṣītaki excerpt is one contribution to that debate, not the voice of every South Asian tradition. Its claims should be presented as claims made within this text and its reception, not as universal descriptions of Indian thought.',
    ],
  },
  {
    heading: 'Waking, dreaming, and the limits of ordinary certainty',
    primaryLocator: 'Life and Consciousness', scholarlyLocator: 'The Self',
    paragraphs: [
      'Reflections on consciousness naturally invite attention to different conditions of experience: waking, dreaming, sleep, and death. The Kauṣītaki material uses such contrasts to ask what remains when familiar faculties are absent or altered. A dream can unsettle the assumption that waking perception is the only possible mode of awareness; deep sleep can raise the question of whether consciousness requires continuous, reportable thought. These are philosophical prompts within a religious text, not empirical claims about sleep stages in the current scientific sense.',
      'The inference from altered experience to a deeper self is not automatic. A modern reader may ask whether a gap in memory proves an enduring witness, or whether the passage’s conclusion depends on metaphysical assumptions about what a person is. The text encourages the reader to move beyond surface identification with a particular thought or sense, but the reasoning deserves scrutiny. Exploring a passage critically does not require dismissing its religious framework; it means making its premises and its inferential steps visible.',
      'Comparisons with other Upanishadic accounts of waking, dreaming, and sleep must remain distinct from claims about this anthology’s excerpt. The current online selection is brief and edited; it does not include every discussion found in the broader corpus. The IEP’s overview shows that Upanishadic treatments of self vary and sometimes challenge one another. Where this reading guide invokes other texts, it does so to situate a question, not to imply that those passages are printed in the linked volume or that they express one unified doctrine.',
    ],
  },
  {
    heading: 'Knowing as more than collecting propositions',
    primaryLocator: 'The Couch of Brahman; Knowledge of the Living Spirit', scholarlyLocator: 'The Upanishads as Philosophy',
    paragraphs: [
      'The selection repeatedly links knowing with transformation. The person who knows is described as arriving at a sacred destination, understanding the relation of life and faculties, or being freed from a prior limitation. Knowledge is not presented only as a set of sentences one could memorize without changing anything. It involves recognizing a relation between one’s life and a larger order. This does not mean that reasoning is absent; it means that the text’s account of understanding includes practice, orientation, and consequence.',
      'Such an account challenges a narrow view of philosophy as the production of abstract propositions alone. The Upanishadic material can be analyzed for arguments while also read as instruction embedded in religious life. The IEP notes that scholars dispute whether the texts count as philosophy partly because they are composite and do not present one systematic position. That disagreement exposes different definitions of philosophy. If systematic unity is the only test, many dialogues, poems, and exploratory texts will be excluded before they are read.',
      'At the same time, transformation claims need careful evaluation. The passage may say that a particular knowledge leads to liberation or a changed destiny; the historical profile should identify that as the text’s religious-philosophical claim rather than as a fact established for all readers. A reader can ask what kind of evidence supports the claim within the text, how its imagery persuades, and what assumptions it shares with its community. This form of reading respects the work’s purpose while avoiding the mistake of presenting its soteriology as a neutral empirical report.',
    ],
  },
  {
    heading: 'Language, names, and what resists description',
    primaryLocator: 'The Couch of Brahman; Life and Consciousness', scholarlyLocator: 'The Upanishads and Philosophy of Language',
    paragraphs: [
      'The Upanishadic inquiry into ultimate reality uses language while also confronting the limits of language. Names, metaphors, and explanations guide the listener, yet the reality described may exceed the categories used to describe it. This tension is not a reason to treat the text as meaningless. It may be a deliberate way to distinguish a pointer from the thing toward which it points. A phrase can orient attention without functioning as a complete definition of Brahman or the self.',
      'The Stanford Encyclopedia’s discussion of language in classical Indian philosophy describes the complicated role of speech and scripture in Upanishadic practice. Language can be sacred and instructive while also inadequate to capture Brahman. The Kauṣītaki selection’s symbolic court makes this difficulty concrete: it relies on names and images to guide the reader toward what cannot be reduced to a list of objects. That account should not be used to silence interpretation. Rather, it invites readers to ask what the words enable, where they reach their limit, and why silence or experience may be invoked.',
      'Translation intensifies the problem. English equivalents such as self, spirit, breath, consciousness, and ultimate reality carry assumptions that may not align exactly with Sanskrit usage. Müller’s Victorian choices are historically important but cannot settle the meaning of every term. A careful reader compares how translators handle the same word and consults scholarship before treating an English phrase as a precise technical definition. The point is not to distrust every translation; it is to remember that an accessible translation is a guide across languages, not the disappearance of linguistic difference.',
    ],
  },
  {
    heading: 'Ritual, interior knowledge, and continuity',
    primaryLocator: 'The Couch of Brahman; Knowledge of the Living Spirit', scholarlyLocator: 'From Ritual to Philosophy',
    paragraphs: [
      'Upanishadic thought grows within Vedic traditions that include ritual, recitation, and sacrificial practice. A familiar history tells this as a clean move from external ritual to inner philosophy, but that contrast can be misleading. The texts often reinterpret ritual images rather than simply reject them, and religious practice remains important in later philosophical traditions. The selection’s court and offering imagery can therefore carry ritual resonances even when the passage emphasizes knowledge of life and consciousness.',
      'The movement inward does not mean that a private mind replaces the entire religious world. Rather, the text explores correspondences between human faculties, life, and cosmic order. Such correspondences have appeared in ritual contexts, cosmology, and philosophical reasoning. Readers should avoid describing them as primitive science or as a direct anticipation of modern psychology. They belong to a different explanatory framework in which knowledge, ritual, and liberation can be interdependent.',
      'The tension between ritual action and knowledge continues across Indian traditions. Some thinkers emphasize correct practice, some insight into self and Brahman, and others deny that the Vedas or an enduring self have the authority assumed by Upanishadic accounts. The IEP overview traces these different receptions and schools. The selected passage cannot represent them all, but reading it against this wider landscape shows why the question of continuity matters: later philosophers were not merely repeating an ancient doctrine; they argued about what the texts authorize and how their teachings fit together.',
    ],
  },
  {
    heading: 'Death, rebirth, and the possibility of freedom',
    primaryLocator: 'The Couch of Brahman; Knowledge of the Living Spirit', scholarlyLocator: 'Karma, Saṃsāra, and Mokṣa',
    paragraphs: [
      'The Upanishadic concern with self and consciousness is tied to questions of death and release. Knowledge can be presented as a way to overcome mortality or to understand what continues beyond bodily change. The selected Kauṣītaki material’s journey imagery gives this concern a narrative form. A destination beyond ordinary life is described through a sacred world and its reception. The profile identifies this as a religious claim in the text, not a modern observation that can be verified independently from the translation.',
      'Karma and rebirth also have histories that cannot be reduced to one doctrine. The IEP notes that early Upanishads contain varied accounts of action and future consequence, and that some passages develop ritual ideas into wider explanations of moral causality. Other Indian schools reinterpret, modify, or reject elements of these accounts. This diversity matters because a generalized statement such as “Indian philosophy believes in rebirth” erases disagreements. The article confines itself to the selected text and uses broader scholarship to name the debates around it.',
      'The prospect of liberation raises an ethical question about how freedom relates to life in the world. If knowledge releases a person from ordinary attachments, does it deepen care for others or turn attention away from their suffering? The Upanishadic materials do not all answer in one way, and later schools develop different accounts of practice and responsibility. Readers can hold the metaphysical promise and its ethical implications together. A reading that treats liberation as either purely inward escape or a simple moral program misses the complexity of the traditions that have worked with these texts.',
    ],
  },
  {
    heading: 'A corpus with differences, not a single doctrine',
    primaryLocator: 'The Upanishads: Introduction', scholarlyLocator: 'Main Upaniṣads; Ātman and Brahman',
    paragraphs: [
      'The Upanishads do not present a single, fully harmonized account of self and ultimate reality. They contain teachings associated with different teachers, settings, images, and periods. Some passages connect self and Brahman; others describe the self as active, embodied, or related to cosmic forces in different ways. Even where later schools treat the corpus as a coherent source of truth, philosophical work is required to interpret apparent tensions. The IEP overview emphasizes that this composite form is central to debate about the texts’ philosophical character.',
      'The Kauṣītaki selection should therefore not be used as a representative sample of every Upanishad. It offers specific teachings about Brahman, life, and consciousness, but other early texts pose different questions and use different forms. Nor should it be collapsed into later Advaita Vedanta, which develops a systematic nondual reading of a much wider textual tradition. Later Advaita is a historically influential interpretation, not a synonym for everything the Upanishads say.',
      'Plurality does not prevent comparison. Readers can compare how different texts use the terms ātman and Brahman, how they reason from ritual or experience, and what they take knowledge to accomplish. But comparisons should preserve the source and period of each claim. A careful profile uses phrases such as “this passage suggests” or “a later Vedanta interpretation argues” instead of making claims about a monolithic Hindu philosophy. Such precision makes it easier to see both intellectual inheritance and disagreement.',
    ],
  },
  {
    heading: 'Later interpretation and Vedānta',
    primaryLocator: 'The Upanishads: Introduction', scholarlyLocator: 'The Upanishads and Vedānta',
    paragraphs: [
      'Later Vedanta traditions take the Upanishads as central sources and develop systematic interpretations of their teachings. The same sentence or image can be read as affirming identity between individual self and Brahman, as describing dependence or relation, or within another metaphysical framework. These readings are not simply errors introduced after the ancient text; they are historically significant philosophical arguments about what the text means and how its claims cohere.',
      'The distinction between a source text and its commentary is essential. The 1900 anthology offers an English selection with an older editorial framing; it does not provide the full commentarial history. A reader who wants to understand how Shankara, Ramanuja, or Madhva interpret a passage needs their works and reliable scholarship on those traditions. The Stanford Encyclopedia’s personhood entry notes that later schools differ on the nature of the self and its relation to ultimate reality. That disagreement is one reason not to attach a single doctrinal label to the excerpt.',
      'Reception also changes what readers notice. A Vedanta commentator may treat a passage as part of a coherent scriptural whole; a historian may ask how its layers formed; a practitioner may hear it in ritual or contemplative settings. Each approach has methods and assumptions. A thoughtful reading can place them in conversation without pretending that one method replaces all the others. The Library article presents basic context and reading questions, not a substitute for tradition-specific study or a definitive resolution of centuries of interpretation.',
    ],
  },
  {
    heading: 'Müller, Wilson, and the 1900 anthology',
    primaryLocator: 'Project Gutenberg edition metadata; The Upanishads', scholarlyLocator: 'The Upanishads in the Modern Period',
    paragraphs: [
      'Max Müller’s translation appears inside an anthology edited by Epiphanius Wilson and published in a revised edition in 1900. Project Gutenberg’s metadata lists several translators for the collection as a whole, because it combines texts from different languages and traditions. The Kauṣītaki excerpts are identified as Müller’s translation, but the e-book is not the complete Sacred Books of the East volume devoted to the Upanishads. This bibliographic distinction corrects the impression created by the current catalog’s broad title.',
      'The anthology’s introductory language reflects nineteenth-century comparative religion and colonial-era scholarship. It sometimes praises Indian texts by contrasting them with Western traditions and uses categories that modern scholarship treats critically. Such writing can still be studied as evidence of how the texts were presented to English readers, but it should not be repeated as neutral description. The editor’s preface and the translated passage are different kinds of material; the reader should know whose voice is speaking at each point.',
      'The digital transcription is convenient and preserves an influential historical English version, but it is not a modern critical edition. It lacks the apparatus needed for close philological study and may simplify the selected text’s divisions. Readers should compare current translations and specialist scholarship when making detailed claims about Sanskrit vocabulary or textual history. The article keeps the Gutenberg link for access while recording its scope and limits plainly, so that the reading experience does not imply more than the source can support.',
    ],
  },
  {
    heading: 'How to read the excerpt closely',
    primaryLocator: 'The Couch of Brahman; Knowledge of the Living Spirit; Life and Consciousness', scholarlyLocator: 'The Upanishads as Philosophy',
    paragraphs: [
      'Begin by identifying the speaker, listener, and image in each section. Note when the passage moves from a description of a sacred place to an account of a faculty or life principle. Ask whether a sentence is making a claim, giving an analogy, naming a ritual association, or narrating an encounter. These distinctions keep the reader from turning every poetic image into a literal doctrine and help reconstruct the reasoning that the excerpt presents.',
      'Next, underline words whose English meaning seems broad or uncertain: self, spirit, breath, consciousness, knowledge, and Brahman. Compare their use across the excerpt rather than assuming that each word has one stable definition. Where the translator supplies a parenthetical explanation, mark it as an interpretive guide. The IEP and SEP essays can provide context, but they should not be used to erase ambiguity in the primary source. Scholarly summaries offer orientation; close reading still begins with the passage itself.',
      'Finally, distinguish the claims of the excerpt from later interpretations and from your own response. A reader may find the idea of consciousness as a sustaining principle persuasive, puzzling, or incompatible with their own commitments. The aim is not to compel agreement. It is to understand what the text claims, what reasons or images it offers, and what questions remain. This method makes room for religious respect and philosophical criticism at the same time.',
    ],
  },
  {
    heading: 'Access, audience, and interpretive responsibility',
    primaryLocator: 'Project Gutenberg edition metadata; The Upanishads', scholarlyLocator: 'The Upanishads in the Modern Period',
    paragraphs: [
      'An English reader approaches the Kauṣītaki passage through several layers of mediation: Sanskrit composition and transmission, Müller’s translation, Wilson’s anthology, and a twentieth-century digital transcription. Each layer makes access possible while introducing decisions about selection, terminology, spelling, and arrangement. Naming these layers does not make the text inaccessible or invalidate the translation. It helps the reader distinguish a useful route into the work from a claim to have encountered the complete original without interpretation.',
      'The Upanishads have been read in modern religious, philosophical, nationalist, and comparative settings. Those readings have brought the texts to new audiences, but they can also present one school’s interpretation as the timeless message of all Indian thought. The IEP account of modern reception helps locate that history, while the primary selection remains our basis for claims about what appears in this volume. Readers can ask whose interpretation is being presented, what community or debate it addresses, and which other voices are absent from the anthology.',
      'This matters when a short passage is quoted as proof of a universal claim about consciousness, spirituality, or the unity of world religions. The Kauṣītaki excerpt can support discussion of its own images and arguments; it cannot by itself represent every Upanishad, Hindu tradition, or philosophy of South Asia. A responsible reader includes the limits alongside the insight. That practice protects the text from being used as a decorative source for ideas it may not actually express and makes future comparison more accurate.',
    ],
  },
  {
    heading: 'Questions that remain open',
    primaryLocator: 'The Couch of Brahman; Knowledge of the Living Spirit; Life and Consciousness', scholarlyLocator: 'The Upanishads as Philosophy',
    paragraphs: [
      'What does the passage mean by knowing Brahman: a conclusion one can state, a transformation in how one lives, or an experience that exceeds language? The selected imagery supports more than one kind of answer. The text links knowledge with approach and reception, while the translator’s explanatory glosses make some parts appear more conceptual. Readers can compare the two registers and ask whether they complement one another or pull in different directions.',
      'Does the account of prāṇa explain consciousness or name a principle within a religious worldview? The passage gives breath and life a central role, but its inference is not a modern physiological demonstration. Readers can assess its reasoning without judging it by standards it does not claim to meet. They can also ask what kinds of evidence should support metaphysical accounts of personhood, and how a traditional text invites its audience to recognize such evidence.',
      'How much can a brief excerpt tell us about the Upanishads as a whole? It can introduce a reader to particular images and questions, but it cannot represent the full corpus or the traditions that interpret it. The most honest answer is to read the available passage deeply, then compare it with other Upanishads and with historical scholarship. This limit is not a flaw to hide; it is a reason to make the work’s scope explicit and to treat the reading room as an invitation to further study.',
    ],
  },
];

const record = {
  slug: 'upanishads-sacred-books-east',
  editorialClassification: 'A 1900 anthology’s selected English excerpts from the Kauṣītaki Upanishad on Brahman, prāṇa, and consciousness',
  editionNote: 'Project Gutenberg ebook 12894 is Sacred Books of the East, an anthology edited by Epiphanius Wilson in a revised 1900 edition. Its Upanishad section identifies F. Max Müller as translator and presents selected Kauṣītaki Upanishad passages under the headings “The Couch of Brahman,” “Knowledge of the Living Spirit,” and “Life and Consciousness.” This is not the complete Kauṣītaki Upanishad, Müller’s full Sacred Books of the East Upanishads volume, or a representative collection of all Upanishads. The anthology’s editorial introduction reflects its period and should be read critically.',
  sources: [
    { id: primary, label: 'Selected Kauṣītaki Upanishad passages in Sacred Books of the East', href: 'https://www.gutenberg.org/cache/epub/12894/pg12894-images.html', bibliography: 'Project Gutenberg ebook 12894, revised 1900 anthology edited by Epiphanius Wilson; Upanishad excerpts translated by F. Max Müller.' },
    { id: iep, label: 'Internet Encyclopedia of Philosophy: Upanisads', href: 'https://iep.utm.edu/upanisad/', bibliography: 'Scholarly overview of Upanishadic texts, their diversity, philosophical themes, and later reception.' },
    { id: personhood, label: 'Stanford Encyclopedia of Philosophy: Personhood in Classical Indian Philosophy', href: 'https://plato.stanford.edu/entries/personhood-india/', bibliography: 'Scholarly account of personhood, ātman, and debates among classical Indian traditions.' },
    { id: language, label: 'Stanford Encyclopedia of Philosophy: Language and Testimony in Classical Indian Philosophy', href: 'https://plato.stanford.edu/entries/language-india/', bibliography: 'Scholarly discussion of language, scripture, and Upanishadic conceptions of Brahman.' },
  ],
  sections: sections.map((section) => ({
    heading: section.heading,
    paragraphs: section.paragraphs.map((text) => ({
      text,
      citations: [
        { sourceId: primary, locator: section.primaryLocator },
        { sourceId: iep, locator: section.scholarlyLocator },
      ],
    })),
  })),
  structure: [
    { label: 'The Couch of Brahman', description: 'A symbolic approach to Brahman through a court, throne, and attendants associated with faculties and knowledge.', citations: [{ sourceId: primary, locator: 'The Couch of Brahman' }] },
    { label: 'Knowledge of the Living Spirit', description: 'A discussion of the relation among life, breath, and the faculties of embodied experience.', citations: [{ sourceId: primary, locator: 'Knowledge of the Living Spirit' }] },
    { label: 'Life and Consciousness', description: 'A further inquiry into prāṇa, awareness, and what sustains the living person.', citations: [{ sourceId: primary, locator: 'Life and Consciousness' }] },
  ],
  readerCompanion: {
    approach: 'Treat the linked 1900 anthology as a short, historically mediated selection from the Kauṣītaki Upanishad. Read the images and claims closely, and compare modern translations before drawing conclusions about Sanskrit terms or the wider Upanishadic corpus.',
    guideposts: [
      { label: 'Keep the selection boundary visible', explanation: 'This Gutenberg anthology contains only selected Kauṣītaki passages, not the complete Upanishads or a complete Sacred Books of the East translation volume.', citations: [{ sourceId: primary, locator: 'Project Gutenberg edition metadata' }, { sourceId: iep, locator: 'The Upanishads and the Vedas' }] },
      { label: 'Distinguish translation from gloss', explanation: 'Parenthetical explanations and English equivalents reflect editorial decisions; compare other translations before treating them as exact definitions.', citations: [{ sourceId: primary, locator: 'The Couch of Brahman' }, { sourceId: language, locator: 'The Upanishads and Philosophy of Language' }] },
      { label: 'Avoid a single doctrine for all schools', explanation: 'Later Indian traditions disagree about self, Brahman, and liberation; identify which text or commentator supports each claim.', citations: [{ sourceId: iep, locator: 'Ātman and Brahman' }, { sourceId: personhood, locator: 'Vedic Conception of Persons: Upaniṣads' }] },
    ],
    questions: [
      { question: 'What kind of knowledge is represented by the journey to Brahman’s couch?', whyItMatters: 'The image may describe religious vision, transformed understanding, or both, and it shapes how one reads the passage’s account of knowledge.', citations: [{ sourceId: primary, locator: 'The Couch of Brahman' }, { sourceId: iep, locator: 'The Upanishads as Philosophy' }] },
      { question: 'Does prāṇa explain consciousness, or name a sustaining principle within a religious worldview?', whyItMatters: 'The answer distinguishes the passage’s metaphysical reasoning from modern physiological explanation.', citations: [{ sourceId: primary, locator: 'Knowledge of the Living Spirit; Life and Consciousness' }, { sourceId: personhood, locator: 'Vedic Conception of Persons: Upaniṣads' }] },
      { question: 'How can a brief translated excerpt be used without treating it as the whole Upanishadic tradition?', whyItMatters: 'Clear scope protects readers from generalizing one text, one translator, or one later interpretation to a diverse corpus.', citations: [{ sourceId: primary, locator: 'Project Gutenberg edition metadata' }, { sourceId: iep, locator: 'The Upanishads and the Vedas' }] },
    ],
  },
  relatedEntries: [],
};

const words = record.sections.flatMap((section) => section.paragraphs.map((paragraph) => paragraph.text)).join(' ').trim().split(/\s+/u).filter(Boolean).length;
if (words < 5000) throw new Error('Upanishads expansion has only ' + words + ' substantive words.');
const index = records.findIndex((item) => item.slug === record.slug);
if (index >= 0) records[index] = record;
else records.push(record);
await writeFile(file, JSON.stringify(records, null, 2) + '\n', 'utf8');
console.log(JSON.stringify({ slug: record.slug, words, sections: record.sections.length }));
