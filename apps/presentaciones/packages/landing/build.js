import { copyFile, mkdir, writeFile } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { grabacionPara, PLATAFORMAS, svg } from '../slidev-addon-pauseai/grabacion.js';
import {
  CANONICAL,
  COVER,
  escapeHtml,
  formatDate,
  LANGS,
  loadPresentations,
  pagePath,
  UI,
} from './talks.js';
import { typefaceFile } from './typefaces.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DIST = join(__dirname, 'dist');

// La grabación de una charla (`grabacion` en cada idioma de presentation.json): YouTube, Spotify, iVoox, las que haya,
// con los mismos iconos que la portada de la presentación (el addon de Slidev). En un idioma sin la suya, la del
// castellano, diciéndolo.
function renderGrabacion(languages, lang) {
  const elegida = grabacionPara(languages, lang);
  const links = PLATAFORMAS.filter((p) => elegida?.enlaces?.[p.clave])
    .map(
      (p) =>
        `<a href="${escapeHtml(elegida.enlaces[p.clave])}" target="_blank" rel="noopener" title="${p.nombre}" aria-label="${p.nombre}">${svg(p, 20)}</a>`,
    )
    .join('');
  if (!links) return '';
  return `<p class="recording"><span class="label">${escapeHtml(elegida.etiqueta)}</span>${links}</p>`;
}

// A talk's card on the page in `lang`: in that language when the talk has it, in Spanish otherwise, saying so. Its
// picture is the talk's first slide, which share.js draws once the talks are built.
function renderCard(p, lang, root) {
  const langs = p.languages || {};
  const shown = langs[lang] ? lang : CANONICAL;
  const meta = langs[shown];
  if (!meta) return '';
  const ui = UI[lang];
  const href = `${root}${p.slug}/${pagePath(shown)}`;
  const otherLanguage =
    shown !== lang ? `<span class="only" lang="${lang}">${escapeHtml(ui.onlySpanish)}</span>` : '';

  return `<li><article class="card"${shown !== lang ? ` lang="${shown}"` : ''}>
  <div class="cover"><img src="${escapeHtml(`${href}${COVER}`)}" alt="" width="800" height="450" loading="lazy" onerror="this.remove()" /></div>
  <div class="words">
    <p class="label when"><span lang="${lang}">${escapeHtml(formatDate(p.date, !!p.dateApprox, lang))}</span>${otherLanguage}</p>
    <h2><a href="${escapeHtml(href)}">${escapeHtml(meta.title || p.slug)}</a></h2>
    ${meta.subtitle ? `<p class="subtitle">${escapeHtml(meta.subtitle)}</p>` : ''}
    ${meta.venue ? `<p class="venue">${escapeHtml(meta.venue)}</p>` : ''}
    ${meta.description ? `<p class="description">${escapeHtml(meta.description)}</p>` : ''}
    ${renderGrabacion(langs, lang)}
  </div>
</article></li>`;
}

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
  const switcher = LANGS.map(
    (l) =>
      `<a href="${root}${pagePath(l)}" lang="${l}" ${l === lang ? 'aria-current="page"' : `hreflang="${l}"`}>${UI[l].name}</a>`,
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
  <meta name="theme-color" content="#ff9416" />
  ${alternates}
  <link rel="icon" type="image/png" href="${root}logo.png" />
  <link rel="stylesheet" href="${root}style.css" />
</head>
<body>
  <header class="header">
    <div class="wide">
      <a href="https://pauseai.es"><img src="${root}logo.svg" alt="PauseAI en Español" width="210" height="58" /></a>
      <nav class="langs" aria-label="${ui.languages}">${switcher}</nav>
    </div>
  </header>

  <main class="wide">
    <div class="hero">
      <a class="back" href="https://pauseai.es">${ui.back}</a>
      <h1>${ui.title}</h1>
      <p class="lead">${ui.subtitle}</p>
      <p class="label count">${ui.count(count)}</p>
    </div>
    <ul class="grid">
${cards}
    </ul>
  </main>

  <footer class="footer">
    <div class="wide">
      <p>${ui.footer}</p>
      <ul>
        <li><a href="https://pauseai.es">pauseai.es</a></li>
        <li><a href="https://pauseai.info">${ui.international}</a></li>
        <li><a href="https://github.com/pauseai-en-espanol/pauseai-es/tree/main/apps/presentaciones">GitHub</a></li>
      </ul>
      <p class="label updated">${ui.updated(formatDate(todayIso, false, lang))}</p>
    </div>
  </footer>
</body>
</html>
`;
}

// Beside the page: its look, the logo, the browser tab's icon and the typefaces.
async function copyAssets() {
  const FONTS = join(DIST, 'fonts');
  await mkdir(FONTS, { recursive: true });
  await Promise.all([
    copyFile(join(__dirname, 'assets', 'style.css'), join(DIST, 'style.css')),
    copyFile(join(__dirname, 'assets', 'logo.png'), join(DIST, 'logo.png')),
    copyFile(join(__dirname, 'assets', 'pauseai-es-on-light.svg'), join(DIST, 'logo.svg')),
    ...[
      ['Saira Condensed', 700],
      ['Roboto Slab', 400],
      ['Roboto Slab', 700],
    ].map(([family, weight]) => {
      const from = typefaceFile(family, weight);
      return copyFile(from, join(FONTS, basename(fileURLToPath(from))));
    }),
  ]);
}

async function main() {
  await mkdir(DIST, { recursive: true });
  const todayIso = new Date().toISOString().slice(0, 10);
  const presentations = (await loadPresentations()).filter(({ slug, unlisted }) => {
    if (unlisted) console.log(`[landing] ${slug} is unlisted — skipping`);
    return !unlisted;
  });
  for (const lang of LANGS) {
    const dir = join(DIST, pagePath(lang));
    await mkdir(dir, { recursive: true });
    await writeFile(join(dir, 'index.html'), renderHTML(presentations, todayIso, lang), 'utf-8');
  }
  await copyAssets();
  console.log(
    `[landing] Generated ${presentations.length} card${presentations.length === 1 ? '' : 's'} in ${LANGS.length} languages at ${DIST}`,
  );
}

main().catch((err) => {
  console.error('[landing] Build failed:', err);
  process.exit(1);
});
