import { describe, expect, it } from 'vitest';

import {
  emptyHome,
  feedsOf,
  HOME_BLOCK_TYPES,
  HOME_LIMITS,
  homeBands,
  type HomeBlock,
  homeProblems,
  PHOTO_SECONDS,
  type PhotosBlock,
  resolveHome,
  type SiteHome,
} from './home.js';

const PAUSE = '0193b3c2-0000-7000-8000-000000000001';
const DRAFT = '0193b3c2-0000-7000-8000-000000000002';
const LETTER = '0193b3c2-0000-7000-8000-000000000003';
const CALENDAR = '0193b3c2-0000-7000-8000-000000000004';

const hero: HomeBlock = {
  type: 'hero',
  kicker: 'Ejemplo',
  title: 'Un título',
  lead: '',
  buttons: [{ label: 'La pausa', page: PAUSE, highlighted: true }],
};
const news: HomeBlock = {
  type: 'news',
  title: 'Novedades',
  feeds: [LETTER],
  count: 6,
  look: 'carousel',
  columns: 3,
  photo: true,
  feedLinks: true,
  link: null,
  order: 'turns',
  date: true,
  summary: false,
};
const events: HomeBlock = {
  type: 'events',
  title: 'Eventos',
  feeds: [CALENDAR],
  count: 3,
  look: 'list',
  columns: 1,
  photo: true,
  feedLinks: true,
  link: { label: 'Todos', url: 'https://example.org/eventos' },
  empty: '',
};
const PICTURE = 'imagen:0193b3c2-0000-7000-8000-000000000009';
const photos: PhotosBlock = {
  type: 'photos',
  photos: [
    { image: PICTURE, x: 50, y: 0 },
    { image: PICTURE, x: 100, y: 25 },
  ],
  seconds: 7,
};
/** One of each. */
const home: SiteHome = {
  blocks: [
    hero,
    {
      type: 'cards',
      title: '',
      columns: 3,
      cards: [
        {
          kicker: '01',
          title: 'Una tarjeta',
          text: 'Texto',
          link: { label: 'Lee más', page: PAUSE },
        },
        { kicker: '', title: 'Otra', text: '', link: null },
      ],
    },
    news,
    events,
    {
      type: 'quotes',
      title: '',
      columns: 1,
      quotes: [{ text: 'Una frase', who: 'Persona de ejemplo', role: '' }],
    },
    {
      type: 'stats',
      title: '',
      people: true,
      columns: 2,
      stats: [
        { figure: '50 %', text: 'de algo', source: { label: 'Encuesta, 2026', page: PAUSE } },
        { figure: '3', text: 'de tres', source: { label: 'Otra, 2026' } },
        { figure: '1', text: 'de uno', source: null },
      ],
    },
    { type: 'press', title: 'Medios', outlets: [{ name: 'Uno', url: 'https://example.org/a' }] },
    {
      type: 'letter',
      title: 'Boletín',
      text: '',
      link: { label: 'Suscribirse', url: 'https://example.org/alta' },
    },
    photos,
    { type: 'text', title: '', body: 'Con **negrita** y [un enlace](/pausa).', onPhotos: true },
  ],
};
const kinds = (document: unknown) => homeProblems(document).map(({ at, kind }) => `${at}: ${kind}`);
/** The problems of a page with this block after its first. */
const kindsOf = (block: object) =>
  kinds({ blocks: [hero, block] }).map((problem) => problem.replace('blocks.1', ''));

