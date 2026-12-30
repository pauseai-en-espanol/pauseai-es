import { readdir, readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PRESENTATIONS_DIR = join(
  dirname(fileURLToPath(import.meta.url)),
  '..',
  '..',
  'presentations',
);

// The landing's languages: the presentations' (apps/presentaciones/CLAUDE.md, "Languages"). Spanish, the canonical one,
// is served at the prefix's root, every other at <lang>/.
export const LANGS = ['es', 'en', 'ca', 'gl', 'eu'];
export const CANONICAL = 'es';

const MONTHS = {
  es: [
    'enero',
    'febrero',
    'marzo',
    'abril',
    'mayo',
    'junio',
    'julio',
    'agosto',
    'septiembre',
    'octubre',
    'noviembre',
    'diciembre',
  ],
  en: [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ],
  ca: [
    'gener',
    'febrer',
    'març',
    'abril',
    'maig',
    'juny',
    'juliol',
    'agost',
    'setembre',
    'octubre',
    'novembre',
    'desembre',
  ],
  gl: [
    'xaneiro',
    'febreiro',
    'marzo',
    'abril',
    'maio',
    'xuño',
    'xullo',
    'agosto',
    'setembro',
    'outubro',
    'novembro',
    'decembro',
  ],
  eu: [
    'urtarrila',
    'otsaila',
    'martxoa',
    'apirila',
    'maiatza',
    'ekaina',
    'uztaila',
    'abuztua',
    'iraila',
    'urria',
    'azaroa',
    'abendua',
  ],
};

// The landing's own words, in each language; `shared`, those of the pictures its links show (share.js).
export const UI = {
  es: {
    name: 'Español',
    title: 'Presentaciones',
    description:
      'Charlas y conferencias de PauseAI en Español. Riesgos de la IA avanzada, política, ética y movimiento por una pausa.',
    ogDescription: 'Charlas y conferencias de PauseAI en Español.',
    shared: {
      over: 'Charlas y conferencias',
      under: 'Riesgos de la IA avanzada',
      one: 'Presentación',
    },
    back: '← Volver a pauseai.es',
    subtitle:
      'Charlas y conferencias de <strong>PauseAI en Español</strong> sobre riesgos de la IA avanzada, ética, política y movimiento por una pausa.',
    count: (n) => (n === 1 ? '1 presentación' : `${n} presentaciones`),
    open: 'Abrir presentación →',
    onlySpanish: 'En castellano',
    footer:
      '<strong>PauseAI en Español.</strong> Pausemos la IA, sociedad civil por una pausa al desarrollo de IA avanzada.',
    international: 'pauseai.info (internacional)',
    updated: (date) => `Actualizado ${date}`,
    languages: 'Idioma',
  },
  en: {
    name: 'English',
    title: 'Presentations',
    description:
      'Talks and lectures by PauseAI en Español: the risks of advanced AI, policy, ethics and the movement for a pause.',
    ogDescription: 'Talks and lectures by PauseAI en Español.',
    shared: { over: 'Talks and lectures', under: 'The risks of advanced AI', one: 'Presentation' },
    back: '← Back to pauseai.es',
    subtitle:
      'Talks and lectures by <strong>PauseAI en Español</strong> on the risks of advanced AI, ethics, policy and the movement for a pause.',
    count: (n) => (n === 1 ? '1 presentation' : `${n} presentations`),
    open: 'Open presentation →',
    onlySpanish: 'In Spanish',
    footer:
      '<strong>PauseAI en Español.</strong> Let’s pause AI: civil society for a pause on the development of advanced AI.',
    international: 'pauseai.info (international)',
    updated: (date) => `Updated ${date}`,
    languages: 'Language',
  },
  ca: {
    name: 'Català',
    title: 'Presentacions',
    description:
      'Xerrades i conferències de PauseAI en Español. Riscos de la IA avançada, política, ètica i moviment per una pausa.',
    ogDescription: 'Xerrades i conferències de PauseAI en Español.',
    shared: {
      over: 'Xerrades i conferències',
      under: 'Riscos de la IA avançada',
      one: 'Presentació',
    },
    back: '← Tornar a pauseai.es',
    subtitle:
      'Xerrades i conferències de <strong>PauseAI en Español</strong> sobre els riscos de la IA avançada, l’ètica, la política i el moviment per una pausa.',
    count: (n) => (n === 1 ? '1 presentació' : `${n} presentacions`),
    open: 'Obrir la presentació →',
    onlySpanish: 'En castellà',
    footer:
      '<strong>PauseAI en Español.</strong> Pausem la IA: societat civil per una pausa en el desenvolupament de la IA avançada.',
    international: 'pauseai.info (internacional)',
    updated: (date) => `Actualitzat el ${date}`,
    languages: 'Llengua',
  },
  gl: {
    name: 'Galego',
    title: 'Presentacións',
    description:
      'Charlas e conferencias de PauseAI en Español. Riscos da IA avanzada, política, ética e movemento por unha pausa.',
    ogDescription: 'Charlas e conferencias de PauseAI en Español.',
    shared: { over: 'Charlas e conferencias', under: 'Riscos da IA avanzada', one: 'Presentación' },
    back: '← Volver a pauseai.es',
    subtitle:
      'Charlas e conferencias de <strong>PauseAI en Español</strong> sobre os riscos da IA avanzada, a ética, a política e o movemento por unha pausa.',
    count: (n) => (n === 1 ? '1 presentación' : `${n} presentacións`),
    open: 'Abrir a presentación →',
    onlySpanish: 'En castelán',
    footer:
      '<strong>PauseAI en Español.</strong> Pausemos a IA: sociedade civil por unha pausa no desenvolvemento da IA avanzada.',
    international: 'pauseai.info (internacional)',
    updated: (date) => `Actualizado o ${date}`,
    languages: 'Lingua',
  },
  eu: {
    name: 'Euskara',
    title: 'Aurkezpenak',
    description:
      'PauseAI en Español elkartearen hitzaldiak eta konferentziak: adimen artifizial aurreratuaren arriskuak, politika, etika eta etenaldi baten aldeko mugimendua.',
    ogDescription: 'PauseAI en Español elkartearen hitzaldiak eta konferentziak.',
    shared: {
      over: 'Hitzaldiak eta konferentziak',
      under: 'Adimen artifizial aurreratuaren arriskuak',
      one: 'Aurkezpena',
    },
    back: '← Itzuli pauseai.es webgunera',
    subtitle:
      '<strong>PauseAI en Español</strong> elkartearen hitzaldiak eta konferentziak, adimen artifizial aurreratuaren arriskuez, etikaz, politikaz eta etenaldi baten aldeko mugimenduaz.',
    count: (n) => `${n} aurkezpen`,
    open: 'Ireki aurkezpena →',
    onlySpanish: 'Gaztelaniaz',
    footer:
      '<strong>PauseAI en Español.</strong> Eten dezagun AA: gizarte zibila, adimen artifizial aurreratuaren garapenean etenaldi baten alde.',
    international: 'pauseai.info (nazioartekoa)',
    updated: (date) => `Eguneratua: ${date}`,
    languages: 'Hizkuntza',
  },
};

export function escapeHtml(s) {
  return String(s ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
}

// Strip em/en dashes from author-supplied card copy.
function stripDashes(s) {
  return String(s ?? '').replace(/\s*[–—]\s*/g, ', ');
}

// Basque years take -eko after a spoken ending in a consonant (…bat, …bost, …hamar), -ko otherwise.
const basqueYear = (y) => `${y}${y % 10 === 1 || y % 10 === 5 || y % 20 === 10 ? 'eko' : 'ko'}`;

export function formatDate(iso, isApprox, lang) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  const month = (MONTHS[lang] ?? MONTHS.es)[m - 1];
  switch (lang) {
    case 'en':
      return isApprox ? `${month} ${y}` : `${month} ${d}, ${y}`;
    case 'eu':
      return isApprox ? `${basqueYear(y)} ${month}` : `${basqueYear(y)} ${month}ren ${d}a`;
    case 'ca': {
      // «d’abril», «d’agost», «d’octubre».
      const de = /^[aeiou]/.test(month) ? 'd’' : 'de ';
      return isApprox ? `${month} de ${y}` : `${d} ${de}${month} de ${y}`;
    }
    default:
      return isApprox ? `${month} de ${y}` : `${d} de ${month} de ${y}`;
  }
}

// Every talk with its presentation.json, the latest first. `unlisted: true` in it keeps a talk out of the landing while
// it is still built and served at /presentaciones/<slug>/ (e.g. before a session, to avoid spoilers).
export async function loadPresentations() {
  const entries = await readdir(PRESENTATIONS_DIR, { withFileTypes: true });
  const presentations = [];
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const slug = entry.name;
    const jsonPath = join(PRESENTATIONS_DIR, slug, 'presentation.json');
    try {
      const raw = await readFile(jsonPath, 'utf-8');
      const meta = JSON.parse(raw);
      for (const lang of Object.values(meta.languages || {})) {
        if (lang && typeof lang === 'object') {
          for (const k of Object.keys(lang)) {
            if (typeof lang[k] === 'string') lang[k] = stripDashes(lang[k]);
          }
        }
      }
      presentations.push({ slug, ...meta });
    } catch (err) {
      if (err.code === 'ENOENT') {
        console.warn(`[landing] No presentation.json in ${slug} — skipping`);
      } else {
        console.warn(`[landing] Could not read ${slug}/presentation.json: ${err.message}`);
      }
    }
  }
  presentations.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  return presentations;
}

export const pagePath = (lang) => (lang === CANONICAL ? '' : `${lang}/`);
