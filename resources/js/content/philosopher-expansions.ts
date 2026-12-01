import profile_friedrich_nietzsche from '../../content/friedrich-nietzsche-profile.json';
import profile_al_ghazali from '../../content/philosopher-expansion/al-ghazali.json';
import profile_aristotle from '../../content/philosopher-expansion/aristotle.json';
import profile_augustine_of_hippo from '../../content/philosopher-expansion/augustine-of-hippo.json';
import profile_averroes from '../../content/philosopher-expansion/averroes.json';
import profile_avicenna from '../../content/philosopher-expansion/avicenna.json';
import profile_baruch_spinoza from '../../content/philosopher-expansion/baruch-spinoza.json';
import profile_confucius from '../../content/philosopher-expansion/confucius.json';
import profile_david_hume from '../../content/philosopher-expansion/david-hume.json';
import profile_dogen from '../../content/philosopher-expansion/dogen.json';
import profile_epictetus from '../../content/philosopher-expansion/epictetus.json';
import profile_epicurus from '../../content/philosopher-expansion/epicurus.json';
import profile_henry_david_thoreau from '../../content/philosopher-expansion/henry-david-thoreau.json';
import profile_ibn_khaldun from '../../content/philosopher-expansion/ibn-khaldun.json';
import profile_immanuel_kant from '../../content/philosopher-expansion/immanuel-kant.json';
import profile_jean_jacques_rousseau from '../../content/philosopher-expansion/jean-jacques-rousseau.json';
import profile_john_locke from '../../content/philosopher-expansion/john-locke.json';
import profile_john_stuart_mill from '../../content/philosopher-expansion/john-stuart-mill.json';
import profile_karl_marx from '../../content/philosopher-expansion/karl-marx.json';
import profile_laozi from '../../content/philosopher-expansion/laozi.json';
import profile_maimonides from '../../content/philosopher-expansion/maimonides.json';
import profile_marcus_aurelius from '../../content/philosopher-expansion/marcus-aurelius.json';
import profile_mary_wollstonecraft from '../../content/philosopher-expansion/mary-wollstonecraft.json';
import profile_mencius from '../../content/philosopher-expansion/mencius.json';
import profile_nagarjuna from '../../content/philosopher-expansion/nagarjuna.json';
import profile_plato from '../../content/philosopher-expansion/plato.json';
import profile_rene_descartes from '../../content/philosopher-expansion/rene-descartes.json';
import profile_shankara from '../../content/philosopher-expansion/shankara.json';
import profile_simone_de_beauvoir from '../../content/philosopher-expansion/simone-de-beauvoir.json';
import profile_socrates from '../../content/philosopher-expansion/socrates.json';
import profile_soren_kierkegaard from '../../content/philosopher-expansion/soren-kierkegaard.json';
import profile_thomas_hobbes from '../../content/philosopher-expansion/thomas-hobbes.json';
import profile_w_e_b_du_bois from '../../content/philosopher-expansion/w-e-b-du-bois.json';
import profile_xunzi from '../../content/philosopher-expansion/xunzi.json';
import profile_zhuangzi from '../../content/philosopher-expansion/zhuangzi.json';
import type { LibraryEntry, PhilosopherEntry } from './library';

const expandedProfiles = [
  profile_friedrich_nietzsche,
  profile_al_ghazali,
  profile_aristotle,
  profile_augustine_of_hippo,
  profile_averroes,
  profile_avicenna,
  profile_baruch_spinoza,
  profile_confucius,
  profile_david_hume,
  profile_dogen,
  profile_epictetus,
  profile_epicurus,
  profile_henry_david_thoreau,
  profile_ibn_khaldun,
  profile_immanuel_kant,
  profile_jean_jacques_rousseau,
  profile_john_locke,
  profile_john_stuart_mill,
  profile_karl_marx,
  profile_laozi,
  profile_maimonides,
  profile_marcus_aurelius,
  profile_mary_wollstonecraft,
  profile_mencius,
  profile_nagarjuna,
  profile_plato,
  profile_rene_descartes,
  profile_shankara,
  profile_simone_de_beauvoir,
  profile_socrates,
  profile_soren_kierkegaard,
  profile_thomas_hobbes,
  profile_w_e_b_du_bois,
  profile_xunzi,
  profile_zhuangzi,
] as const;

export function mergeExpandedPhilosopherEntries(entries: readonly LibraryEntry[]): LibraryEntry[] {
  const bySlug = new Map<string, PhilosopherEntry>();
  for (const record of expandedProfiles) {
    if (record.kind !== 'philosopher' || bySlug.has(record.slug)) {
      throw new Error('Expanded philosopher source contains an invalid or duplicate record.');
    }
    bySlug.set(record.slug, { ...record.payload, kind: 'philosopher', slug: record.slug } as unknown as PhilosopherEntry);
  }

  const used = new Set<string>();
  const merged = entries.map((entry) => {
    if (entry.kind !== 'philosopher') return entry;
    const expanded = bySlug.get(entry.slug);
    if (!expanded) return entry;
    used.add(entry.slug);
    return expanded;
  });
  const unknown = [...bySlug.keys()].filter((slug) => !used.has(slug));
  if (unknown.length) throw new Error('Expanded profiles do not match existing philosopher records: ' + unknown.join(', ') + '.');
  return merged;
}
