import type { SiteLanguage } from '@backoffice/domain/languages';
import type { ShownNavigation } from '@backoffice/domain/navigation';

import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ListedPage, PublishedPage } from '@/backoffice/client';

const client = vi.hoisted(() => ({
  publishedPage: vi.fn<(path: string) => Promise<unknown>>(),
  publishedPages: vi.fn<() => Promise<unknown[]>>(),
  siteLanguages: vi.fn<() => Promise<string[]>>(async () => ['ca']),
  siteNavigation: vi.fn<() => Promise<unknown>>(),
  siteTexts: vi.fn<() => Promise<ReadonlyMap<string, string>>>(),
  wordStems: vi.fn<(language: string, words: readonly string[]) => Promise<(string | null)[]>>(
    async (_, words) => words.map(() => null),
  ),
}));
vi.mock('@/backoffice/client', () => client);

const { prepareSearch, searchSite, sectionsIn } = await import('./search');
const { quickSearch } = await import('./quick');
const { wordsIn } = await import('@/i18n');

type Page = ListedPage & Pick<PublishedPage, 'body'>;
const page = (path: string, title: string, body = '', more: Partial<Page> = {}): Page => ({
  path,
  title,
  body,
  language: 'es',
  originalPath: null,
  description: null,
  theme: null,
  position: null,
  claim: null,
  answer: null,
  keywords: null,
  hasMore: true,
  publishedAt: '2026-12-13T10:00:00Z',
  findable: true,
  cover: null,
  ...more,
});
const RISKS = page('/riesgos', 'Riesgos', '::subpaginas');
const WORK = page('/riesgos/empleo', 'Empleo', 'Qué pasa con el trabajo.');
const FAQ = page('/dudas', 'Dudas', '::subpaginas{como="preguntas"}');
const SWITCH = page('/dudas/apagarla', '¿Y si la apagamos?', '', {
  claim: 'Se desenchufa y ya está.',
  answer: 'No basta con el trabajo de una persona, ni con su trabajo.',
  keywords: 'interruptor',
  theme: 'Control',
});
const PAUSE = page(
  '/pausa',
  'La pausa',
  'Antes.\n\n## Qué pedimos\n\nUn tratado sobre el trabajo.',
);

const NAVIGATION: ShownNavigation = {
  menu: [
    { label: 'Dona', href: 'https://example.org/donate', text: 'Ayuda a pagar los gastos' },
    { label: 'Más', links: [{ label: 'La pausa', href: '/pausa', text: 'Por qué frenar' }] },
  ],
  footer: {
    columns: [
      { label: 'Más', links: [{ label: 'Haz un donativo', href: 'https://example.org/donate' }] },
    ],
  },
  icons: [{ icon: 'brands/telegram', label: 'Telegram', url: 'https://t.example.org' }],
} as unknown as ShownNavigation;

const withPages = (...pages: Page[]) => {
  client.publishedPages.mockResolvedValue(pages);
  client.publishedPage.mockImplementation(async (path) => pages.find((one) => one.path === path));
};
const search = async (query: string, language: SiteLanguage = 'es') =>
  (await searchSite(query, language, 190))?.groups.map((group) => [
    group.key,
    ...group.hits.map(({ of }) => ('path' in of ? of.path : of.href)),
  ]);