describe('homeProblems', () => {
  it('accepts a page with one block of each type, and one with its title alone', () => {
    expect(new Set(home.blocks.map(({ type }) => type))).toEqual(new Set(HOME_BLOCK_TYPES));
    expect(homeProblems(home)).toEqual([]);
    expect(homeProblems(emptyHome('Ejemplo'))).toEqual([]);
  });

  it('wants its title first and once, never hidden', () => {
    expect(kinds({ blocks: [] })).toEqual(['blocks: empty']);
    expect(kinds({ blocks: [news, hero] })).toEqual(['blocks.0: shape', 'blocks.1: shape']);
    expect(kinds({ blocks: [{ ...hero, hidden: true }] })).toEqual(['blocks.0: shape']);
    expect(kinds({ blocks: [{ ...hero, title: '' }] })).toEqual(['blocks.0.title: required']);
  });

  it('takes nothing it doesn’t know', () => {
    for (const document of [null, [], {}, { blocks: 'x' }, { blocks: [hero], menu: [] }]) {
      expect(kinds(document)).toEqual([': shape']);
    }
    expect(kindsOf({ type: 'html', html: '<script>' })).toEqual([': shape']);
    expect(kindsOf({ type: 'toString' })).toEqual([': shape']);
    expect(kindsOf({ ...news, onclick: 'x' })).toEqual([': shape']);
    expect(kindsOf({ ...news, hidden: 'no' })).toEqual(['.hidden: shape']);
  });

  it('wants a link to lead to a page or to another site, never both, neither, or anything a browser would run', () => {
    const target = (link: object) => kindsOf({ ...news, link: { label: 'Más', ...link } });
    expect(target({ page: PAUSE })).toEqual([]);
    expect(target({ url: 'https://example.org' })).toEqual([]);
    for (const link of [
      {},
      { page: PAUSE, url: 'https://example.org' },
      { page: '/pausa' },
      { url: 'http://example.org' },
      { url: 'javascript:alert(1)' },
      { url: '/pausa' },
    ]) {
      expect(target(link), JSON.stringify(link)).toEqual(['.link.target: target']);
    }
    expect(
      kindsOf({ type: 'press', title: '', outlets: [{ name: 'Uno', url: 'javascript:alert(1)' }] }),
    ).toEqual(['.outlets.0.url: target']);
  });

  it('lets a figure say where it’s from without a link, though not with a wrong one', () => {
    const source = (link: object) =>
      kindsOf({
        type: 'stats',
        title: '',
        columns: 1,
        stats: [{ figure: '1', text: 'x', source: link }],
      });
    expect(source({ label: 'Encuesta' })).toEqual([]);
    expect(source({ label: 'Encuesta', url: 'http://example.org' })).toEqual([
      '.stats.0.source.target: target',
    ]);
    expect(source({ label: '' })).toEqual(['.stats.0.source.label: required']);
  });

  it('draws the people of a percentage or not, and nothing in between', () => {
    const people = (value: unknown) =>
      kindsOf({
        type: 'stats',
        title: '',
        columns: 1,
        people: value,
        stats: [{ figure: '86 %', text: 'x', source: null }],
      });
    expect([true, false].flatMap(people)).toEqual([]);
    expect(people('10')).toEqual(['.people: shape']);
  });

  it('says where each problem is, down to the field', () => {
    expect(
      kindsOf({
        type: 'cards',
        title: ' ',
        columns: 5,
        cards: [
          { kicker: '', title: '', text: 'x'.repeat(601), link: { label: '', page: PAUSE } },
          { title: 'Sin lo demás' },
        ],
      }),
    ).toEqual([
      '.title: shape',
      '.columns: shape',
      '.cards.0.title: required',
      '.cards.0.text: long',
      '.cards.0.link.label: required',
      '.cards.1.kicker: shape',
      '.cards.1.text: shape',
      '.cards.1.link: shape',
    ]);
  });

  it('keeps each block to what it can show', () => {
    expect(kindsOf({ ...news, feeds: [] })).toEqual(['.feeds: feeds']);
    expect(kindsOf({ ...news, feeds: [LETTER, LETTER] })).toEqual(['.feeds: tooMany']);
    expect(kindsOf({ ...news, feeds: ['boletin'] })).toEqual(['.feeds: shape']);
    expect(kindsOf({ ...news, count: 0 })).toEqual(['.count: shape']);
    expect(kindsOf({ ...news, count: HOME_LIMITS.count + 1 })).toEqual(['.count: shape']);
    expect(kindsOf({ ...news, columns: 1.5 })).toEqual(['.columns: shape']);
    expect(kindsOf({ ...news, look: 'mosaico' })).toEqual(['.look: shape']);
    expect(kindsOf({ ...news, order: 'azar' })).toEqual(['.order: shape']);
    expect(kindsOf({ type: 'quotes', title: '', columns: 1, quotes: [] })).toEqual([
      '.quotes: empty',
    ]);
    expect(
      kinds({
        blocks: [hero, ...Array.from({ length: HOME_LIMITS.blocks }, () => news)],
      }),
    ).toEqual(['blocks: tooMany']);
  });

  it('takes for a quote’s portrait and an outlet’s logo a picture of the site’s own, or none', () => {
    const own = `imagen:${PAUSE}`;
    const quote = (image: object) =>
      kindsOf({
        type: 'quotes',
        title: '',
        columns: 1,
        quotes: [{ text: 'Una frase', who: 'Persona de ejemplo', role: '', ...image }],
      });
    const outlet = (image: object) =>
      kindsOf({
        type: 'press',
        title: '',
        outlets: [{ name: 'Uno', url: 'https://example.org/a', ...image }],
      });
    expect(quote({})).toEqual([]);
    expect(quote({ image: own })).toEqual([]);
    expect(outlet({ image: own })).toEqual([]);
    for (const image of [PAUSE, 'https://example.org/foto.png', 'imagen:foto', '', null, 1]) {
      expect(quote({ image })).toEqual(['.quotes.0.image: shape']);
      expect(outlet({ image })).toEqual(['.outlets.0.image: shape']);
    }
  });

  it('takes a text’s Markdown as a page’s, without the block that needs an address', () => {
    const body = (markdown: string) => kindsOf({ type: 'text', title: '', body: markdown });
    expect(body(':::recuadro{titulo="Dato"}\nTexto\n:::')).toEqual([]);
    expect(body('<b>no</b>')).toEqual(['.body: markdown']);
    expect(body('::subpaginas')).toEqual(['.body: markdown']);
    expect(body(' ')).toEqual(['.body: required']);
  });
});

