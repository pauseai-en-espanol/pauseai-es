// The pictures drawn from the presentations: each talk's first slide, for its card on the landing, and what a link to
// them shows when it's shared (WhatsApp, social networks), the landing's with the first slides of the latest talks and
// each talk's with its title, in every language. Drawn from what the image serves, once all of it is built (the
// Dockerfile), so a new talk gets its own, and its place on the landing's, without anyone doing anything:
//
//   node share.js <folder served> [--prefix /presentaciones/]
//
// Next to each index.html goes its compartir.jpg, and in the page's head, its address; next to a talk's, its
// portada.jpg too. It uses the Chrome installed, or the one CHROME names.

import { createHash } from 'node:crypto';
import { access, readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright-core';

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
import { stylesheet, typeface } from './typefaces.js';

/** Networks ask for a picture by its whole address: the public one. */
const ORIGIN = process.env.ORIGIN ?? 'https://pauseai.es';
/** What WhatsApp, X, LinkedIn, Facebook and Telegram show whole. */
const SIZE = { width: 1200, height: 630 };
const SLIDE = { width: 1280, height: 720 };
const FILE = 'compartir.jpg';
/** A talk's first slide on the landing: twice as big as its card shows it. */
const CARD = { width: 800, height: 450 };
const LOCALES = { es: 'es_ES', en: 'en_GB', ca: 'ca_ES', gl: 'gl_ES', eu: 'eu_ES' };
const AT_ONCE = 4;

/** The latest talks, each title once: the same talk is given in several places. */
export const latestTalks = (presentations, count = 3) => {
  const titles = new Set();
  return presentations
    .filter(({ unlisted, languages }) => {
      const title = languages?.[CANONICAL]?.title;
      if (unlisted || !title || titles.has(title)) return false;
      titles.add(title);
      return true;
    })
    .slice(0, count);
};

/**
 * A page that says which picture its link shows. The one a presentation names itself (Slidev's seoMeta) stays. Slidev
 * writes the description within quotes, which would be read as part of it.
 */
export const withPicture = (html, { address, alt, lang }) => {
  const clean = html.replace(
    /(<meta (?:name="description"|property="og:description") content=")&quot;([^"]*)&quot;"/g,
    '$1$2"',
  );
  if (/<meta (?:property|name)="og:image"/.test(clean)) return clean;
  const tags = [
    ['property', 'og:image', address],
    ['property', 'og:image:type', 'image/jpeg'],
    ['property', 'og:image:width', SIZE.width],
    ['property', 'og:image:height', SIZE.height],
    ['property', 'og:image:alt', alt],
    ['property', 'og:site_name', 'PauseAI en Español'],
    ['property', 'og:locale', LOCALES[lang]],
    ['name', 'twitter:card', 'summary_large_image'],
  ].map(([kind, name, content]) => `<meta ${kind}="${name}" content="${escapeHtml(content)}">`);
  return clean.replace('</head>', () => `${tags.join('\n')}\n</head>`);
};

/**
 * The landing with each cover's address saying which one it is, by `versions`, from what follows the landing's root:
 * browsers keep a picture by its address, and a talk's first slide may change.
 */
export const withCovers = (html, versions) =>
  html.replace(/(<img src="(?:\.{1,2}\/)+)([^"?]+)"/g, (whole, before, path) =>
    versions.has(path) ? `${before}${path}?v=${versions.get(path)}"` : whole,
  );

/** What a picture's address ends with: another one when it changes. */
const versionOf = (picture) => createHash('sha256').update(picture).digest('hex').slice(0, 8);

const file = (path) => readFile(new URL(path, import.meta.url));
const dataUri = async (path, type) =>
  `data:${type};base64,${(await file(path)).toString('base64')}`;

/** The new site's colours (packages/site-ui/src/colors.ts), which its own pictures have. */
const INK = '#221c16';
const PAPER = '#fffdf8';
const BRAND = '#ff9416';

const styles = async () => `
${await typeface('Saira Condensed', 700)}
${await typeface('Roboto Slab', 700)}
* { box-sizing: border-box; margin: 0 }
body { position: relative; width: ${SIZE.width}px; height: ${SIZE.height}px; overflow: hidden; font: 700 27px 'Roboto Slab' }
.words { position: absolute; inset: 64px auto 52px 60px; display: flex; flex-direction: column }
.over { letter-spacing: 2.5px; text-transform: uppercase; white-space: nowrap }
h1 { font: 700 132px/1.02 'Saira Condensed'; margin-top: 14px; text-wrap: balance }
.under { font-size: 33px; line-height: 1.35; margin-top: 22px }
.logo { margin-top: auto; align-self: flex-start }
.landing { background: ${BRAND}; color: ${INK} }
.landing .words { width: 540px }
.landing .logo { height: 100px }
.slide { position: absolute; border-radius: 14px; box-shadow: 0 -4px 30px #0008 }
.talk { background: ${INK}; color: ${PAPER}; border-top: 14px solid ${BRAND} }
.talk .words { inset: 56px auto 52px 64px; width: 640px }
.talk .over { color: ${BRAND} }
.talk .logo { height: 84px }
.mark { position: absolute; right: -150px; top: 0; width: 600px }`;

