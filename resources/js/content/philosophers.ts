import { makePhilosopher } from './factories';
import { encyclopediaSource as sep } from './references';

export const philosopherEntries = [
  makePhilosopher({
    slug: 'socrates',
    title: 'Socrates',
    lifespan: 'c. 470–399 BCE',
    summary:
      'An Athenian teacher remembered through dialogues and reports that make questioning itself a philosophical practice.',
    setting:
      'Socrates left no writings of his own. Plato, Xenophon, Aristophanes, and later authors offer different portraits, so the historical person cannot be cleanly separated from the figures those sources present.',
    questions:
      'In Plato’s dialogues, Socrates tests confident claims about virtue, justice, and knowledge by asking for reasons and definitions. The exchanges often end without a settled answer, making intellectual humility part of the inquiry.',
    sources: [sep('Socrates', 'socrates')],
  }),
  makePhilosopher({
    slug: 'plato',
    title: 'Plato',
    lifespan: 'c. 428/427–348/347 BCE',
    summary:
      'An Athenian philosopher whose dialogues examine knowledge, justice, education, love, and the structure of reality.',
    setting:
      'Plato founded a school in Athens known as the Academy and wrote philosophical dialogues, many of them featuring Socrates. Their literary form preserves arguments through voices and scenes rather than presenting a single authorial treatise.',
    questions:
      'Plato asks whether knowledge can reach stable objects beyond changing appearances and how a just life relates to a just city. His dialogues disagree with one another in emphasis, and readers debate how far any speaker represents Plato’s own view.',
    sources: [sep('Plato', 'plato')],
  }),
  makePhilosopher({
    slug: 'aristotle',
    title: 'Aristotle',
    lifespan: '384–322 BCE',
    summary:
      'A Greek philosopher whose surviving works investigate ethics, politics, nature, logic, rhetoric, and art.',
    setting:
      'Aristotle studied at Plato’s Academy, later taught Alexander of Macedon, and established a school in Athens. Many surviving texts appear to be lecture materials or edited collections, not polished books prepared for public circulation.',
    questions:
      'His investigations often begin from ordinary experience and ask what explains a thing’s characteristic activity. In ethics he connects flourishing with virtuous activity; in natural philosophy he studies causes, change, and living forms.',
    sources: [sep('Aristotle', 'aristotle')],
  }),
  makePhilosopher({
    slug: 'epicurus',
    title: 'Epicurus',
    lifespan: '341–270 BCE',
    summary:
      'An ancient Greek thinker who tied a good life to freedom from bodily pain, mental disturbance, and needless fear.',
    setting:
      'Epicurus taught in a community in Athens often called the Garden. His school combined an atomist account of nature with an ethic of friendship, modest pleasure, and release from anxieties about divine punishment and death.',
    questions:
      'Epicurean pleasure is not simply indulgence: stable well-being depends on distinguishing necessary desires from empty ones. Later critics sometimes reduced the school to luxury, a caricature that obscures its emphasis on moderation and companionship.',
    sources: [sep('Epicurus', 'epicurus')],
  }),
  makePhilosopher({
    slug: 'epictetus',
    title: 'Epictetus',
    lifespan: 'c. 50–c. 135 CE',
    summary:
      'A Stoic teacher whose surviving lessons focus on judgment, agency, and the discipline of attention.',
    setting:
      'Born in the Roman Empire and enslaved before gaining freedom, Epictetus taught in Rome and later Nicopolis. His student Arrian recorded teachings associated with him in the Discourses and the shorter Enchiridion.',
    questions:
      'Epictetus distinguishes what depends on our judgments and choices from what does not. The distinction is meant to guide ethical practice, not deny bodily, social, or political conditions that shape people’s lives.',
    sources: [sep('Stoicism', 'stoicism')],
  }),
  makePhilosopher({
    slug: 'marcus-aurelius',
    title: 'Marcus Aurelius',
    lifespan: '121–180 CE',
    summary:
      'A Roman emperor and Stoic writer whose private reflections return to duty, mortality, and shared human life.',
    setting:
      'Marcus Aurelius ruled from 161 to 180 CE. The notes later collected as the Meditations were written in Greek and were not framed as a public philosophical treatise; their exact occasions and intended readership remain uncertain.',
    questions:
      'The Meditations repeatedly ask how attention and judgment can answer changing circumstances. Reading the work beside Stoic teaching clarifies its concerns while leaving room for the pressures and responsibilities of imperial rule.',
    sources: [sep('Stoicism', 'stoicism')],
  }),
  makePhilosopher({
    slug: 'augustine-of-hippo',
    title: 'Augustine of Hippo',
    lifespan: '354–430 CE',
    summary:
      'A North African Christian bishop whose writings explore memory, time, desire, evil, and political community.',
    setting:
      'Augustine was born in Thagaste, in present-day Algeria, and became bishop of Hippo. His philosophical writing grew through engagement with classical education, Christian scripture, and debates within the religious communities of late antiquity.',
    questions:
      'In the Confessions, reflection on a life becomes inquiry into memory, will, time, and the search for truth. The City of God considers political history and human allegiance through a theological framework that has shaped and provoked later readers.',
    sources: [sep('Augustine', 'augustine')],
  }),
  makePhilosopher({
    slug: 'avicenna',
    title: 'Avicenna (Ibn Sina)',
    lifespan: 'c. 970–1037 CE',
    summary:
      'A Persian philosopher and physician whose systematic works reshaped metaphysics, logic, and medicine across several traditions.',
    setting:
      'Avicenna wrote in the intellectual world of the Persianate and Arabic-speaking Islamic lands. He brought Greek philosophical materials into a new synthesis and wrote major works including The Healing and The Book of Salvation.',
    questions:
      'His arguments distinguish what a thing is from the fact that it exists, and consider how contingent beings depend on a necessary existent. Later Islamic, Jewish, and Latin thinkers adopted, revised, and criticized parts of his system.',
    sources: [sep('Ibn Sina (Avicenna)', 'ibn-sina')],
  }),
  makePhilosopher({
    slug: 'al-ghazali',
    title: 'Al-Ghazali',
    lifespan: 'c. 1056–1111 CE',
    summary:
      'A Muslim theologian, jurist, philosopher, and mystic whose writings scrutinized reason, certainty, and spiritual practice.',
    setting:
      'Al-Ghazali taught in the Seljuk-era scholarly world and later withdrew from public office. His works engage Islamic theology and philosophy, including the arguments of Avicenna and other philosophers, while also treating ethics and spiritual discipline.',
    questions:
      'The Incoherence of the Philosophers challenges particular metaphysical claims, especially about causation and the world’s eternity. It is not a rejection of every use of reason; later philosophers, including Averroes, answered his criticisms in turn.',
    sources: [sep('al-Ghazali', 'al-ghazali')],
  }),
  makePhilosopher({
    slug: 'averroes',
    title: 'Averroes (Ibn Rushd)',
    lifespan: '1126–1198 CE',
    summary:
      'An Andalusian Muslim jurist and philosopher known for extensive commentaries on Aristotle and arguments about reason and revelation.',
    setting:
      'Averroes worked in Córdoba and other Almohad cities as a judge and physician as well as a philosopher. His commentaries helped transmit Aristotelian philosophy into Latin and Hebrew scholarly traditions.',
    questions:
      'In The Incoherence of the Incoherence, he replies to al-Ghazali’s attack on the philosophers. His work asks how demonstrative reasoning, religious interpretation, and public teaching relate without assuming that they use the same methods.',
    sources: [sep('Averroes', 'averroes')],
  }),
  makePhilosopher({
    slug: 'maimonides',
    title: 'Maimonides',
    lifespan: '1138–1204 CE',
    summary:
      'A Jewish philosopher, legal scholar, and physician whose work developed within the diverse intellectual culture of the medieval Islamicate world.',
    setting:
      'Maimonides was born in Córdoba and later lived in North Africa and Egypt. He wrote major works in Judeo-Arabic, including the Guide of the Perplexed, engaging Jewish scripture alongside Greek and Islamic philosophy.',
    questions:
      'The Guide considers how philosophical reasoning and scriptural language can be read together. Maimonides’ account of divine attributes, prophecy, and human perfection has produced lasting disagreement among religious and philosophical readers.',
    sources: [sep('Maimonides', 'maimonides')],
  }),
  makePhilosopher({
    slug: 'ibn-khaldun',
    title: 'Ibn Khaldun',
    lifespan: '1332–1406 CE',
    summary:
      'A North African historian and political thinker who studied how social bonds, economies, and states change over time.',
    setting:
      'Ibn Khaldun was born in Tunis and served in several North African and Andalusian courts. His Muqaddimah introduces a universal history by examining the conditions that shape collective life and political authority.',
    questions:
      'He analyzes group solidarity, the rise of dynasties, taxation, labor, and the limits of rulers. His historical method asks readers to test reports against social and material conditions instead of accepting them solely because they were transmitted.',
    sources: [sep('Medieval Political Philosophy', 'medieval-political')],
  }),
  makePhilosopher({
    slug: 'laozi',
    title: 'Laozi',
    lifespan: 'Traditional dates uncertain; the Laozi is a layered text',
    summary:
      'A traditional name associated with the Daodejing, a compact Chinese text on the Way, conduct, and political order.',
    setting:
      'The figure Laozi is presented in later traditions as an ancient teacher, but the historicity of that biography is debated. The text bearing his name circulated in multiple forms before later versions were established.',
    questions:
      'The Laozi uses paradox and images from the natural world to question ambition, force, and rigid naming. Its ideas have shaped both philosophical Daoist readings and religious traditions, which should not be collapsed into one school.',
    sources: [sep('Laozi', 'laozi')],
  }),
  makePhilosopher({
    slug: 'zhuangzi',
    title: 'Zhuangzi',
    lifespan: 'Traditionally late 4th century BCE; dates uncertain',
    summary:
      'A Chinese thinker associated with a playful, skeptical text that tests fixed viewpoints through stories and argument.',
    setting:
      'The Zhuangzi is a layered collection containing material from different hands. The historical figure Zhuang Zhou is associated especially with its early inner chapters, while the boundaries of his authorship remain debated.',
    questions:
      'Parables and shifts in perspective challenge claims to a single, effortless standpoint. The text explores language, skill, change, and how a person might move through life without forcing every situation into inherited categories.',
    sources: [sep('Zhuangzi', 'zhuangzi')],
  }),
  makePhilosopher({
    slug: 'mencius',
    title: 'Mencius (Mengzi)',
    lifespan: 'c. 4th century BCE; dates approximate',
    summary:
      'A Confucian thinker who argued that moral development begins with human capacities that need care and cultivation.',
    setting:
      'Mencius traveled among rulers during the Warring States period and argued for humane government. The text bearing his name records conversations and arguments preserved by a later textual tradition.',
    questions:
      'He describes beginnings of compassion, shame, respect, and moral judgment as capacities that can be strengthened or neglected. The image of four sprouts supports an account of cultivation, not a claim that people automatically act well.',
    sources: [sep('Mencius', 'mencius')],
  }),
  makePhilosopher({
    slug: 'xunzi',
    title: 'Xunzi',
    lifespan: 'c. 310–c. 235 BCE',
    summary:
      'A Confucian philosopher who emphasized learning, ritual, and deliberate practices in the formation of ethical conduct.',
    setting:
      'Xunzi lived during the Warring States period and is associated with a text assembled from essays and chapters. Later traditions sometimes cast him as a foil to Mencius, though both address how people become capable of ethical life.',
    questions:
      'His account of human nature stresses how untrained desires can lead to conflict and why education and ritual are needed. Scholars debate the scope of his claim and how his language should be translated.',
    sources: [sep('Xunzi', 'xunzi')],
  }),
  makePhilosopher({
    slug: 'nagarjuna',
    title: 'Nāgārjuna',
    lifespan: 'c. 150–250 CE; dates approximate',
    summary:
      'An Indian Buddhist philosopher whose arguments about emptiness and dependent arising shaped Madhyamaka traditions.',
    setting:
      'Little can be established securely about Nāgārjuna’s life, and later biographies mix history with religious tradition. His philosophical works respond to debates about causation, identity, and the status of concepts.',
    questions:
      'The Fundamental Wisdom of the Middle Way tests whether things can exist independently of causes and conditions. Emptiness does not simply mean that nothing exists; it questions the idea that things possess fixed, self-sufficient nature.',
    sources: [sep('Nāgārjuna', 'nagarjuna')],
  }),
  makePhilosopher({
    slug: 'dogen',
    title: 'Dōgen',
    lifespan: '1200–1253 CE',
    summary:
      'A Japanese Buddhist philosopher whose writings connect practice, time, language, and awakening.',
    setting:
      'Dōgen founded the Japanese Sōtō Zen lineage after study in China. His writings, especially the Shōbōgenzō, developed through sermons and essays addressed to monastic communities.',
    questions:
      'His account of practice does not treat meditation merely as a tool for reaching a separate future goal. Ideas such as “being-time” join the question of what exists to how it unfolds and is lived.',
    sources: [sep('Japanese Zen Buddhist Philosophy', 'japanese-zen')],
  }),
  makePhilosopher({
    slug: 'shankara',
    title: 'Śaṅkara',
    lifespan: '8th century CE; precise dates disputed',
    summary:
      'An influential Indian philosopher and commentator who systematized Advaita Vedānta’s nondual reading of reality.',
    setting:
      'Śaṅkara wrote commentaries on the Upanishads, Bhagavad Gita, and Brahma Sutras. Later lineages preserve accounts of his life, while historians note that many details come from hagiographies written centuries afterward.',
    questions:
      'His arguments connect nonduality with the relation between self, consciousness, and brahman. The role of the empirical world in his account remains disputed both within Advaita traditions and among philosophical interpreters.',
    sources: [sep('Śaṅkara', 'shankara')],
  }),
  makePhilosopher({
    slug: 'rene-descartes',
    title: 'René Descartes',
    lifespan: '1596–1650',
    summary:
      'A French philosopher and mathematician whose works ask how knowledge can be rebuilt on secure grounds.',
    setting:
      'Descartes wrote in French and Latin and worked across mathematics, physics, and philosophy. His Discourse on Method presents an account of inquiry alongside autobiographical reflections, while the Meditations develops a more concentrated argument.',
    questions:
      'Methodic doubt tests beliefs in order to discover what cannot be doubted, not to conclude that knowledge is impossible. His account of thinking substance and extended matter also shaped later debates about mind and body.',
    sources: [sep('René Descartes', 'descartes')],
  }),
  makePhilosopher({
    slug: 'baruch-spinoza',
    title: 'Baruch Spinoza',
    lifespan: '1632–1677',
    summary:
      'A Dutch philosopher whose geometrically organized Ethics connects nature, mind, freedom, and human affects.',
    setting:
      'Spinoza was born in Amsterdam to a Portuguese-Jewish family and lived by polishing lenses while writing. His major works address biblical interpretation and politics as well as metaphysics and ethics.',
    questions:
      'The Ethics argues for one infinite substance, understood as God or Nature, and examines how people can become more active and less governed by passive emotions. Readers debate what freedom means in a system where everything follows from nature.',
    sources: [sep('Baruch Spinoza', 'spinoza')],
  }),
  makePhilosopher({
    slug: 'david-hume',
    title: 'David Hume',
    lifespan: '1711–1776',
    summary:
      'A Scottish philosopher and historian who examined how experience, habit, and sentiment shape human thought.',
    setting:
      'Hume wrote essays, histories, and philosophical works during the Scottish Enlightenment. He revised some of his earlier arguments in later publications, including the Enquiry Concerning Human Understanding.',
    questions:
      'His discussion of causation asks whether experience reveals necessary connections or whether custom leads us to expect one event after another. In ethics, he explores how feeling and sympathy contribute to moral judgment.',
    sources: [sep('David Hume', 'hume')],
  }),
  makePhilosopher({
    slug: 'immanuel-kant',
    title: 'Immanuel Kant',
    lifespan: '1724–1804',
    summary:
      'A German philosopher whose critical works investigate the limits of knowledge, moral obligation, and judgment.',
    setting:
      'Kant spent much of his life in Königsberg, then part of Prussia. His major works emerged in the late eighteenth century and responded to debates about rationalism, empiricism, science, and moral philosophy.',
    questions:
      'The Critique of Pure Reason asks what the mind contributes to experience, while his moral philosophy asks what principles could bind rational agents as such. Scholars continue to debate how the critical and practical parts of his system fit together.',
    sources: [sep('Immanuel Kant', 'kant')],
  }),
  makePhilosopher({
    slug: 'mary-wollstonecraft',
    title: 'Mary Wollstonecraft',
    lifespan: '1759–1797',
    summary:
      'An English moral and political philosopher who argued that education and social institutions shape women’s opportunities and character.',
    setting:
      'Wollstonecraft wrote during debates about the French Revolution, education, and citizenship. Her work spans reviews, travel writing, political argument, and fiction, rather than a single systematic treatise.',
    questions:
      'A Vindication of the Rights of Woman challenges accounts that treat women’s limited education as evidence of lesser capacity. Her arguments link equality to reason, virtue, and the conditions that allow people to develop.',
    sources: [sep('Mary Wollstonecraft', 'wollstonecraft')],
  }),
  makePhilosopher({
    slug: 'john-stuart-mill',
    title: 'John Stuart Mill',
    lifespan: '1806–1873',
    summary:
      'A British philosopher and political economist whose writings develop utilitarian ethics and arguments for individual liberty.',
    setting:
      'Mill grew up in an intensive educational program shaped by his father and Jeremy Bentham. His later work also reflects sustained intellectual exchange with Harriet Taylor Mill, whose influence he acknowledged in his writing.',
    questions:
      'Mill defends judging actions partly by their consequences for happiness while giving special attention to the quality of pleasures. In political writing, he asks when social or state power may rightly constrain an individual.',
    sources: [sep('John Stuart Mill', 'mill')],
  }),
  makePhilosopher({
    slug: 'soren-kierkegaard',
    title: 'Søren Kierkegaard',
    lifespan: '1813–1855',
    summary:
      'A Danish writer whose pseudonymous works explore choice, anxiety, religious commitment, and how a person lives a life.',
    setting:
      'Kierkegaard published works under his own name and through pseudonymous voices. The different authors often disagree, making the books’ literary form part of their philosophical method.',
    questions:
      'His writings resist treating existential questions as abstract problems detached from the person who must act. Ideas such as faith and commitment appear through distinct perspectives, not as simple slogans he endorses without qualification.',
    sources: [sep('Søren Kierkegaard', 'kierkegaard')],
  }),
  makePhilosopher({
    slug: 'w-e-b-du-bois',
    title: 'W. E. B. Du Bois',
    lifespan: '1868–1963',
    summary:
      'An African American sociologist, historian, and political thinker whose work examined race, citizenship, and lived experience.',
    setting:
      'Du Bois combined scholarship, public writing, and political organizing across a long career. The Souls of Black Folk brings social analysis together with history, autobiography, and literary form.',
    questions:
      'His account of double consciousness describes the strain of seeing oneself through a society structured by anti-Black judgment. Du Bois treats this as a historically produced condition, not an innate feature of Black life.',
    sources: [sep('W. E. B. Du Bois', 'dubois')],
  }),
  makePhilosopher({
    slug: 'simone-de-beauvoir',
    title: 'Simone de Beauvoir',
    lifespan: '1908–1986',
    summary:
      'A French philosopher and writer whose work examines freedom, social situation, ethics, and the making of gender.',
    setting:
      'De Beauvoir wrote philosophical essays, novels, memoirs, and social criticism. Her work developed in dialogue with existentialism and addressed political conditions that philosophy often left in the background.',
    questions:
      'The Second Sex analyzes how social practices shape women’s lives and the category of woman. The Ethics of Ambiguity considers freedom as situated among other people, where projects can enable or restrict others’ freedom.',
    sources: [sep('Simone de Beauvoir', 'beauvoir')],
  }),
  makePhilosopher({
    slug: 'thomas-hobbes',
    title: 'Thomas Hobbes',
    lifespan: '1588–1679',
    summary:
      'An English philosopher whose political thought examines security, authority, and the conditions of civil peace.',
    setting:
      'Hobbes wrote during periods of political upheaval in seventeenth-century England. Leviathan develops an account of political authority from a theory of human motivation and the dangers of life without a common power.',
    questions:
      'His social contract argument asks why people might authorize a sovereign and what protections political order provides. Readers continue to debate the scope of sovereignty and the relation between Hobbes’s account of obligation and individual self-preservation.',
    sources: [sep('Thomas Hobbes', 'hobbes')],
  }),
  makePhilosopher({
    slug: 'john-locke',
    title: 'John Locke',
    lifespan: '1632–1704',
    summary:
      'An English philosopher whose writing shaped debates about knowledge, religious toleration, property, and political authority.',
    setting:
      'Locke’s work spans epistemology, education, religion, and political theory. His Two Treatises of Government argues against absolute monarchy and offers an account of legitimate government grounded in consent.',
    questions:
      'Locke asks what experience can justify us in claiming to know and what limits should govern political power. His arguments about property and liberty have been influential and contested, including for their relation to colonial history and exclusion.',
    sources: [sep('John Locke', 'locke')],
  }),
  makePhilosopher({
    slug: 'jean-jacques-rousseau',
    title: 'Jean-Jacques Rousseau',
    lifespan: '1712–1778',
    summary:
      'A Genevan writer and philosopher whose work examines freedom, inequality, education, and political community.',
    setting:
      'Rousseau wrote across political theory, autobiography, education, and music. The Social Contract asks how a political association might preserve freedom while establishing laws that apply to its members.',
    questions:
      'His account of the general will is not simply a tally of private preferences. Interpreters disagree about how it can express shared self-government and how Rousseau’s theory relates to the exclusions and inequalities of his own time.',
    sources: [sep('Jean-Jacques Rousseau', 'rousseau')],
  }),
  makePhilosopher({
    slug: 'karl-marx',
    title: 'Karl Marx',
    lifespan: '1818–1883',
    summary:
      'A German philosopher, historian, and political economist whose work analyzes capitalism, class, and social change.',
    setting:
      'Marx developed his arguments through journalism, political activity, historical research, and collaboration with Friedrich Engels. His writings range from short political interventions to the economic analysis of Capital.',
    questions:
      'Marx examines how production and ownership shape social relations and how capitalist economies generate both wealth and conflict. Later Marxist traditions interpret his work in different ways, and his claims remain the subject of substantial debate.',
    sources: [sep('Karl Marx', 'marx')],
  }),
  makePhilosopher({
    slug: 'henry-david-thoreau',
    title: 'Henry David Thoreau',
    lifespan: '1817–1862',
    summary:
      'An American essayist and naturalist whose writing considers conscience, civic responsibility, and life in relation to nature.',
    setting:
      'Thoreau wrote essays, journals, and books grounded in close observation and deliberate experiments in living. His essay on civil disobedience grew from his resistance to a poll tax and appeared in print in the nineteenth century.',
    questions:
      'The essay asks when a person should refuse cooperation with an unjust policy and what responsibility follows from that refusal. Later movements have drawn on Thoreau, though their political contexts and arguments differ from his own.',
    sources: [sep('Civil Disobedience', 'civil-disobedience')],
  }),
] as const;