describe('photos behind other blocks', () => {
  const over = (block: HomeBlock) => ({ ...block, onPhotos: true }) as HomeBlock;

  it('may be behind the page’s title, which is still the first, and behind any others after it', () => {
    expect(kinds({ blocks: [photos, over(hero), over(news), events] })).toEqual([]);
    expect(kinds({ blocks: [hero, photos, photos, over(news)] })).toEqual([]);
    expect(kinds({ blocks: [{ ...photos, hidden: true }, over(hero)] })).toEqual([]);
    expect(kinds({ blocks: [photos, hero] })).toEqual(['blocks.0: shape', 'blocks.1: shape']);
    expect(kinds({ blocks: [photos, over(news), hero] })).toEqual([
      'blocks.1: shape',
      'blocks.2: shape',
    ]);
    expect(kinds({ blocks: [photos, over(hero), over(hero)] })).toEqual(['blocks.2: shape']);
  });

  it('are only behind what follows them without a break', () => {
    expect(kinds({ blocks: [over(hero)] })).toEqual(['blocks.0.onPhotos: shape']);
    expect(kinds({ blocks: [hero, photos, news, over(events)] })).toEqual([
      'blocks.3.onPhotos: shape',
    ]);
    expect(kindsOf({ ...news, onPhotos: 'sí' })).toEqual(['.onPhotos: shape']);
    expect(kindsOf({ ...photos, onPhotos: true })).toEqual([': shape']);
  });

  it('say which, what part of them is seen and for how long', () => {
    const one = (change: object) =>
      kindsOf({ ...photos, photos: [{ ...photos.photos[0], ...change }] });
    expect(one({ image: '' })).toEqual(['.photos.0.image: required']);
    expect(one({ image: undefined })).toEqual(['.photos.0.image: required']);
    expect(one({ image: 'https://example.org/a.jpg' })).toEqual(['.photos.0.image: shape']);
    // Whose each is, the picture says; a version from before may have it here (PLAN R122).
    expect(one({ credit: { label: 'Foto', page: DRAFT } })).toEqual([]);
    expect(one({ x: 101 })).toEqual(['.photos.0.x: shape']);
    expect(one({ y: -1 })).toEqual(['.photos.0.y: shape']);
    expect(kindsOf({ ...photos, photos: [] })).toEqual(['.photos: empty']);
    expect(
      kindsOf({
        ...photos,
        photos: Array.from({ length: HOME_LIMITS.photos + 1 }, () => photos.photos[1]),
      }),
    ).toEqual(['.photos: tooMany']);
    // Less than that can't be looked at (WCAG 2.2.2 asks for a way to stop them all the same).
    expect(kindsOf({ ...photos, seconds: PHOTO_SECONDS.least - 1 })).toEqual(['.seconds: shape']);
    expect(kindsOf({ ...photos, seconds: PHOTO_SECONDS.most + 1 })).toEqual(['.seconds: shape']);
  });

  it('go with the blocks over them, each in its place', () => {
    const bands = homeBands([hero, photos, over(news), over(events), news]);
    expect(
      bands.map((band) => [band.photos?.index, band.blocks.map(({ index }) => index)]),
    ).toEqual([
      [undefined, [0]],
      [1, [2, 3]],
      [undefined, [4]],
    ]);
  });

  it('leave the blocks over them on the page when they’re hidden, over nothing', () => {
    const hidden = { ...photos, hidden: true };
    expect(resolveHome({ blocks: [hidden, over(hero), over(news)] }, {}).blocks).toEqual([
      { ...hero, buttons: [] },
      news,
    ]);
    // Not over the photos before those, either.
    const { blocks } = resolveHome({ blocks: [hero, photos, over(news), hidden, over(news)] }, {});
    expect(blocks.map((block) => 'onPhotos' in block)).toEqual([false, false, true, false]);
  });
});