describe('the search of the whole site (content spec §6)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(globalThis, { siteSearched: undefined, siteWords: undefined });
    client.siteNavigation.mockResolvedValue(NAVIGATION);
    client.siteTexts.mockResolvedValue(new Map());
    withPages(RISKS, WORK, FAQ, SWITCH, PAUSE);
  });

  it('gives what it finds by sections, in the order of the best of each', async () => {
    expect(await search('empleo')).toEqual([['riesgos', '/riesgos/empleo']]);
    expect(await search('trabajo')).toEqual([
      ['dudas', '/dudas/apagarla'],
      ['riesgos', '/riesgos/empleo'],
      ['paginas', '/pausa'],
    ]);
    expect(await search('pausa')).toEqual([['paginas', '/pausa']]);
    expect((await searchSite('trabajo', 'es', 190))?.total).toBe(3);
  });

  it('knows how each section shows its pages', async () => {
    const found = await searchSite('trabajo', 'es', 190);
    expect(
      found?.groups.map((group) => (group.kind === 'section' ? group.view : group.kind)),
    ).toEqual(['questions', 'cards', 'pages']);
  });

  it('finds a page by how it’s said, its theme, its search words and what the menu calls it', async () => {
    for (const query of ['desenchufa', 'control', 'interruptor', 'persona']) {
      expect(await search(query), query).toEqual([['dudas', '/dudas/apagarla']]);
    }
    expect(await search('frenar')).toEqual([['paginas', '/pausa']]);
  });

  it('finds the links to other sites of the menu, the footer and the icons, once each', async () => {
    expect(await search('dona')).toEqual([['enlaces', 'https://example.org/donate']]);
    expect(await search('gastos')).toEqual([['enlaces', 'https://example.org/donate']]);
    expect(await search('donativo')).toEqual([['enlaces', 'https://example.org/donate']]);
    expect(await search('telegram')).toEqual([['enlaces', 'https://t.example.org']]);
  });

  it('leaves out a page that isn’t to be found, but not those of its section', async () => {
    withPages({ ...RISKS, findable: false }, WORK, { ...PAUSE, findable: false });
    expect(await search('pausa')).toEqual([]);
    expect(await search('riesgos')).toEqual([]);
    expect(await search('empleo')).toEqual([['riesgos', '/riesgos/empleo']]);
  });

  it('finds another word of its family, as the dictionary has them', async () => {
    client.wordStems.mockImplementation(async (_, words) =>
      words.map((word) => (word.startsWith('trat') ? 'trat' : null)),
    );
    expect(await search('tratamos')).toEqual([['paginas', '/pausa']]);
  });

  it('goes on without the dictionary', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    client.wordStems.mockRejectedValue(new Error('fetch failed'));
    expect(await search('empleo')).toEqual([['riesgos', '/riesgos/empleo']]);
    expect(await search('tratamos')).toEqual([]);
  });

  it('has nothing to look for in nothing, nor in a letter alone', async () => {
    for (const query of ['', '  ', '¿?', 'a', 'x']) {
      expect(await searchSite(query, 'es', 190), query).toBeUndefined();
    }
    expect(await search('ia')).toEqual([]);
  });

  it('looks at no more of it than anyone would type', async () => {
    expect(await search(`${'x'.repeat(100)} empleo`)).toEqual([]);
    expect(await search('tres cuatro cinco seis siete ocho nueve diez empleo')).toEqual([]);
  });

  it('reads each page’s text once, until it’s published again', async () => {
    await prepareSearch();
    client.publishedPage.mockClear();
    await search('empleo');
    expect(client.publishedPage).not.toHaveBeenCalled();

    withPages(RISKS, { ...WORK, body: 'El despido.', publishedAt: '2026-12-14T10:00:00Z' });
    await prepareSearch();
    expect(await search('despido')).toEqual([['riesgos', '/riesgos/empleo']]);
    expect(await search('trabajo')).toEqual([]);
    const store = globalThis as { siteSearched?: Map<string, unknown> };
    expect([...(store.siteSearched?.keys() ?? [])]).toEqual([
      '/riesgos 2026-12-13T10:00:00Z',
      '/riesgos/empleo 2026-12-14T10:00:00Z',
    ]);
  });

  it('lets the site start without it', async () => {
    const said = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    client.publishedPages.mockRejectedValue(new Error('fetch failed'));
    await expect(prepareSearch()).resolves.toBeUndefined();
    expect(said).toHaveBeenCalledOnce();
  });

  describe('in another language', () => {
    const FEINA = page('/ca/riscos/feina', 'La feina', 'Què passa amb la feina.', {
      language: 'ca',
      originalPath: '/riesgos/empleo',
    });

    it('finds what is translated in its words, and the rest in Spanish', async () => {
      withPages(RISKS, WORK, PAUSE, FEINA);
      expect(await search('feina', 'ca')).toEqual([['riesgos', '/ca/riscos/feina']]);
      expect(await search('empleo', 'ca')).toEqual([]);
      expect(await search('tratado', 'ca')).toEqual([['paginas', '/pausa']]);
      expect(await search('feina')).toEqual([]);
    });

    it('asks each language’s dictionary about its own words', async () => {
      withPages(RISKS, WORK, PAUSE, FEINA);
      await search('feina', 'ca');
      const asked = (language: string) =>
        client.wordStems.mock.calls.flatMap(([one, words]) => (one === language ? words : []));
      expect(asked('ca')).toContain('passa');
      expect(asked('ca')).not.toContain('tratado');
      expect(asked('es')).toContain('tratado');
      expect(asked('es')).not.toContain('passa');
    });

    it('says a link of the menu in it, once it’s translated', async () => {
      client.siteTexts.mockResolvedValue(
        new Map([
          ['Dona', 'Fes un donatiu'],
          ['Ayuda a pagar los gastos', 'Ajuda a pagar les despeses'],
        ]),
      );
      expect(await search('despeses', 'ca')).toEqual([['enlaces', 'https://example.org/donate']]);
    });
  });

  it('offers whoever finds nothing the sections with something in them', async () => {
    withPages(RISKS, WORK, FAQ, PAUSE);
    expect((await sectionsIn('es')).map(({ path }) => path)).toEqual(['/riesgos']);
  });

  it('shows, while it’s typed, three of each section’s, and how many there are', async () => {
    const more = ['uno', 'dos', 'tres', 'cuatro'].map((name) =>
      page(`/riesgos/${name}`, `Empleo ${name}`),
    );
    withPages(RISKS, FAQ, ...more, { ...SWITCH, keywords: 'empleo' });
    const quick = await quickSearch('empleo', 'es', wordsIn('es'));
    expect(quick?.total).toBe(5);
    expect(quick?.groups.map(({ title, hits }) => [title, hits.length])).toEqual([
      ['Riesgos', 3],
      ['Dudas', 1],
    ]);
    // What a page says of itself, where the word is only in its title or beside it.
    expect(quick?.groups[1]?.hits[0]?.text).toEqual([
      { text: 'Se desenchufa y ya está.', isHit: false },
    ]);
  });
});
