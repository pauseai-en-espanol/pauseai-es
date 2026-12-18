import { copyFile, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { grabacionPara, PLATAFORMAS, svg } from '../slidev-addon-pauseai/grabacion.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..', '..');
const PRESENTATIONS_DIR = join(ROOT, 'presentations');
const DIST = join(__dirname, 'dist');

// The landing's languages: the presentations' (apps/presentaciones/CLAUDE.md, "Languages"). Spanish, the canonical one,
// is served at the prefix's root, every other at <lang>/.
const LANGS = ['es', 'en', 'ca', 'gl', 'eu'];
const CANONICAL = 'es';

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

// The page's own words, in each language.
const UI = {
  es: {
    name: 'Español',
    title: 'Presentaciones',
    description:
      'Charlas y conferencias de PauseAI en Español. Riesgos de la IA avanzada, política, ética y movimiento por una pausa.',
    ogDescription: 'Charlas y conferencias de PauseAI en Español.',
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

function escapeHtml(s) {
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

function formatDate(iso, isApprox, lang) {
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

async function loadPresentations() {
  const entries = await readdir(PRESENTATIONS_DIR, { withFileTypes: true });
  const presentations = [];
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const slug = entry.name;
    const jsonPath = join(PRESENTATIONS_DIR, slug, 'presentation.json');
    try {
      const raw = await readFile(jsonPath, 'utf-8');
      const meta = JSON.parse(raw);
      // `unlisted: true` keeps a talk out of the landing while it is still built and
      // served at /presentaciones/<slug>/ (e.g. before a session, to avoid spoilers).
      if (meta.unlisted) {
        console.log(`[landing] ${slug} is unlisted — skipping`);
        continue;
      }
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

// La grabación de una charla (`grabacion` en cada idioma de presentation.json): YouTube, Spotify, iVoox, las que haya,
// con los mismos iconos que la portada de la presentación (el addon de Slidev). En un idioma sin la suya, la del
// castellano, diciéndolo.
function renderGrabacion(languages, lang) {
  const elegida = grabacionPara(languages, lang);
  const links = PLATAFORMAS.filter((p) => elegida?.enlaces?.[p.clave])
    .map(
      (p) =>
        `<a href="${escapeHtml(elegida.enlaces[p.clave])}" target="_blank" rel="noopener" title="${p.nombre}" aria-label="${p.nombre}">${svg(p, 16)}</a>`,
    )
    .join('');
  if (!links) return '';
  return `<p class="card-grabacion">
    <span class="card-grabacion-label">${escapeHtml(elegida.etiqueta)}</span>${links}
  </p>`;
}

// A talk's card on the page in `lang`: in that language when the talk has it, in Spanish otherwise, saying so.
function renderCard(p, lang, root) {
  const langs = p.languages || {};
  const shown = langs[lang] ? lang : CANONICAL;
  const meta = langs[shown];
  if (!meta) return '';
  const ui = UI[lang];
  const href = `${root}${p.slug}/${shown === CANONICAL ? '' : `${shown}/`}`;
  const otherLanguage =
    shown !== lang
      ? `<span class="card-lang" lang="${shown}">${escapeHtml(ui.onlySpanish)}</span>`
      : '';

  return `<article class="card"${shown !== lang ? ` lang="${shown}"` : ''}>
  <div class="card-meta">
    <span class="card-date" lang="${lang}">${escapeHtml(formatDate(p.date, !!p.dateApprox, lang))}</span>
    ${otherLanguage}
  </div>
  <h2 class="card-title">
    <a class="card-title-link" href="${escapeHtml(href)}">${escapeHtml(meta.title || p.slug)}</a>
  </h2>
  ${meta.subtitle ? `<p class="card-subtitle">${escapeHtml(meta.subtitle)}</p>` : ''}
  ${meta.venue ? `<p class="card-venue">${escapeHtml(meta.venue)}</p>` : ''}
  ${meta.description ? `<p class="card-description">${escapeHtml(meta.description)}</p>` : ''}
  ${renderGrabacion(langs, lang)}
  <a class="card-cta" href="${escapeHtml(href)}" lang="${lang}">${escapeHtml(ui.open)}</a>
</article>`;
}

const pagePath = (lang) => (lang === CANONICAL ? '' : `${lang}/`);

function renderHTML(presentations, todayIso, lang) {
  const ui = UI[lang];
  // From this page back to the prefix's root, where the presentations and the shared assets are.
  const root = lang === CANONICAL ? './' : '../';
  const cards = presentations
    .map((p) => renderCard(p, lang, root))
    .filter(Boolean)
    .join('\n');
  const count = presentations.length;
  const alternates = LANGS.map(
    (l) => `<link rel="alternate" hreflang="${l}" href="${root}${pagePath(l)}" />`,
  ).join('\n  ');
  const switcher = LANGS.map((l) =>
    l === lang
      ? `<a class="lang-link is-active" href="${root}${pagePath(l)}" lang="${l}" aria-current="page">${UI[l].name}</a>`
      : `<a class="lang-link" href="${root}${pagePath(l)}" lang="${l}" hreflang="${l}">${UI[l].name}</a>`,
  ).join('');
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${ui.title} · PauseAI en Español</title>
  <meta name="description" content="${escapeHtml(ui.description)}" />
  <meta property="og:title" content="${ui.title} · PauseAI en Español" />
  <meta property="og:description" content="${escapeHtml(ui.ogDescription)}" />
  <meta property="og:type" content="website" />
  ${alternates}
  <link rel="icon" type="image/png" href="${root}logo.png" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;600;700&family=Saira+Condensed:wght@500;700;900&family=Roboto+Slab:wght@400;500&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="${root}style.css" />
</head>
<body>
  <nav class="topbar">
    <a class="brand" href="https://pauseai.es">
      <img src="${root}logo.png" alt="PauseAI en Español" />
      <span>pauseai.es</span>
    </a>
    <div class="topbar-end">
      <nav class="langs" aria-label="${ui.languages}">${switcher}</nav>
      <a class="back" href="https://pauseai.es">${ui.back}</a>
    </div>
  </nav>

  <header class="hero">
    <img src="${root}logo-completo.png" alt="PauseAI en Español" class="hero-logo" />
    <h1>${ui.title}</h1>
    <p class="hero-subtitle">${ui.subtitle}</p>
    <p class="hero-count">${ui.count(count)}</p>
  </header>

  <main class="container">
    <section class="grid">
      ${cards}
    </section>
  </main>

  <footer class="footer">
    <p>${ui.footer}</p>
    <p class="small">
      <a href="https://pauseai.es">pauseai.es</a>
      <span class="divider">·</span>
      <a href="https://pauseai.info">${ui.international}</a>
      <span class="divider">·</span>
      <a href="https://github.com/pauseai-en-espanol/pauseai-es/tree/main/apps/presentaciones">GitHub</a>
    </p>
    <p class="small muted">${ui.updated(formatDate(todayIso, false, lang))}</p>
  </footer>
</body>
</html>
`;
}

const STYLE_CSS = `:root {
  --pauseai-navy: #0f172a;
  --pauseai-navy-light: #1e293b;
  --pauseai-navy-lighter: #273347;
  --pauseai-orange: #ff9416;
  --pauseai-orange-dim: rgba(255, 148, 22, 0.15);
  --text-primary: #e2e8f0;
  --text-secondary: #94a3b8;
  --text-muted: #64748b;
  --border: rgba(255, 255, 255, 0.08);
  --border-hover: rgba(255, 148, 22, 0.4);
}

* {
  box-sizing: border-box;
}

html, body {
  margin: 0;
  padding: 0;
}

body {
  background: var(--pauseai-navy);
  color: var(--text-primary);
  font-family: 'Montserrat', system-ui, -apple-system, sans-serif;
  font-weight: 400;
  line-height: 1.55;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

a {
  color: inherit;
  text-decoration: none;
}

/* ---------- Topbar ---------- */
.topbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 2rem;
  border-bottom: 1px solid var(--border);
}

.brand {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.85rem;
  letter-spacing: 0.02em;
  color: var(--text-secondary);
  transition: color 0.15s;
}

.brand:hover {
  color: var(--pauseai-orange);
}

.brand img {
  height: 24px;
  width: 24px;
  border-radius: 50%;
}

.topbar-end {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.langs {
  display: flex;
  gap: 0.75rem;
  font-size: 0.8rem;
}

.lang-link {
  color: var(--text-secondary);
  transition: color 0.15s;
}

.lang-link:hover {
  color: var(--pauseai-orange);
}

.lang-link.is-active {
  color: var(--pauseai-orange);
  font-weight: 700;
}

.back {
  font-size: 0.85rem;
  color: var(--text-secondary);
  transition: color 0.15s;
}

.back:hover {
  color: var(--pauseai-orange);
}

/* ---------- Hero ---------- */
.hero {
  text-align: center;
  padding: 3.5rem 2rem 2.5rem;
  max-width: 760px;
  margin: 0 auto;
}

.hero-logo {
  height: 110px;
  max-width: min(520px, 90%);
  width: auto;
  margin-bottom: 1.75rem;
  opacity: 0.95;
}

.hero h1 {
  font-family: 'Saira Condensed', sans-serif;
  font-weight: 900;
  font-size: clamp(2.5rem, 6vw, 4rem);
  text-transform: uppercase;
  letter-spacing: 0.02em;
  color: var(--pauseai-orange);
  margin: 0 0 0.5rem;
  line-height: 1;
}

.hero-subtitle {
  font-size: 1.05rem;
  color: var(--text-secondary);
  margin: 0.5rem auto 0;
  max-width: 600px;
}

.hero-subtitle strong {
  color: var(--text-primary);
  font-weight: 600;
}

.hero-count {
  margin-top: 1.25rem;
  font-size: 0.85rem;
  color: var(--text-muted);
  letter-spacing: 0.03em;
}

/* ---------- Grid ---------- */
.container {
  width: 100%;
  max-width: 1100px;
  margin: 0 auto;
  padding: 0 1.5rem 4rem;
  flex: 1;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 1.25rem;
}

/* ---------- Card ---------- */
.card {
  display: flex;
  flex-direction: column;
  padding: 1.5rem;
  background: var(--pauseai-navy-light);
  border: 1px solid var(--border);
  border-radius: 12px;
  transition: transform 0.15s, border-color 0.15s, background 0.15s;
  position: relative;
  overflow: hidden;
}

.card:hover {
  transform: translateY(-2px);
  border-color: var(--border-hover);
  background: var(--pauseai-navy-lighter);
}

.card-meta {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.75rem;
  color: var(--text-muted);
  letter-spacing: 0.03em;
  margin-bottom: 0.75rem;
}

.card-date {
  text-transform: uppercase;
  font-weight: 600;
  letter-spacing: 0.08em;
}

.card-lang {
  margin-left: auto;
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-muted);
  border: 1px solid var(--border);
  padding: 0.12rem 0.5rem;
  border-radius: 999px;
}

.card-title {
  font-family: 'Saira Condensed', sans-serif;
  font-weight: 700;
  font-size: 1.5rem;
  text-transform: uppercase;
  letter-spacing: 0.01em;
  color: var(--pauseai-orange);
  margin: 0 0 0.35rem;
  line-height: 1.15;
}

.card-title-link {
  color: inherit;
  display: inline;
}

.card-title-link::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 1;
}

.card-subtitle {
  font-family: 'Roboto Slab', serif;
  font-size: 0.95rem;
  color: var(--text-primary);
  margin: 0 0 0.85rem;
  line-height: 1.4;
}

.card-venue {
  font-size: 0.82rem;
  color: var(--text-primary);
  margin: 0 0 0.85rem;
  padding: 0.35rem 0.6rem;
  border-left: 2px solid var(--pauseai-orange);
  background: var(--pauseai-orange-dim);
  border-radius: 0 4px 4px 0;
  line-height: 1.35;
}

.card-description {
  font-size: 0.88rem;
  color: var(--text-secondary);
  margin: 0 0 1rem;
  line-height: 1.5;
  flex: 1;
}

.card-grabacion {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4rem;
  margin: 0 0 1rem;
  font-size: 0.75rem;
  position: relative;
  z-index: 2;
}
.card-grabacion[hidden] {
  display: none;
}
.card-grabacion-label {
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin-right: 0.2rem;
}
.card-grabacion a {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  color: var(--text-primary);
  border: 1px solid var(--border);
  border-radius: 999px;
  text-decoration: none;
}
.card-grabacion a:hover {
  border-color: var(--border-hover);
  color: var(--pauseai-orange);
}
.card-cta {
  font-size: 0.8rem;
  color: var(--pauseai-orange);
  font-weight: 600;
  letter-spacing: 0.02em;
  margin-top: auto;
  position: relative;
  z-index: 2;
}

/* ---------- Footer ---------- */
.footer {
  text-align: center;
  padding: 2.5rem 1.5rem 3rem;
  border-top: 1px solid var(--border);
  background: rgba(0, 0, 0, 0.15);
}

.footer p {
  margin: 0.35rem 0;
  font-size: 0.9rem;
  color: var(--text-secondary);
}

.footer .small {
  font-size: 0.78rem;
}

.footer .muted {
  color: var(--text-muted);
  margin-top: 0.85rem;
}

.footer a {
  color: var(--text-primary);
  border-bottom: 1px solid transparent;
  transition: color 0.15s, border-color 0.15s;
}

.footer a:hover {
  color: var(--pauseai-orange);
  border-bottom-color: var(--pauseai-orange);
}

.footer .divider {
  margin: 0 0.5rem;
  color: var(--text-muted);
}

/* ---------- Responsive ---------- */
@media (max-width: 640px) {
  .topbar {
    padding: 0.75rem 1rem;
  }

  .hero {
    padding: 2.5rem 1rem 1.5rem;
  }

  .hero-logo {
    height: 80px;
  }

  .container {
    padding: 0 1rem 3rem;
  }

  .grid {
    grid-template-columns: 1fr;
  }

  .card {
    padding: 1.25rem;
  }
}
`;

async function copyAssets() {
  const ASSETS = join(__dirname, 'assets');
  for (const name of ['logo.png', 'logo-completo.png']) {
    const src = join(ASSETS, name);
    const dest = join(DIST, name);
    try {
      await copyFile(src, dest);
    } catch (err) {
      console.warn(`[landing] Could not copy ${src}: ${err.message}`);
    }
  }
}

async function main() {
  await mkdir(DIST, { recursive: true });
  const todayIso = new Date().toISOString().slice(0, 10);
  const presentations = await loadPresentations();
  for (const lang of LANGS) {
    const dir = join(DIST, pagePath(lang));
    await mkdir(dir, { recursive: true });
    await writeFile(join(dir, 'index.html'), renderHTML(presentations, todayIso, lang), 'utf-8');
  }
  await writeFile(join(DIST, 'style.css'), STYLE_CSS, 'utf-8');
  await copyAssets();
  console.log(
    `[landing] Generated ${presentations.length} card${presentations.length === 1 ? '' : 's'} in ${LANGS.length} languages at ${DIST}`,
  );
}

main().catch((err) => {
  console.error('[landing] Build failed:', err);
  process.exit(1);
});