/** Behind, the oldest: like a deck, with the title of each in sight and the first one going out at the foot. */
const PLACES = [
  { width: 560, top: 364, right: 24 },
  { width: 510, top: 188, right: 49 },
  { width: 460, top: 22, right: 74 },
];

const landingCard = ({ lang, slides, logo }) => `<body class="landing">
${slides
  .map((src, index) => ({ src, ...PLACES[index] }))
  .toReversed()
  .map(
    ({ src, width, top, right }) =>
      `<img class="slide" src="${src}" style="width:${width}px;top:${top}px;right:${right}px">`,
  )
  .join('\n')}
<div class="words">
  <p class="over">${escapeHtml(UI[lang].shared.over)}</p>
  <h1 data-room="230">${escapeHtml(UI[lang].title)}</h1>
  <p class="under">${escapeHtml(UI[lang].shared.under)}</p>
  <img class="logo" src="${logo}">
</div>`;

const talkCard = ({ over, title, logo, mark }) => `<body class="talk">
<img class="mark" src="${mark}">
<div class="words">
  <p class="over">${escapeHtml(over)}</p>
  <h1 data-room="336">${escapeHtml(title)}</h1>
  <img class="logo" src="${logo}">
</div>`;

/** As large as the whole title fits in: most people see it on a phone, a few centimetres wide. */
const fitTitle = () => {
  const title = document.querySelector('h1');
  const room = Number(title.dataset.room);
  let size = 132;
  title.style.fontSize = `${size}px`;
  while (size > 40 && (title.scrollHeight > room || title.scrollWidth > title.clientWidth)) {
    size -= 2;
    title.style.fontSize = `${size}px`;
  }
};

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};

