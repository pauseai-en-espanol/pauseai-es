import { describe, expect, it } from 'vitest';

import type { HomeBlock, NewsBlock } from './home.js';

import {
  earlierOf,
  homeInWords,
  inWords,
  sayBlock,
  sayEntry,
  sayIcon,
  sayImage,
  textsOf,
  textsOfBlock,
} from './short-texts.js';

const url = 'https://ejemplo.test/uno';
const link = { label: 'Enlace', url };
const fromFeeds = {
  feeds: ['0190f8c4-0000-7000-8000-000000000001'],
  count: 3,
  look: 'grid',
  columns: 3,
  photo: true,
  feedLinks: true,
} satisfies Partial<NewsBlock>;

/** One of each, and what it says. */
const BLOCKS: [HomeBlock, string[]][] = [
  [{ type: 'photos', photos: [{ image: 'imagen:una', x: 50, y: 50 }], seconds: 7 }, []],
  [
    { type: 'hero', kicker: 'Antes', title: 'Título', lead: '', buttons: [link] },
    ['Antes', 'Título', 'Enlace'],
  ],
  [
    {
      type: 'cards',
      title: '',
      columns: 2,
      cards: [
        { kicker: '01', title: 'Una', text: 'Texto', link },
        { kicker: '', title: 'Dos', text: '', link: null },
      ],
    },
    ['01', 'Una', 'Texto', 'Enlace', 'Dos'],
  ],
  [
    {
      type: 'news',
      title: 'Noticias',
      ...fromFeeds,
      link: null,
      order: 'turns',
      date: true,
      summary: true,
    },
    ['Noticias'],
  ],
  [
    { type: 'events', title: 'Eventos', ...fromFeeds, link, empty: 'Ninguno' },
    ['Eventos', 'Ninguno', 'Enlace'],
  ],
  [
    {
      type: 'quotes',
      title: 'Lo dicen',
      columns: 1,
      quotes: [
        { text: 'Una cita', who: 'Persona de ejemplo', role: 'Su cargo', image: 'imagen:una' },
      ],
    },
    ['Lo dicen', 'Una cita', 'Persona de ejemplo', 'Su cargo'],
  ],
  [
    {
      type: 'stats',
      title: '',
      columns: 2,
      stats: [{ figure: '86 %', text: 'de la gente', source: { label: 'Encuesta, 2026' } }],
    },
    ['de la gente', 'Encuesta, 2026'],
  ],
  [
    { type: 'press', title: 'En la prensa', outlets: [{ name: 'El Diario de Ejemplo', url }] },
    ['En la prensa'],
  ],
  [{ type: 'letter', title: 'Boletín', text: 'Al día', link }, ['Boletín', 'Al día', 'Enlace']],
  [{ type: 'text', title: 'Más', body: 'Un **párrafo**.' }, ['Más', 'Un **párrafo**.']],
];

describe('what each thing says', () => {
  it.each(BLOCKS)(
    '$type: every word of it, and nothing that is the same in every language',
    (block, texts) => {
      expect(textsOf(block, sayBlock)).toEqual(texts);
      // With other words in their place, all the rest is as it was.
      const upper = sayBlock(block, (words) => `(${words})`);
      expect(textsOf(upper, sayBlock)).toEqual(texts.map((words) => `(${words})`));
      expect(sayBlock(upper, (words) => words.slice(1, -1))).toEqual(block);
    },
  );

  it('of the menu and the footer: each name, and what is said under one, once', () => {
    const group = {
      label: 'Más',
      links: [
        { label: 'Más', url, text: 'Lo demás' },
        { label: 'Dona', url },
      ],
    };
    expect(textsOf(group, sayEntry)).toEqual(['Más', 'Lo demás', 'Dona']);
    expect(textsOf({ label: 'Dona', url }, sayEntry)).toEqual(['Dona']);
  });

  it('of an icon, unless it’s a brand; of a picture, unless it only decorates', () => {
    expect(textsOf({ icon: 'solid/envelope', label: 'Correo', url }, sayIcon)).toEqual(['Correo']);
    expect(textsOf({ icon: 'brands/tiktok', label: 'TikTok', url }, sayIcon)).toEqual([]);
    expect(textsOf({ alt: 'Una pancarta' }, sayImage)).toEqual(['Una pancarta']);
    expect(textsOf({ alt: '' }, sayImage)).toEqual([]);
  });
});

describe('a thing in another language', () => {
  const group = { label: 'Más', links: [{ label: 'Dona', url }] };

  it('is in it once all it says is, and until then whole in Spanish, which it says', () => {
    expect(inWords(group, sayEntry, new Map([['Más', 'Més']]))).toEqual({
      ...group,
      language: 'es',
    });
    expect(
      inWords(
        group,
        sayEntry,
        new Map([
          ['Más', 'Més'],
          ['Dona', 'Fes una donació'],
        ]),
      ),
    ).toEqual({ label: 'Més', links: [{ label: 'Fes una donació', url }] });
  });

  it('with nothing to say, is in every one', () => {
    expect(inWords({ alt: '' }, sayImage, new Map())).toEqual({ alt: '' });
  });
});

describe('the home page in another language', () => {
  const news = BLOCKS.flatMap(([block]) => (block.type === 'news' ? [block] : []));
  const feeds = [
    { id: fromFeeds.feeds[0] ?? '', name: 'Boletín' },
    { id: 'otra', name: 'Vídeos' },
  ];
  const shown = news.map((block) => ({ ...block, link: null }));

  it('asks for the names of the feeds whose news it has, which are over each', () => {
    expect(news.map((block) => textsOfBlock(block, feeds))).toEqual([['Noticias', 'Boletín']]);
    expect(
      BLOCKS.filter(([{ type }]) => type === 'events').map(([block]) => textsOfBlock(block, feeds)),
    ).toEqual([['Eventos', 'Ninguno', 'Enlace']]);
  });

  it('has its news in it once their feeds’ names are', () => {
    const said = new Map([['Noticias', 'Notícies']]);
    expect(homeInWords(shown, feeds, said).blocks).toEqual(
      shown.map((block) => ({ ...block, language: 'es' })),
    );
    expect(homeInWords(shown, feeds, said.set('Boletín', 'Butlletí'))).toEqual({
      blocks: shown.map((block) => ({ ...block, title: 'Notícies' })),
      feeds: [{ ...feeds[0], name: 'Butlletí' }, feeds[1]],
    });
  });
});

describe('what a text was before it changed', () => {
  const before = [
    'Pedimos una pausa internacional en el desarrollo de la IA',
    'Dona',
    'Conoce los riesgos',
  ];

  it('is the one it shares most of its words with', () => {
    expect(
      earlierOf('Pedimos una pausa, internacional, en el desarrollo de la IA más potente', before),
    ).toBe(before[0]);
    expect(earlierOf('DONA', before)).toBe('Dona');
  });

  it('is none when it’s another text', () => {
    expect(earlierOf('Tú puedes ayudar', before)).toBeUndefined();
    expect(earlierOf('…', before)).toBeUndefined();
  });
});
