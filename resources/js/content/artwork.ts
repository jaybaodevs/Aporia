import type { IdeaEntry, PhilosopherEntry } from './library';
import { philosopherCdnSources } from './portrait-cdn-sources';

export type PortraitArtwork = {
  kind: 'portrait';
  src: string;
  alt: string;
  creator: string;
  sourceTitle: string;
  license: string;
  licenseHref: string;
};
export type ConceptArtwork = {
  kind: 'concept';
  src: string;
  alt: string;
  credit: 'Original conceptual artwork by Aporia.';
};
export type CoverArtwork = {
  kind: 'cover';
  src: string;
  alt: string;
  credit: string;
};
export type EntryArtwork = PortraitArtwork | ConceptArtwork | CoverArtwork;

export function workArtwork(slug: string, title: string, author: string): CoverArtwork {
  return {
    kind: 'cover',
    src: '/images/works/' + slug + '.svg',
    alt: 'Original cover artwork for ' + title + ' by ' + author + '.',
    credit: 'Original cover artwork by Aporia.',
  };
}

const licenseUrls: Record<string, string> = {
  'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/',
  'CC BY-SA 3.0': 'https://creativecommons.org/licenses/by-sa/3.0/',
  'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
  CC0: 'https://creativecommons.org/publicdomain/zero/1.0/',
  'Public domain': 'https://commons.wikimedia.org/wiki/Commons:Public_domain',
};
const portraitRows: Array<[string, string, string, string, string]> = [
  ['socrates','Marble bust of Socrates, a later sculptural portrait in the Vatican Museums.','Joseolgon','Bust of Socrates.jpg','CC BY 4.0'],
  ['plato','A Roman-era herm bust traditionally identified as Plato, in the Capitoline Museums.','Ricardo André Frantz / Tetraktys','Herma of Plato - 0049MC.jpg','CC BY-SA 3.0'],
  ['aristotle','Marble bust of Aristotle from the Wellcome collection.','Artist not identified on the Commons file page','\'Portrait\' of Aristotle, bust of a marble sculpture Wellcome L0013816.jpg','CC BY 4.0'],
  ['epicurus','Roman marble portrait head identified as the ancient Greek philosopher Epicurus.','The Metropolitan Museum of Art','Marble head of Epikouros MET DP122999.jpg','CC0'],
  ['epictetus','An antique engraved portrait of Epictetus.','Henri Bonnart','Epictete, PA00890.jpg','Public domain'],
  ['marcus-aurelius','Portrait of Marcus Aurelius, photographed at the National Gallery in Oslo.','Richard Mortel','Marcus Aurelius, ca. 160-80, National Gallery, Oslo (36298034372) (cropped).jpg','Public domain'],
  ['augustine-of-hippo','Painted portrait of Augustine by Antonio Rodríguez.','Antonio Rodríguez','Antonio Rodríguez - Saint Augustine - Google Art Project.jpg','Public domain'],
  ['avicenna','Persian miniature depicting the philosopher and physician Avicenna.','Artist not identified on the Commons file page','Avicenna-miniatur.png','CC0'],
  ['al-ghazali','Kahlil Gibran’s imaginative depiction of al-Ghazali; it is not a verified likeness.','Kahlil Gibran','Al-Ghazali by Khalil Gibran.png','Public domain'],
  ['averroes','Engraved depiction of Averroes by D. Cunego, after a work attributed to A. R. Mengs.','Artist not identified on the Commons file page','Averroes. Line engraving by D. Cunego, 1785, after A. R. Men Wellcome V0000252.jpg','CC BY 4.0'],
  ['maimonides','Later engraved portrait of Moses Maimonides.','Blaisio Ugolino','Maimonides-2.jpg','Public domain'],
  ['ibn-khaldun','Modern bust of Ibn Khaldun at the Kasbah of Béjaïa, Algeria.','Reda Kerbush','Bust of Ibn Khaldun (Casbah of Bejaia, Algeria).jpg','CC BY-SA 4.0'],
  ['laozi','Traditional painted portrait of Laozi.','Artist not identified on the Commons file page','Lao Tzu.png','Public domain'],
  ['zhuangzi','Traditional portrait of the Chinese philosopher Zhuangzi.','Artist not identified on the Commons file page','Zhuangzi.png','Public domain'],
  ['mencius','Later ink-and-color portrait of the Chinese philosopher Mencius.','Hardouin','Mencius2.jpg','Public domain'],
  ['xunzi','Traditional portrait of the Chinese philosopher Xunzi.','Artist not identified on the Commons file page','Portrait of Xun Zi.jpg','Public domain'],
  ['nagarjuna','Traditional Tibetan Buddhist depiction associated with Nagarjuna; the iconography may refer to more than one historical figure.','Tsapa Namgyal','Tsapa Namgyal - The Teacher and Philosopher Nagarjuna - Walters 543008.jpg','Public domain'],
  ['dogen','Traditional portrait of the Japanese Zen teacher Dōgen Zenji.','Artist not identified on the Commons file page','Soto-Zen-Master-Dogen-Zenji-Portrait.png','Public domain'],
  ['shankara','Photograph of a statue of the Indian philosopher Adi Shankara at Sarvajna Peedam.','Abhith','Adi Shankara Kodachadri Kollur.JPG','Public domain'],
  ['rene-descartes','Painted portrait of René Descartes by Frans Hals.','Frans Hals','Frans Hals, Portrait of René Descartes.jpg','Public domain'],
  ['baruch-spinoza','Later printed portrait of the philosopher Baruch Spinoza.','Artist not identified on the Commons file page','25 Baruch de spinoza, Wijsgeer, 1632-1677.jpg','Public domain'],
  ['david-hume','Painted portrait of David Hume by Allan Ramsay.','Allan Ramsay','Allan Ramsay - David Hume, 1711 - 1776. Historian and philosopher - Google Art Project.jpg','Public domain'],
  ['immanuel-kant','Engraved portrait of Immanuel Kant by Johann Leonhard Raab.','Johann Leonhard Raab','Immanuel Kant, PA05999.jpg','Public domain'],
  ['mary-wollstonecraft','Engraved portrait of Mary Wollstonecraft by James Heath after John Opie.','James Heath, after John Opie','Heath and Opie - Mary Wollstonecraft, 1797.png','Public domain'],
  ['john-stuart-mill','Portrait of John Stuart Mill attributed to George Frederic Watts.','George Frederic Watts (attributed)','George Frederic Watts (1817-1904) (attributed to) - John Stuart Mill (1806–1873) (^) - HC207 - Wardlaw Museum.jpg','Public domain'],
  ['soren-kierkegaard','Engraved scene depicting Søren Kierkegaard as a café guest.','Christian Olavius Zeuthen','Christian Olavius Zeuthen - Søren Kierkegaard som café-gæst - 1843.png','Public domain'],
  ['w-e-b-du-bois','Photograph of W. E. B. Du Bois in Boston in 1907.','Photographer not identified on the Commons file page','Du Bois, W. E. B., Boston 1907 summer..jpg','Public domain'],
  ['simone-de-beauvoir','Ink-and-watercolor portrait of Simone de Beauvoir by Nemomain.','Nemomain','Simone de Beauvoir .jpg','CC BY-SA 3.0'],
  ['thomas-hobbes','Later painted portrait of Thomas Hobbes from the Welsh Portrait Collection.','Artist not identified on the Commons file page','Portrait of Thomas Hobbes Malmesburiensis (4670898).jpg','Public domain'],
  ['john-locke','Painted portrait of John Locke by Godfrey Kneller.','Godfrey Kneller','\'John Locke\' by Godfrey Kneller, 1697, Hermitage.JPG','Public domain'],
  ['jean-jacques-rousseau','Painted portrait of Jean-Jacques Rousseau by François Guérin.','François Guérin','\'Portrait of Jean-Jacques Rousseau\' by François Guérin.jpg','Public domain'],
  ['karl-marx','Photograph of Karl Marx made in London in May 1861 by Richard Beard.','Richard Beard','Karl Marx, May 1861.jpg','Public domain'],
  ['henry-david-thoreau','Printed portrait illustration of Henry David Thoreau.','Artist not identified on the Commons file page','Appletons\' Thoreau Henry David.jpg','Public domain'],
  ['friedrich-nietzsche','Painted portrait of Friedrich Nietzsche by Edvard Munch.','Edvard Munch','Edvard Munch - Friedrich Nietzsche - MM.M.00254 - Munch Museum.jpg','Public domain'],
  ['confucius','Traditional painted portrait of Confucius by Kano Michinobu.','Kano Michinobu','Portrait of Confucius by Michinobu Kano.jpg','Public domain'],
];
const portraits = Object.fromEntries(portraitRows.map(([slug, alt, creator, sourceTitle, license]) => [
  slug,
  { kind: 'portrait' as const, src: philosopherCdnSources[slug], alt, creator, sourceTitle, license, licenseHref: licenseUrls[license] },
])) as Record<string, PortraitArtwork>;