describe('resolveHome', () => {
  const pages = { [PAUSE]: '/pausa' };

  it('puts each page’s address in the place of its id', () => {
    const [first, cards] = resolveHome(home, pages).blocks;
    expect(first).toEqual({
      ...hero,
      buttons: [{ label: 'La pausa', href: '/pausa', highlighted: true }],
    });
    expect(cards).toMatchObject({
      cards: [{ link: { label: 'Lee más', href: '/pausa' } }, { link: null }],
    });
  });

  it('drops the links to pages the site doesn’t show, and a block that is only good for one', () => {
    const { blocks } = resolveHome(
      {
        blocks: [
          { ...hero, buttons: [{ label: 'Borrador', page: DRAFT }] } as HomeBlock,
          { ...news, link: { label: 'Borrador', page: DRAFT } } as HomeBlock,
          { type: 'letter', title: 'Alta', text: '', link: { label: 'Alta', page: DRAFT } },
          {
            type: 'stats',
            title: '',
            columns: 1,
            stats: [{ figure: '1', text: 'x', source: { label: 'Encuesta', page: DRAFT } }],
          },
        ],
      },
      pages,
    );
    expect(blocks).toEqual([
      { ...hero, buttons: [] },
      { ...news, link: null },
      expect.objectContaining({
        stats: [{ figure: '1', text: 'x', source: { label: 'Encuesta', href: null } }],
      }),
    ]);
    // An id that isn't a page's name of the object's own.
    expect(
      resolveHome({ blocks: [{ ...news, link: { label: 'x', page: 'toString' } }] }, pages).blocks,
    ).toEqual([{ ...news, link: null }]);
  });

  it('leaves out what is hidden', () => {
    expect(resolveHome({ blocks: [hero, { ...news, hidden: true }] }, pages).blocks).toHaveLength(
      1,
    );
  });
});

describe('feedsOf', () => {
  it('names each feed once, a hidden block’s too', () => {
    expect(feedsOf({ blocks: [hero, news, { ...events, hidden: true }, news] })).toEqual([
      LETTER,
      CALENDAR,
    ]);
  });
});