/** The folder as the image serves it, to this computer alone. */
const serve = async (root) => {
  const server = createServer(async ({ url }, response) => {
    const path = normalize(decodeURIComponent(new URL(url, 'http://localhost').pathname));
    const wanted = join(root, path.endsWith('/') ? `${path}index.html` : path);
    try {
      const body = await readFile(wanted);
      response.writeHead(200, {
        'content-type': TYPES[extname(wanted)] ?? 'application/octet-stream',
      });
      response.end(body);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  return { at: `http://127.0.0.1:${server.address().port}`, stop: () => server.close() };
};

const exists = (path) =>
  access(path).then(
    () => true,
    () => false,
  );

/** Whether the first slide is all there: its words, or the picture it's made of. */
const slideIsThere = () => {
  const slide = document.querySelector('.slidev-page-1');
  if (!slide || slide.textContent.includes('Loading slide')) return false;
  const pictures = [...slide.querySelectorAll('img')];
  return (
    pictures.every(({ complete }) => complete) &&
    (slide.textContent.trim() !== '' || pictures.some(({ naturalWidth }) => naturalWidth > 0))
  );
};

/**
 * The first slide, once it has what it shows. Visitors get its typefaces from Google; here they come from the packages,
 * and without one there's no picture: another in its place would go unnoticed.
 */
const firstSlide = async (browser, address) => {
  const page = await browser.newPage({ viewport: SLIDE, reducedMotion: 'reduce' });
  const failed = [];
  await page.route('https://fonts.googleapis.com/**', async (route) => {
    try {
      await route.fulfill({
        contentType: 'text/css',
        body: await stylesheet(route.request().url()),
      });
    } catch (error) {
      failed.push(error);
      await route.abort();
    }
  });
  try {
    await page.goto(address, { waitUntil: 'load', timeout: 60_000 });
    await page.locator('.slidev-page-1').first().waitFor({ timeout: 60_000 });
    await page.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => undefined);
    // Slidev says «Loading slide» until it has it: better no picture at all than one of that.
    await page.waitForFunction(slideIsThere, undefined, { timeout: 60_000 });
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    // What comes in with an animation has come.
    await page.waitForTimeout(1_000);
    if (failed.length > 0) throw new AggregateError(failed, `${address}: no typefaces`);
    const slide = await page.screenshot({ type: 'png' });
    return `data:image/png;base64,${slide.toString('base64')}`;
  } finally {
    await page.close();
  }
};

/** A slide as the landing's card has it. */
const drawCover = async (browser, slide) => {
  const page = await browser.newPage({ viewport: CARD });
  try {
    await page.setContent(
      `<body style="margin:0"><img src="${slide}" style="display:block;width:100%">`,
    );
    await page.evaluate(() => document.querySelector('img').decode());
    return await page.screenshot({ type: 'jpeg', quality: 84 });
  } finally {
    await page.close();
  }
};

const draw = async (browser, css, body) => {
  const page = await browser.newPage({ viewport: SIZE });
  try {
    await page.setContent(`<!doctype html><meta charset="utf-8"><style>${css}</style>${body}`);
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    await page.evaluate(fitTitle);
    return await page.screenshot({ type: 'jpeg', quality: 86 });
  } finally {
    await page.close();
  }
};

const severalAtOnce = async (all, run) => {
  const waiting = all.values();
  await Promise.all(
    Array.from({ length: AT_ONCE }, async () => {
      for (const one of waiting) await run(one);
    }),
  );
};

const main = async () => {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: { prefix: { type: 'string', default: '/presentaciones/' } },
  });
  const [root] = positionals;
  if (!root) throw new Error('Which folder? node share.js <folder served>');
  const { prefix } = values;

  const talks = await loadPresentations();
  const [css, onOrange, onDark, mark] = await Promise.all([
    styles(),
    dataUri('assets/pauseai-es-on-orange.svg', 'image/svg+xml'),
    dataUri('assets/pauseai-es-on-dark.svg', 'image/svg+xml'),
    dataUri('assets/pauseai-es-mark.svg', 'image/svg+xml'),
  ]);
  const { at, stop } = await serve(root);
  const browser = await chromium.launch(
    process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' },
  );
  try {
    /** Where a talk is in a language: its own, or Spanish, as the landing links to it. */
    const placeOf = ({ slug, languages }, lang) =>
      `${prefix}${slug}/${pagePath(languages[lang] ? lang : CANONICAL)}`;

    const listed = talks.filter(({ unlisted, languages }) => !unlisted && languages?.[CANONICAL]);
    const shown = latestTalks(talks);
    const slides = new Map();
    const covers = new Map();
    await severalAtOnce(
      [...new Set(LANGS.flatMap((lang) => listed.map((talk) => placeOf(talk, lang))))],
      async (place) => {
        const slide = await firstSlide(browser, `${at}${place}`);
        const cover = await drawCover(browser, slide);
        await writeFile(join(root, place, COVER), cover);
        slides.set(place, slide);
        covers.set(`${place.slice(prefix.length)}${COVER}`, versionOf(cover));
      },
    );

    const pages = [
      ...LANGS.map((lang) => ({
        place: `${prefix}${pagePath(lang)}`,
        lang,
        alt: `${UI[lang].title} · PauseAI en Español`,
        body: landingCard({
          lang,
          slides: shown.map((talk) => slides.get(placeOf(talk, lang))),
          logo: onOrange,
        }),
      })),
      ...talks.flatMap(({ slug, date, dateApprox, languages }) =>
        LANGS.filter((lang) => languages?.[lang]?.title).map((lang) => ({
          place: `${prefix}${slug}/${pagePath(lang)}`,
          lang,
          alt: languages[lang].title,
          body: talkCard({
            over: [UI[lang].shared.one, formatDate(date, !!dateApprox, lang)]
              .filter(Boolean)
              .join(' · '),
            title: languages[lang].title,
            logo: onDark,
            mark,
          }),
        })),
      ),
    ];
    await severalAtOnce(pages, async ({ place, lang, alt, body }) => {
      const folder = join(root, place);
      const picture = await draw(browser, css, body);
      await writeFile(join(folder, FILE), picture);
      const address = `${ORIGIN}${place}${FILE}?v=${versionOf(picture)}`;
      // Slidev's 404.html is the presentation too, for an address it doesn't know.
      for (const name of ['index.html', '404.html']) {
        const path = join(folder, name);
        if (name === 'index.html' || (await exists(path))) {
          const html = withPicture(await readFile(path, 'utf8'), { address, alt, lang });
          await writeFile(path, withCovers(html, covers));
        }
      }
    });
    console.log(
      `[share] ${pages.length} pictures, with the slides of ${shown.map(({ slug }) => slug).join(', ')}, and ${covers.size} covers`,
    );
  } finally {
    await browser.close();
    stop();
  }
};

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
