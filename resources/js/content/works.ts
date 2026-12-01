import { makeWork } from './factories';
import { encyclopediaSource as sep } from './references';

export const workEntries = [
  makeWork({
    slug: 'apology',
    title: 'Apology',
    author: 'Plato',
    attribution: 'Plato’s literary account of Socrates’ defense',
    originalTitle: 'Ἀπολογία Σωκράτους',
    compositionDate: 'Composed in the 4th century BCE; set at the 399 BCE trial',
    translator: 'Benjamin Jowett',
    summary:
      'A dialogue presenting Socrates’ defense in Athens and his account of philosophy as a life of examination.',
    context:
      'Plato’s Apology is a crafted literary presentation of Socrates’ defense, not a transcript known to preserve his exact words. It depicts an argument about civic duty, virtue, and the practice of questioning.',
    editionNote:
      'Project Gutenberg’s ebook 1656 identifies Benjamin Jowett as translator. Its text includes an introduction that discusses the limits of treating Plato’s dialogue as a historical record.',
    readingHref: 'https://www.gutenberg.org/ebooks/1656',
    gutenbergId: 1656,
    sources: [sep('Socrates', 'socrates')],
  }),
  makeWork({
    slug: 'republic',
    title: 'The Republic',
    author: 'Plato',
    originalTitle: 'Πολιτεία (Politeia)',
    compositionDate: '4th century BCE; commonly dated around 380 BCE',
    translator: 'Benjamin Jowett',
    summary:
      'A dialogue that explores justice in a city and a person through education, political order, and the nature of knowledge.',
    context:
      'The Republic moves between a proposed city, accounts of the soul, and images such as the cave and the sun. These arguments are staged through a dialogue and should be read with attention to their speakers and setting.',
    editionNote:
      'The reading action opens Project Gutenberg ebook 1497, which carries Benjamin Jowett’s English translation. The expanded guide also cites Jowett’s Internet Classics Archive text at MIT; these are separate hosts for the same translation. Jowett’s nineteenth-century wording differs from modern editions.',
    readingHref: 'https://www.gutenberg.org/ebooks/1497',
    gutenbergId: 1497,
    sources: [sep('Plato', 'plato')],
  }),
  makeWork({
    slug: 'symposium',
    title: 'Symposium',
    author: 'Plato',
    originalTitle: 'Συμπόσιον (Symposion)',
    compositionDate: '4th century BCE; precise date uncertain',
    translator: 'Benjamin Jowett',
    summary:
      'A dialogue in which several speakers offer accounts of love before Socrates presents the teaching he attributes to Diotima.',
    context:
      'The speeches are framed as a recollection of a banquet, so the work’s claims about love arrive through a chain of reports and contrasting voices. Its philosophical argument and dramatic design work together.',
    editionNote:
      'The reading action opens Project Gutenberg ebook 1600, Benjamin Jowett’s translation. The expanded guide also cites Jowett’s Internet Classics Archive text at MIT. These are separate hosts for the same older English translation, not separate translations.',
    readingHref: 'https://www.gutenberg.org/ebooks/1600',
    gutenbergId: 1600,
    sources: [sep('Plato', 'plato')],
  }),
  makeWork({
    slug: 'nicomachean-ethics',
    title: 'Nicomachean Ethics',
    author: 'Aristotle',
    originalTitle: 'Ἠθικὰ Νικομάχεια (Ethika Nikomacheia)',
    compositionDate: '4th century BCE; the surviving text reflects an editorial history',
    translator: 'D. P. Chase',
    summary:
      'A set of ethical inquiries about flourishing, virtue, choice, friendship, and the activities that make a life go well.',
    context:
      'Aristotle asks what human beings ultimately seek and examines character traits through their roles in action. The work is associated with teaching and compilation, so its structure does not read like a single modern essay.',
    editionNote:
      'The linked Project Gutenberg ebook 8438 is attributed to D. P. Chase. The expanded guide separately cites W. D. Ross’s translation at MIT’s Internet Classics Archive; the two translations should not be conflated when comparing wording or Bekker references.',
    readingHref: 'https://www.gutenberg.org/ebooks/8438',
    gutenbergId: 8438,
    sources: [sep('Aristotle', 'aristotle')],
  }),
  makeWork({
    slug: 'poetics',
    title: 'The Poetics',
    author: 'Aristotle',
    originalTitle: 'Περὶ ποιητικῆς (Peri poiētikēs)',
    compositionDate: '4th century BCE; surviving text may be incomplete',
    translator: 'S. H. Butcher',
    summary:
      'A study of poetic art, especially tragedy, its structure, and the way it represents action.',
    context:
      'The Poetics considers plot, character, imitation, and the effects of tragic drama. Its surviving discussion is concise, and scholars debate what has been lost and how key terms should be understood.',
    editionNote:
      'The reading action opens Project Gutenberg ebook 1974, attributed to S. H. Butcher. The expanded guide also cites Butcher’s Internet Classics Archive text at MIT. His Victorian terminology has shaped later English discussion of the text.',
    readingHref: 'https://www.gutenberg.org/ebooks/1974',
    gutenbergId: 1974,
    sources: [sep('Aristotle', 'aristotle')],
  }),
  makeWork({
    slug: 'enchiridion',
    title: 'The Enchiridion',
    author: 'Epictetus',
    attribution: 'Arranged by Arrian from teachings associated with Epictetus',
    originalTitle: 'Ἐγχειρίδιον (Encheiridion)',
    compositionDate: 'Early 2nd century CE',
    translator: 'Thomas Wentworth Higginson',
    summary:
      'A short manual of Stoic advice on judgment, choice, and responding to circumstances.',
    context:
      'The Enchiridion is associated with Arrian’s arrangement of Epictetus’ teaching. Its compact passages condense practical themes that are developed at greater length in the Discourses.',
    editionNote:
      'Project Gutenberg ebook 45109 identifies Thomas Wentworth Higginson as translator and includes an introduction by Albert Salomon. Read its control-related language in its historical and ethical context.',
    readingHref: 'https://www.gutenberg.org/ebooks/45109',
    gutenbergId: 45109,
    sources: [sep('Stoicism', 'stoicism')],
  }),
  makeWork({
    slug: 'meditations',
    title: 'Meditations',
    author: 'Marcus Aurelius',
    originalTitle: 'Τὰ εἰς ἑαυτόν (Ta eis heauton)',
    compositionDate: '2nd century CE; individual dates of composition are uncertain',
    translator: 'Meric Casaubon',
    summary:
      'A collection of Greek reflections on ethical discipline, mortality, public duty, and the changing world.',
    context:
      'The Meditations were not presented as a public treatise, and the title by which they are now known is later. They record recurring philosophical exercises rather than a finished argument organized for new readers.',
    editionNote:
      'Project Gutenberg ebook 2680 is the Meric Casaubon translation, with editorial contributions by W. H. D. Rouse. Its archaic language reflects an early modern English edition.',
    readingHref: 'https://www.gutenberg.org/ebooks/2680',
    gutenbergId: 2680,
    sources: [sep('Stoicism', 'stoicism')],
  }),
  makeWork({
    slug: 'confessions-augustine',
    title: 'Confessions',
    author: 'Augustine of Hippo',
    originalTitle: 'Confessiones',
    compositionDate: 'c. 397–400 CE',
    translator: 'E. B. Pusey',
    summary:
      'A work of prayer and philosophical reflection on memory, desire, time, and the search for truth.',
    context:
      'Augustine recounts episodes of his life while addressing God, so the work is not simply a modern autobiography. Personal memory becomes a way to examine will, learning, and dependence.',
    editionNote:
      'Project Gutenberg ebook 3296 identifies E. B. Pusey as translator. Its English wording comes from a nineteenth-century translation of a late antique Latin work.',
    readingHref: 'https://www.gutenberg.org/ebooks/3296',
    gutenbergId: 3296,
    sources: [sep('Augustine', 'augustine')],
  }),
  makeWork({
    slug: 'city-of-god-volume-one',
    title: 'The City of God, Volume I',
    author: 'Augustine of Hippo',
    originalTitle: 'De civitate Dei',
    compositionDate: '413–426 CE',
    translator: 'Marcus Dods, with George Wilson and J. J. Smith (composite translation)',
    summary:
      'The first volume of Augustine’s wide-ranging work on history, political community, worship, and human ends.',
    context:
      'Augustine wrote the City of God over many years in response to disputes about Rome and Christianity. The work contrasts communities defined by different loves, rather than offering a simple blueprint for a political state.',
    editionNote:
      'Project Gutenberg ebook 45304 is Volume I, Books I–XIII, of the composite Dods-edited translation: George Wilson translated Book IV, J. J. Smith translated Books V–VIII, and Marcus Dods translated the remaining books in this volume. It is not the complete twenty-two-book work.',
    readingHref: 'https://www.gutenberg.org/ebooks/45304',
    gutenbergId: 45304,
    sources: [sep('Augustine', 'augustine')],
  }),
  makeWork({
    slug: 'daodejing',
    title: 'The Daodejing (Tao Teh King)',
    author: 'Laozi',
    attribution: 'Traditionally attributed to Laozi; text formed over time',
    originalTitle: '道德經 (Daodejing)',
    compositionDate: 'Layered text; early forms circulated by the 4th century BCE',
    translator: 'James Legge',
    summary:
      'A concise Chinese classic on the Way, virtuous power, language, action, and political order.',
    context:
      'The Daodejing contains short chapters of poetry and argument that circulated in different versions. The traditional author Laozi cannot be securely identified with one historical life or a single moment of composition.',
    editionNote:
      'Project Gutenberg ebook 216 is James Legge’s late nineteenth-century translation under the title Tao Teh King. Its transliteration and interpretive choices differ from more recent translations.',
    readingHref: 'https://www.gutenberg.org/ebooks/216',
    gutenbergId: 216,
    sources: [sep('Laozi', 'laozi')],
  }),
  makeWork({
    slug: 'sayings-of-mencius',
    title: 'The Sayings of Mencius',
    author: 'Mencius (Mengzi)',
    originalTitle: '孟子 (Mengzi)',
    compositionDate: 'Warring States period; compiled over time',
    translator: 'James Legge',
    summary:
      'A collection of conversations and arguments associated with Mencius on human nature, government, and ethical cultivation.',
    context:
      'The text presents exchanges with rulers and other thinkers as well as arguments about moral capacities. Its conversational form gives philosophical positions a political setting.',
    editionNote:
      'The linked Project Gutenberg Chinese Literature volume includes Legge’s English translation of the Sayings of Mencius alongside other works. It is an anthology, not a stand-alone edition of the Mengzi.',
    readingHref: 'https://www.gutenberg.org/ebooks/10056',
    gutenbergId: 10056,
    sources: [sep('Mencius', 'mencius')],
  }),
  makeWork({
    slug: 'dhammapada',
    title: 'The Dhammapada',
    author: 'Early Buddhist tradition',
    attribution: 'A collection of verses traditionally associated with the Buddha',
    originalTitle: 'Dhammapada',
    compositionDate: 'Ancient Buddhist collection; date and formation debated',
    translator: 'F. Max Müller',
    summary:
      'A collection of verses on conduct, attention, suffering, and the path to liberation in Buddhist traditions.',
    context:
      'The Dhammapada belongs to the Pali Buddhist canon and arranges short verses by theme. The verses were preserved within a religious community and are not a philosophical treatise by a single modern author.',
    editionNote:
      'Project Gutenberg ebook 2017 identifies Max Müller’s English translation and its source in Sacred Books of the East, volume X. The edition omits the original introduction, notes, and index.',
    readingHref: 'https://www.gutenberg.org/ebooks/2017',
    gutenbergId: 2017,
    sources: [sep('Nāgārjuna', 'nagarjuna')],
  }),
  makeWork({
    slug: 'bhagavad-gita-song-celestial',
    title: 'The Song Celestial (Bhagavad Gita)',
    author: 'Traditionally attributed to Vyasa',
    attribution: 'A dialogue within the Mahabharata; traditional attribution to Vyasa',
    originalTitle: 'भगवद्गीता (Bhagavad Gītā)',
    compositionDate: 'Ancient text; composition date remains disputed',
    translator: 'Sir Edwin Arnold (poetic rendering)',
    summary:
      'A dialogue on action, duty, knowledge, and devotion within the Mahabharata.',
    context:
      'The Bhagavad Gita presents a conversation between Arjuna and Krishna on the battlefield. Its accounts of action, discipline, and liberation have been interpreted differently across Hindu philosophical traditions.',
    editionNote:
      'Project Gutenberg ebook 2388 is Edwin Arnold’s poetic English rendering, not a modern literal translation. It identifies the work as translated from Sanskrit and should be read as one interpretive version.',
    readingHref: 'https://www.gutenberg.org/ebooks/2388',
    gutenbergId: 2388,
    sources: [sep('Śaṅkara', 'shankara')],
  }),
  makeWork({
    slug: 'upanishads-sacred-books-east',
    title: 'The Upanishads (Sacred Books of the East)',
    author: 'Multiple ancient authors',
    attribution: 'A selection of Upanishadic texts',
    originalTitle: 'उपनिषद् (Upaniṣad)',
    compositionDate: 'Texts composed across many centuries; dates vary by text',
    translator: 'F. Max Müller',
    summary:
      'A selection of Sanskrit texts that inquire into self, reality, knowledge, and liberation.',
    context:
      'The Upanishads are a diverse body of texts, not one book by one author. They have been read in multiple Vedānta traditions, whose interpretations of their central teachings differ.',
    editionNote:
      'Project Gutenberg ebook 12894 reproduces the Upanishads in Sacred Books of the East, translated by Max Müller. The volume reflects a nineteenth-century scholarly edition and its terminology.',
    readingHref: 'https://www.gutenberg.org/ebooks/12894',
    gutenbergId: 12894,
    sources: [sep('Śaṅkara', 'shankara')],
  }),
  makeWork({
    slug: 'discourse-on-method',
    title: 'Discourse on Method',
    author: 'René Descartes',
    originalTitle: 'Discours de la méthode',
    compositionDate: '1637',
    translator: 'John Veitch',
    summary:
      'A philosophical and autobiographical account of a method for seeking knowledge across the sciences.',
    context:
      'Descartes wrote the Discourse in French and published it with essays on optics, meteorology, and geometry. Its reflective narrative places a proposed method within the history of one person’s education and inquiry.',
    editionNote:
      'Project Gutenberg ebook 59 identifies John Veitch as translator. The text is an older English rendering of Descartes’ French original.',
    readingHref: 'https://www.gutenberg.org/ebooks/59',
    gutenbergId: 59,
    sources: [sep('René Descartes', 'descartes')],
  }),
  makeWork({
    slug: 'ethics-spinoza',
    title: 'Ethics',
    author: 'Baruch Spinoza',
    originalTitle: 'Ethica, ordine geometrico demonstrata',
    compositionDate: 'Published posthumously in 1677',
    translator: 'R. H. M. Elwes',
    summary:
      'A geometrically organized work on God or Nature, the mind, emotions, freedom, and the good life.',
    context:
      'Spinoza organizes the Ethics through definitions, axioms, propositions, and proofs. Its form invites readers to follow a connected system rather than isolate memorable claims from their argument.',
    editionNote:
      'Project Gutenberg ebook 3800 contains Elwes’ English translation, published in the nineteenth century. The English terminology is one historical interpretation of Spinoza’s Latin.',
    readingHref: 'https://www.gutenberg.org/ebooks/3800',
    gutenbergId: 3800,
    sources: [sep('Baruch Spinoza', 'spinoza')],
  }),
  makeWork({
    slug: 'enquiry-human-understanding',
    title: 'An Enquiry Concerning Human Understanding',
    author: 'David Hume',
    originalTitle: 'An Enquiry Concerning Human Understanding',
    compositionDate: '1748; linked edition follows the 1777 posthumous text',
    translator: 'Original English; edited by L. A. Selby-Bigge',
    summary:
      'An investigation of ideas, causal inference, belief, testimony, and the limits of human understanding.',
    context:
      'Hume revisits questions developed in his earlier Treatise of Human Nature in a shorter work. He examines how experience and custom shape expectations that reasoning cannot simply prove.',
    editionNote:
      'Project Gutenberg ebook 9662 reproduces the posthumous text with Selby-Bigge’s 1902 editorial apparatus. Hume wrote in English; this edition is not a translation.',
    readingHref: 'https://www.gutenberg.org/ebooks/9662',
    gutenbergId: 9662,
    sources: [sep('David Hume', 'hume')],
  }),
  makeWork({
    slug: 'critique-of-pure-reason',
    title: 'Critique of Pure Reason',
    author: 'Immanuel Kant',
    originalTitle: 'Kritik der reinen Vernunft',
    compositionDate: 'First edition 1781; substantially revised edition 1787',
    translator: 'J. M. D. Meiklejohn',
    summary:
      'A critical inquiry into the powers and limits of reason and the conditions under which experience and knowledge are possible.',
    context:
      'Kant asks what the mind contributes to experience and how metaphysical claims can be assessed. The book distinguishes what can be known through possible experience from questions that exceed those limits.',
    editionNote:
      'Project Gutenberg ebook 4280 identifies Meiklejohn as translator. The linked nineteenth-century English edition reflects the structure and terminology of its period.',
    readingHref: 'https://www.gutenberg.org/ebooks/4280',
    gutenbergId: 4280,
    sources: [sep('Immanuel Kant', 'kant')],
  }),
  makeWork({
    slug: 'a-vindication-of-the-rights-of-woman',
    title: 'A Vindication of the Rights of Woman',
    author: 'Mary Wollstonecraft',
    originalTitle: 'A Vindication of the Rights of Woman',
    compositionDate: '1792',
    translator: 'Original English',
    summary:
      'A political and moral argument for women’s education, rational independence, and participation in civic life.',
    context:
      'Wollstonecraft responds to political debates about education and citizenship in the 1790s. She argues that social arrangements that deny women education help produce the dependence then cited as a reason to exclude them.',
    editionNote:
      'Project Gutenberg ebook 3420 links the English text. A modern reader should attend to its eighteenth-century terms and to the political arguments in the work’s full context.',
    readingHref: 'https://www.gutenberg.org/ebooks/3420',
    gutenbergId: 3420,
    sources: [sep('Mary Wollstonecraft', 'wollstonecraft')],
  }),
  makeWork({
    slug: 'utilitarianism-mill',
    title: 'Utilitarianism',
    author: 'John Stuart Mill',
    originalTitle: 'Utilitarianism',
    compositionDate: 'First published as essays 1861; book edition 1863',
    translator: 'Original English; 7th edition (1879)',
    summary:
      'Mill’s defense of utility as a moral standard and his account of happiness, quality of pleasure, and justice.',
    context:
      'Mill addresses objections to utilitarian ethics and argues that pleasures can differ in quality as well as quantity. The essay also examines how the principle of utility relates to justice and moral rules.',
    editionNote:
      'Project Gutenberg ebook 11224 reproduces the seventh edition of 1879. Mill wrote in English; the linked item is an edition of his text, not a translation.',
    readingHref: 'https://www.gutenberg.org/ebooks/11224',
    gutenbergId: 11224,
    sources: [sep('John Stuart Mill', 'mill')],
  }),
  makeWork({
    slug: 'on-liberty',
    title: 'On Liberty',
    author: 'John Stuart Mill',
    originalTitle: 'On Liberty',
    compositionDate: '1859',
    translator: 'Original English; Walter Scott edition',
    summary:
      'An essay on the limits of social and political authority over individual thought, speech, and conduct.',
    context:
      'Mill argues that social pressure can constrain people as powerfully as law. His harm principle is presented within a broader defense of individuality, open discussion, and experiments in living.',
    editionNote:
      'Project Gutenberg ebook 34901 identifies an edition from the Walter Scott Publishing Company and includes an introduction by W. L. Courtney. Mill wrote the work in English.',
    readingHref: 'https://www.gutenberg.org/ebooks/34901',
    gutenbergId: 34901,
    sources: [sep('John Stuart Mill', 'mill')],
  }),
  makeWork({
    slug: 'souls-of-black-folk',
    title: 'The Souls of Black Folk',
    author: 'W. E. B. Du Bois',
    originalTitle: 'The Souls of Black Folk',
    compositionDate: '1903',
    translator: 'Original English',
    summary:
      'A work of social thought, history, and literary reflection on Black life and the color line in the United States.',
    context:
      'Du Bois combines essays, autobiographical passages, history, and musical references. Its account of double consciousness examines how racism shapes both public life and inward experience.',
    editionNote:
      'Project Gutenberg ebook 408 links the English text. The work’s analysis is rooted in its historical setting and in Du Bois’s broader scholarly and political career.',
    readingHref: 'https://www.gutenberg.org/ebooks/408',
    gutenbergId: 408,
    sources: [sep('W. E. B. Du Bois', 'dubois')],
  }),
  makeWork({
    slug: 'leviathan',
    title: 'Leviathan',
    author: 'Thomas Hobbes',
    originalTitle: 'Leviathan, or The Matter, Forme and Power of a Common-Wealth',
    compositionDate: '1651',
    translator: 'Original English',
    summary:
      'A political and philosophical argument about human nature, authority, law, and the creation of a commonwealth.',
    context:
      'Hobbes asks how political order can answer insecurity and conflict. The work’s account of sovereignty emerged amid the political upheaval of seventeenth-century England.',
    editionNote:
      'Project Gutenberg ebook 3207 links the English text. The 1651 spelling and political vocabulary can be unfamiliar, and should be read with a reliable scholarly introduction.',
    readingHref: 'https://www.gutenberg.org/ebooks/3207',
    gutenbergId: 3207,
    sources: [sep('Thomas Hobbes', 'hobbes')],
  }),
  makeWork({
    slug: 'second-treatise-of-government',
    title: 'Second Treatise of Government',
    author: 'John Locke',
    originalTitle: 'The Second Treatise of Government',
    compositionDate: 'Published in 1689',
    translator: 'Original English',
    summary:
      'An argument about natural freedom, political consent, property, and the purposes and limits of government.',
    context:
      'Locke develops an account of political power against the idea that rulers inherit authority by paternal or divine right. His arguments about property and consent have had a contested political legacy.',
    editionNote:
      'Project Gutenberg ebook 7370 links an English text of the Second Treatise. Its historical wording and assumptions deserve attention, including the exclusions in Locke’s political context.',
    readingHref: 'https://www.gutenberg.org/ebooks/7370',
    gutenbergId: 7370,
    sources: [sep('John Locke', 'locke')],
  }),
  makeWork({
    slug: 'social-contract-rousseau',
    title: 'The Social Contract',
    author: 'Jean-Jacques Rousseau',
    originalTitle: 'Du contrat social',
    compositionDate: '1762',
    translator: 'G. D. H. Cole',
    summary:
      'A political work asking what could make civic authority legitimate and compatible with freedom.',
    context:
      'Rousseau examines how a political association might give laws authority while preserving the freedom of its members. The general will is a central and much-debated part of this argument.',
    editionNote:
      'Project Gutenberg ebook 46333 contains Cole’s translation in a volume titled The Social Contract & Discourses. The linked book includes material beyond the Social Contract itself.',
    readingHref: 'https://www.gutenberg.org/ebooks/46333',
    gutenbergId: 46333,
    sources: [sep('Jean-Jacques Rousseau', 'rousseau')],
  }),
  makeWork({
    slug: 'communist-manifesto',
    title: 'The Communist Manifesto',
    author: 'Karl Marx and Friedrich Engels',
    originalTitle: 'Manifest der Kommunistischen Partei',
    compositionDate: '1848; linked English text from the 1888 edition',
    translator: 'Samuel Moore; edition edited by Friedrich Engels',
    summary:
      'A political pamphlet that analyzes class conflict and presents the aims of the Communist League.',
    context:
      'Marx and Engels wrote the Manifesto for the Communist League amid European political upheaval. It is a polemical political text and should be read in its original historical moment as well as through its later influence.',
    editionNote:
      'Project Gutenberg ebook 61 reproduces the English edition of 1888 edited by Engels. The linked wording reflects a translation and editorial history, not the 1848 German text alone.',
    readingHref: 'https://www.gutenberg.org/ebooks/61',
    gutenbergId: 61,
    sources: [sep('Karl Marx', 'marx')],
  }),
  makeWork({
    slug: 'on-the-duty-of-civil-disobedience',
    title: 'On the Duty of Civil Disobedience',
    author: 'Henry David Thoreau',
    originalTitle: 'Resistance to Civil Government',
    compositionDate: 'Lecture in 1848; first published in 1849',
    translator: 'Original English',
    summary:
      'An essay on conscience, unjust laws, and the individual’s relation to state power.',
    context:
      'Thoreau’s essay grew from a lecture after his imprisonment for refusing to pay a poll tax. Its later reception shaped movements of civil resistance, though those later uses do not exhaust the original argument.',
    editionNote:
      'Project Gutenberg ebook 71 presents the essay under the title On the Duty of Civil Disobedience. The historical title and publication context differ across editions.',
    readingHref: 'https://www.gutenberg.org/ebooks/71',
    gutenbergId: 71,
    sources: [sep('Civil Disobedience', 'civil-disobedience')],
  }),
  makeWork({
    slug: 'beyond-good-and-evil',
    title: 'Beyond Good and Evil',
    author: 'Friedrich Nietzsche',
    originalTitle: 'Jenseits von Gut und Böse',
    compositionDate: '1886',
    translator: 'Helen Zimmern',
    summary:
      'A work of critique and aphorism that questions inherited assumptions about morality, truth, and the philosopher’s motives.',
    context:
      'Nietzsche challenges philosophers to examine the drives and values behind their theories. The book’s compact and polemical style means that claims need to be read alongside the arguments and voice surrounding them.',
    editionNote:
      'Project Gutenberg ebook 4363 identifies Helen Zimmern’s translation and notes that it reprints a version from the 1909–1913 Complete Works. The English text has editorial spelling adaptations.',
    readingHref: 'https://www.gutenberg.org/ebooks/4363',
    gutenbergId: 4363,
    sources: [sep('Friedrich Nietzsche', 'nietzsche')],
  }),
] as const;