const ideaRows: Array<[string, string]> = [
  ['eudaimonia','A winding path rises toward a small sun, a visual metaphor for flourishing across a life.'],
  ['virtue-ethics','Three steady columns support an open arch, suggesting character formed through practice.'],
  ['stoicism','A still central circle remains composed within surrounding waves.'],
  ['epicureanism','A small garden of leaves and fruit sits within a quiet protective circle.'],
  ['socratic-questioning','Two speech forms meet around a question mark, suggesting inquiry through dialogue.'],
  ['platonic-forms','A bright circle casts a geometric shadow across a cave-like arch.'],
  ['philosophical-skepticism','A lens turns toward a reflection that cannot be fully resolved.'],
  ['empiricism','An observing eye frames a set of small, distinct sensory forms.'],
  ['rationalism','A measured compass and clean geometric proof emerge from a central point.'],
  ['mind-body-problem','Two distinct forms are joined by a fine line that passes between them.'],
  ['free-will','A single path opens into several possible routes at a branching point.'],
  ['social-contract','A ring of separate forms joins into a shared civic circle.'],
  ['utilitarianism','Several lives meet at a balance whose arms weigh outcomes.'],
  ['categorical-imperative','Concentric universal rings surround one deliberate action.'],
  ['existentialism','An open doorway faces an unmarked horizon and a field of choices.'],
  ['absurdism','A small figure carries a circular stone up a hill beneath a quiet sky.'],
  ['bad-faith','A mask and its reflection divide the image into chosen and denied selves.'],
  ['feminist-philosophy','Many voices gather around an open book and an equal horizon.'],
  ['double-consciousness','Two overlapping profiles look across a divided but shared horizon.'],
  ['dao','A curved river winds around open space between mountain forms.'],
  ['wu-wei','Water flows around a bending reed without breaking it.'],
  ['li-ritual-propriety','Repeated vessels form a measured arrangement around an open center.'],
  ['junzi','A young tree grows straight beside an upright, cultivated figure.'],
  ['mencius-moral-sprouts','Four small shoots rise from dark soil toward a shared light.'],
  ['xunzi-human-nature','A rough beam is carefully shaped into a balanced instrument.'],
  ['emptiness','An open vessel is defined by the space it leaves available.'],
  ['dependent-origination','Linked circles form a network in which every point depends on others.'],
  ['anatta-no-self','A human outline dissolves into ripples and open space.'],
  ['nihilism','An unanchored compass rests around an empty center.'],
  ['ren','Two distinct forms are joined by a warm, open space of care.'],
];
const ideas = Object.fromEntries(ideaRows.map(([slug, alt]) => [
  slug,
  { kind: 'concept' as const, src: '/images/ideas/' + slug + '.svg', alt, credit: 'Original conceptual artwork by Aporia.' as const },
])) as Record<string, ConceptArtwork>;

export function philosopherArtwork(entry: Pick<PhilosopherEntry, 'slug'>): PortraitArtwork {
  const artwork = portraits[entry.slug];
  if (!artwork) throw new Error('Missing portrait artwork for "' + entry.slug + '".');
  return artwork;
}
export function ideaArtwork(entry: Pick<IdeaEntry, 'slug'>): ConceptArtwork {
  const artwork = ideas[entry.slug];
  if (!artwork) throw new Error('Missing conceptual artwork for "' + entry.slug + '".');
  return artwork;
}
