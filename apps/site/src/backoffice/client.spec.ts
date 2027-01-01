import { SITE_TOKEN_HEADER } from '@backoffice/domain/site';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const askedAgainSoon = vi.hoisted(() => vi.fn(async () => null));
vi.mock('next/cache', () => ({
  unstable_cache: (run: () => Promise<unknown>, [key]: string[]) =>
    key === 'ask-again-soon' ? askedAgainSoon : run,
}));

const {
  BackofficeError,
  feedPicture,
  publishedPage,
  publishedPages,
  readEverything,
  redirectFrom,
  siteHome,
  siteImage,
  siteLanguages,
  siteTexts,
  siteNavigation,
  siteNotice,
  wordStems,
} = await import('./client');
const { forgetPicturesBut, keptPicture } = await import('./kept-pictures');

const TOKEN = 'a-site-token-of-more-than-thirty-two-characters';
const PAGE = {
  path: '/pausa',
  title: '¿Por qué pausar la IA avanzada?',
  description: null,
  descriptionShown: true,
  authorship: { written: 'people', translated: 'ai' },
  body: 'Texto.',
  theme: null,
  claim: null,
  answer: null,
  sources: null,
  publishedAt: '2026-12-13T10:00:00+01:00',
  cover: {
    id: '0193b3c2-0000-7000-8000-00000000000a',
    alt: 'Otra',
    width: 1600,
    height: 840,
    credit: null,
    x: 50,
    y: 27,
  },
  language: 'es',
  originalPath: null,
  isBehind: false,
  findable: true,
  images: [
    {
      id: '0193b3c2-0000-7000-8000-000000000009',
      alt: 'Una',
      width: 1200,
      height: 800,
      credit: { text: 'Foto: Persona de ejemplo', url: null },
    },
  ],
};
const QUESTION = {
  language: 'es',
  originalPath: null,
  path: '/dudas/apagarla',
  title: '¿Bastaría con apagarla?',
  description: null,
  theme: 'Control',
  position: 2,
  claim: 'Se desenchufa y ya está.',
  answer: 'No basta.',
  keywords: 'interruptor',
  hasMore: false,
  publishedAt: '2026-12-13T10:00:00+01:00',
  findable: true,
  cover: null,
};
/** The page in the list, without what only its own address says. */
const {
  body: _,
  descriptionShown: __,
  sources: ___,
  images: ____,
  authorship: _____,
  isBehind: ______,
  ...SAME
} = PAGE;
const LISTED = { ...SAME, position: null, keywords: null, hasMore: true };

/** The page's picture and its cover, in each of their widths. */
const PICTURES = [
  ...[480, 960, 1200].map((width) => `/site/images/${PAGE.images[0]?.id}/${width}`),
  ...[480, 960, 1600].map((width) => `/site/images/${PAGE.cover.id}/${width}`),
];
const PICTURE = /^\/site\/(?:images|pictures)\//u;

const answer = (status: number, body?: unknown) =>
  vi.fn(async () => new Response(body === undefined ? null : JSON.stringify(body), { status }));

describe('what the database’s dictionary makes of some words (content spec §6)', () => {
  beforeEach(() => {
    vi.stubEnv('BACKOFFICE_URL', 'http://api.example.test:3004');
    vi.stubEnv('SITE_TOKEN', TOKEN);
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('is asked in the body, which no log has, and kept nowhere', async () => {
    const fetch = answer(200, { stems: ['regul', null] });
    vi.stubGlobal('fetch', fetch);
    expect(await wordStems('ca', ['regulació', 'la'])).toEqual(['regul', null]);
    const [url, init] = fetch.mock.calls[0] as unknown as [URL, RequestInit & { next?: unknown }];
    expect(String(url)).toBe('http://api.example.test:3004/site/stems');
    expect(init).toMatchObject({
      method: 'POST',
      cache: 'no-store',
      headers: { [SITE_TOKEN_HEADER]: TOKEN, 'content-type': 'application/json' },
      body: JSON.stringify({ language: 'ca', words: ['regulació', 'la'] }),
    });
    expect(init.next).toBeUndefined();
  });

  it('is an error from a backoffice of before it, or that answers about other words', async () => {
    vi.stubGlobal('fetch', answer(404, { error: 'notFound' }));
    await expect(wordStems('es', ['pausa'])).rejects.toThrow(BackofficeError);
    vi.stubGlobal('fetch', answer(200, { stems: ['paus', 'otr'] }));
    await expect(wordStems('es', ['pausa'])).rejects.toThrow(BackofficeError);
  });

  it('is nothing for no words, without asking', async () => {
    const fetch = answer(200);
    vi.stubGlobal('fetch', fetch);
    expect(await wordStems('es', [])).toEqual([]);
    expect(fetch).not.toHaveBeenCalled();
  });
});

describe('the backoffice’s site routes (content spec §6)', () => {
  beforeEach(() => {
    vi.stubEnv('BACKOFFICE_URL', 'http://api.example.test:3004');
    vi.stubEnv('SITE_TOKEN', TOKEN);
    forgetPicturesBut([]);
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    askedAgainSoon.mockClear();
    (globalThis as { siteKeptAnswers?: unknown }).siteKeptAnswers = undefined;
  });

  it('reads a page with the shared secret, cached under the backoffice’s tag for its address', async () => {
    const fetch = answer(200, PAGE);
    vi.stubGlobal('fetch', fetch);
    expect(await publishedPage('/pausa')).toEqual(PAGE);
    const [url, init] = fetch.mock.calls[0] as unknown as [URL, RequestInit & { next: unknown }];
    expect(String(url)).toBe('http://api.example.test:3004/site/page?path=%2Fpausa');
    expect(init.headers).toMatchObject({ [SITE_TOKEN_HEADER]: TOKEN });
    expect(init.redirect).toBe('error');
    expect(init.next).toEqual({ tags: ['content:/pausa'], revalidate: 3600 });
  });

  it('reads one in another language, dropped too when any original changes, and which languages there are', async () => {
    const catalan = {
      ...PAGE,
      path: '/ca/pausa',
      language: 'ca',
      originalPath: '/pausa',
      isBehind: true,
    };
    const fetch = answer(200, catalan);
    vi.stubGlobal('fetch', fetch);
    expect(await publishedPage('/ca/pausa')).toEqual(catalan);
    const [, init] = fetch.mock.calls[0] as unknown as [URL, { next: unknown }];
    expect(init.next).toEqual({ tags: ['content:/ca/pausa', 'translations'], revalidate: 3600 });

    const languages = answer(200, { languages: ['ca', 'eu'] });
    vi.stubGlobal('fetch', languages);
    expect(await siteLanguages()).toEqual(['ca', 'eu']);
    const [, asked] = languages.mock.calls[0] as unknown as [URL, { next: unknown }];
    expect(asked.next).toEqual({ tags: ['languages'], revalidate: 3600 });
    // From a backoffice of before them.
    vi.stubGlobal('fetch', answer(404));
    expect(await siteLanguages()).toEqual([]);
  });

  it('reads what it says besides its pages in another language, dropped with the translations', async () => {
    const fetch = answer(200, { texts: [{ spanish: 'Dona', text: 'Fes una donació' }] });
    vi.stubGlobal('fetch', fetch);
    expect([...(await siteTexts('ca'))]).toEqual([['Dona', 'Fes una donació']]);
    const [url, init] = fetch.mock.calls[0] as unknown as [URL, { next: unknown }];
    expect(`${url.pathname}${url.search}`).toBe('/site/texts?language=ca');
    expect(init.next).toEqual({ tags: ['translations'], revalidate: 3600 });
    // Said in Spanish while the backoffice is one of before them, or doesn't answer.
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    for (const status of [404, 503]) {
      vi.stubGlobal('fetch', answer(status));
      expect((await siteTexts('ca')).size, String(status)).toBe(0);
    }
  });

  it('takes a 404 as nothing published, and refuses an answer that isn’t what the site reads', async () => {
    vi.stubGlobal('fetch', answer(404, { error: 'notFound' }));
    expect(await publishedPage('/no-existe')).toBeUndefined();
    vi.stubGlobal('fetch', answer(200, { ...PAGE, body: 3 }));
    await expect(publishedPage('/pausa')).rejects.toBeInstanceOf(BackofficeError);
    vi.stubGlobal('fetch', answer(200, { ...PAGE, path: 'javascript:alert(1)' }));
    await expect(publishedPage('/pausa')).rejects.toBeInstanceOf(BackofficeError);
  });

  it('fails, never guessing, when the backoffice errs or the site isn’t configured', async () => {
    vi.stubGlobal('fetch', answer(500, { error: 'unexpected' }));
    await expect(publishedPages()).rejects.toThrow('answered 500 for /site/pages');
    vi.stubEnv('SITE_TOKEN', '');
    await expect(publishedPages()).rejects.toThrow('BACKOFFICE_URL and SITE_TOKEN');
  });

  it('reads the list of pages, dropped when any is published or withdrawn', async () => {
    const fetch = answer(200, { pages: [LISTED, QUESTION] });
    vi.stubGlobal('fetch', fetch);
    expect(await publishedPages()).toEqual([LISTED, QUESTION]);
    const [url, init] = fetch.mock.calls[0] as unknown as [URL, { next: unknown }];
    expect(url.pathname).toBe('/site/pages');
    expect(init.next).toEqual({ tags: ['pages'], revalidate: 3600 });
  });

  it('finds where an old address leads', async () => {
    vi.stubGlobal('fetch', answer(200, { redirects: [{ from: '/antigua', to: '/pausa' }] }));
    expect(await redirectFrom('/antigua')).toBe('/pausa');
    expect(await redirectFrom('/otra')).toBeUndefined();
  });

  describe('when the backoffice stops answering', () => {
    const down = () => {
      vi.spyOn(console, 'error').mockImplementation(() => undefined);
      vi.stubGlobal(
        'fetch',
        vi.fn(async () => {
          throw new TypeError('fetch failed');
        }),
      );
    };

    it('goes on showing what it read last, and asks again soon', async () => {
      vi.stubGlobal('fetch', answer(200, PAGE));
      await publishedPage('/pausa');
      expect(askedAgainSoon).not.toHaveBeenCalled();
      down();
      expect(await publishedPage('/pausa')).toEqual(PAGE);
      expect(askedAgainSoon).toHaveBeenCalledOnce();
      vi.stubGlobal('fetch', answer(503));
      expect(await publishedPage('/pausa')).toEqual(PAGE);
    });

    it('never brings back what was withdrawn, and fails for what it never read', async () => {
      vi.stubGlobal('fetch', answer(200, PAGE));
      await publishedPage('/pausa');
      vi.stubGlobal('fetch', answer(404, { error: 'notFound' }));
      expect(await publishedPage('/pausa')).toBeUndefined();
      down();
      await expect(publishedPage('/pausa')).rejects.toThrow('fetch failed');
      await expect(publishedPage('/otra')).rejects.toThrow('fetch failed');
    });

    it('draws a page with no menu and no notice, and a home page with the site’s name, rather than none at all', async () => {
      down();
      expect(await siteNavigation()).toEqual({
        menu: [],
        footer: { columns: [] },
        icons: [],
      });
      expect(await siteNotice()).toBeUndefined();
      expect(await siteHome()).toMatchObject({
        blocks: [{ type: 'hero', title: 'PauseAI España' }],
        feeds: [],
        images: [],
        title: 'PauseAI España',
      });
      expect(askedAgainSoon).toHaveBeenCalledTimes(3);
    });
  });

  it('reads the published menu, leaving out a channel it has no icon for; none before the first', async () => {
    vi.stubGlobal('fetch', answer(200, { navigation: null }));
    expect((await siteNavigation()).menu).toEqual([]);
    const shown = {
      menu: [
        { label: 'La pausa', href: '/pausa', highlighted: false },
        {
          label: 'Actúa',
          links: [
            { label: 'Dona', href: 'https://example.org/dona', highlighted: false, text: 'Aquí' },
            { label: 'La pausa', href: '/pausa', highlighted: false },
          ],
          highlighted: true,
        },
      ],
      footer: { columns: [] },
      icons: [
        { icon: 'brands/x-twitter', label: 'X', url: 'https://example.org/x' },
        { icon: 'solid/phone', label: 'Teléfono', url: 'tel:+34900000000' },
      ],
    };
    vi.stubGlobal(
      'fetch',
      // What a site of before the icons reads goes with it, unread.
      answer(200, {
        navigation: { ...shown, footer: { ...shown.footer, button: null }, channels: [] },
      }),
    );
    expect(await siteNavigation()).toEqual(shown);
  });

  it('asks past the cache for an answer it can’t read, which an older backoffice gave', async () => {
    const icons = [{ icon: 'solid/phone', label: 'Teléfono', url: 'tel:+34900000000' }];
    const old = { menu: [], footer: { columns: [], button: null }, channels: [] };
    // Next.js goes on giving what it cached, unless told not to.
    const fetch = vi.fn(async (_: URL, init: RequestInit) =>
      Response.json({ navigation: init.cache === 'no-store' ? { ...old, icons } : old }),
    );
    vi.stubGlobal('fetch', fetch);
    expect((await siteNavigation()).icons).toEqual(icons);
    expect(fetch.mock.calls.map(([, { cache }]) => cache)).toEqual([undefined, 'no-store']);
    expect(askedAgainSoon).not.toHaveBeenCalled();
  });

  it('asks only once when the backoffice errs', async () => {
    const fetch = answer(500, { error: 'unexpected' });
    vi.stubGlobal('fetch', fetch);
    await expect(publishedPages()).rejects.toThrow('answered 500');
    expect(fetch).toHaveBeenCalledOnce();
  });

  it('takes no menu whose links aren’t addresses', async () => {
    const link = { label: 'Mal', href: 'javascript:alert(1)', highlighted: false };
    vi.stubGlobal(
      'fetch',
      answer(200, {
        navigation: { menu: [link], footer: { columns: [] }, icons: [] },
      }),
    );
    expect(JSON.stringify(await siteNavigation())).not.toContain('javascript:');
  });

  it('asks for the notice each minute, since it comes and goes by the clock', async () => {
    const notice = {
      id: '0190f8c4-0000-7000-8000-000000000001',
      text: 'Protesta de ejemplo',
      href: null,
    };
    const fetch = answer(200, { notice });
    vi.stubGlobal('fetch', fetch);
    expect(await siteNotice()).toEqual(notice);
    const [, init] = fetch.mock.calls[0] as unknown as [URL, { next: unknown }];
    expect(init.next).toEqual({ tags: ['notice'], revalidate: 60 });
  });

  it('shows a page whose making is said in a way it doesn’t know, without that', async () => {
    const later = { ...PAGE, authorship: { ...PAGE.authorship, written: 'nobody' } };
    vi.stubGlobal('fetch', answer(200, later));
    expect((await publishedPage('/pausa'))?.authorship).toEqual({
      ...PAGE.authorship,
      written: null,
    });
  });

  it('reads all the site shows before its first visitor', async () => {
    const asked: string[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: URL) => {
        const at = `${url.pathname}${url.search}`;
        asked.push(at);
        const said: Record<string, unknown> = {
          '/site/pages': { pages: [LISTED, QUESTION] },
          '/site/home': { home: null },
          '/site/navigation': { navigation: null },
          '/site/notice': { notice: null },
          '/site/redirects': { redirects: [] },
          '/site/languages': { languages: ['ca'] },
          '/site/texts?language=ca': { texts: [] },
          '/site/page?path=%2Fpausa': PAGE,
          '/site/page?path=%2Fdudas%2Fapagarla': {
            ...PAGE,
            path: QUESTION.path,
            theme: 'Control',
            answer: 'No basta.',
          },
        };
        return PICTURE.test(at) ? new Response(at) : Response.json(said[at]);
      }),
    );
    await readEverything();
    expect(new Set(asked)).toEqual(
      new Set([
        '/site/pages',
        '/site/home',
        '/site/navigation',
        '/site/notice',
        '/site/redirects',
        '/site/languages',
        // In each language it's offered in, and no other.
        '/site/texts?language=ca',
        '/site/page?path=%2Fpausa',
        '/site/page?path=%2Fdudas%2Fapagarla',
        // The picture in the page and its cover, in each width.
        ...PICTURES,
      ]),
    );
    // Each once, though both pages have the same ones.
    expect(asked.filter((at) => PICTURE.test(at))).toHaveLength(PICTURES.length);
  });

  describe('while the backoffice doesn’t answer', () => {
    /** A site of one page, whose pictures the backoffice answers for as `picture` says. */
    const backoffice = (
      picture: (path: string) => Response,
      { page = PAGE, isLeaving = false } = {},
    ) => {
      let notices = 0;
      return vi.fn(async (url: URL) => {
        const said: Record<string, unknown> = {
          '/site/pages': { pages: [LISTED] },
          '/site/home': { home: null },
          '/site/navigation': { navigation: null },
          '/site/redirects': { redirects: [] },
          '/site/languages': { languages: ['ca'] },
          '/site/texts?language=ca': { texts: [] },
          '/site/page?path=%2Fpausa': page,
        };
        const at = `${url.pathname}${url.search}`;
        if (at === '/site/notice') {
          // One that goes away once its texts are read, before its pictures are.
          notices += 1;
          return Response.json({ notice: null }, { status: isLeaving && notices > 1 ? 503 : 200 });
        }
        return PICTURE.test(at) ? picture(at) : Response.json(said[at]);
      });
    };
    const [ID = '', WIDTH = ''] = (PICTURES[0] ?? '').split('/').slice(-2);
    const textOf = (file: ArrayBuffer | undefined) => file && new TextDecoder().decode(file);

    beforeEach(() => void vi.spyOn(console, 'error').mockImplementation(() => undefined));

    it('shows the copy of a picture it has, however it fails, and fails for one it hasn’t', async () => {
      vi.stubGlobal(
        'fetch',
        backoffice((path) => new Response(path)),
      );
      await readEverything();
      for (const away of [
        answer(503),
        vi.fn(async () => {
          throw new TypeError('fetch failed');
        }),
      ]) {
        vi.stubGlobal('fetch', away);
        expect(textOf(await siteImage(ID, WIDTH))).toBe(`/site/images/${ID}/${WIDTH}`);
        // Again, as whole as the first time.
        expect(textOf(await siteImage(ID, WIDTH))).toBe(`/site/images/${ID}/${WIDTH}`);
        await expect(siteImage('otro-id', '960')).rejects.toThrow();
      }
      vi.stubGlobal('fetch', answer(503));
      await expect(feedPicture('un-id', '0123456789abcdef')).rejects.toThrow(BackofficeError);
    });

    it('doesn’t wait long for the backoffice when there’s a copy', async () => {
      const timeout = vi.spyOn(AbortSignal, 'timeout');
      vi.stubGlobal(
        'fetch',
        backoffice((path) => new Response(path)),
      );
      await siteImage(ID, WIDTH);
      await siteImage(ID, WIDTH);
      expect(timeout.mock.calls).toEqual([[10_000], [2_000]]);
      timeout.mockRestore();
    });

    it('has no copy of a picture taken down, in any width, from its answer or from what is shown', async () => {
      vi.stubGlobal(
        'fetch',
        backoffice((path) => new Response(path)),
      );
      await readEverything();
      expect(PICTURES.filter((path) => keptPicture(path))).toEqual(PICTURES);
      vi.stubGlobal('fetch', answer(404));
      expect(await siteImage(ID, WIDTH)).toBeUndefined();
      expect(PICTURES.filter((path) => keptPicture(path)?.byteLength && path.includes(ID))).toEqual(
        [],
      );

      // The page without its picture, and nobody has asked for it since.
      vi.stubGlobal(
        'fetch',
        backoffice((path) => new Response(path)),
      );
      await readEverything();
      const fetch = backoffice((path) => new Response(path), { page: { ...PAGE, images: [] } });
      vi.stubGlobal('fetch', fetch);
      await readEverything();
      expect(PICTURES.filter((path) => keptPicture(path))).toEqual(
        PICTURES.filter((path) => !path.includes(ID)),
      );
      // The rest had their copy already.
      expect(fetch.mock.calls.filter(([url]) => PICTURE.test(url.pathname))).toEqual([]);
    });

    it('isn’t ready until it has the pictures, but one that can’t be read doesn’t hold it', async () => {
      const broken = (path: string) =>
        new Response(path, { status: path === PICTURES[0] ? 500 : 200 });
      vi.stubGlobal('fetch', backoffice(broken, { isLeaving: true }));
      await expect(readEverything()).rejects.toThrow(BackofficeError);
      vi.stubGlobal('fetch', backoffice(broken));
      await readEverything();
      expect(PICTURES.filter((path) => keptPicture(path))).toEqual(PICTURES.slice(1));
    });
  });

  it('isn’t ready while the backoffice is one from before the home page was its own', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async ({ pathname }: URL) =>
        pathname === '/site/home'
          ? new Response(null, { status: 404 })
          : Response.json({
              pages: [],
              navigation: null,
              notice: null,
              redirects: [],
              languages: [],
            }),
      ),
    );
    await expect(readEverything()).rejects.toThrow('doesn’t have the home page yet');
  });

  it('isn’t ready while the backoffice is one from when pages were of several kinds', async () => {
    vi.stubGlobal('fetch', answer(404));
    await expect(readEverything()).rejects.toThrow('doesn’t have the list of pages yet');
  });

  describe('the home page (content spec §3c)', () => {
    const FEED = '0190f8c4-0000-7000-8000-000000000801';
    const HOME = {
      blocks: [
        {
          type: 'hero',
          kicker: '',
          title: 'Título de prueba',
          lead: 'Texto de prueba.',
          buttons: [{ label: 'Únete', href: '/inscripcion', highlighted: true }],
        },
        {
          type: 'news',
          title: '',
          feeds: [FEED],
          count: 3,
          look: 'carousel',
          columns: 3,
          photo: true,
          feedLinks: true,
          link: null,
          order: 'turns',
          date: true,
          summary: false,
        },
        {
          type: 'stats',
          people: true,
          title: '',
          columns: 2,
          stats: [{ figure: '1 %', text: 'de prueba', source: { label: 'Prueba', href: null } }],
        },
      ],
      feeds: [
        {
          id: FEED,
          kind: 'rss',
          name: 'Fuente de ejemplo',
          url: 'https://blog.ejemplo.test',
          items: [
            {
              id: '0190f8c4-0000-7000-8000-000000000811',
              title: 'Entrada',
              url: 'https://blog.ejemplo.test/1',
              summary: null,
              at: '2026-12-01T10:00:00+00:00',
              endsAt: null,
              place: null,
              image: '0123456789abcdef',
            },
          ],
        },
      ],
    };

    it('reads it whole, under its own tag, with the title and the text it’s shared by', async () => {
      const fetch = answer(200, { home: HOME });
      vi.stubGlobal('fetch', fetch);
      expect(await siteHome()).toEqual({
        ...HOME,
        images: [],
        title: 'Título de prueba',
        lead: 'Texto de prueba.',
      });
      const [url, init] = fetch.mock.calls[0] as unknown as [URL, { next: unknown }];
      expect(String(url)).toBe('http://api.example.test:3004/site/home');
      expect(init.next).toEqual({ tags: ['home'], revalidate: 3600 });
    });

    it('reads photos and what is over them, the page’s title too', async () => {
      const photo = { image: `imagen:${FEED}`, x: 50, y: 0 };
      const blocks = [
        { type: 'photos', photos: [photo], seconds: 7 },
        ...HOME.blocks.map((block) => ({ ...block, onPhotos: true })),
      ];
      vi.stubGlobal('fetch', answer(200, { home: { ...HOME, blocks } }));
      expect(await siteHome()).toMatchObject({ blocks, title: 'Título de prueba' });
    });

    it('takes none with a block it can’t draw, or a link that isn’t an address', async () => {
      const [hero, ...rest] = HOME.blocks;
      for (const blocks of [
        [hero, { type: 'otro' }],
        [{ ...hero, buttons: [{ label: 'x', href: 'javascript:alert(1)', highlighted: false }] }],
        [hero, { ...rest[0], columns: 0 }],
      ]) {
        vi.stubGlobal('fetch', answer(200, { home: { blocks, feeds: [] } }));
        expect((await siteHome()).title).toBe('PauseAI España');
      }
    });

    it('has a copy of its pictures and its feeds’ before the first visitor', async () => {
      const [shown] = PAGE.images;
      vi.stubGlobal(
        'fetch',
        vi.fn(async ({ pathname }: URL) =>
          PICTURE.test(pathname)
            ? new Response(pathname)
            : Response.json({
                home: { ...HOME, images: [shown] },
                pages: [],
                navigation: null,
                notice: null,
                redirects: [],
                languages: [],
              }),
        ),
      );
      await readEverything();
      vi.spyOn(console, 'error').mockImplementation(() => undefined);
      vi.stubGlobal('fetch', answer(503));
      expect((await siteImage(shown?.id ?? '', '960'))?.byteLength).toBeGreaterThan(0);
      const [item] = HOME.feeds[0]?.items ?? [];
      expect((await feedPicture(item?.id ?? '', item?.image ?? ''))?.byteLength).toBeGreaterThan(0);
    });

    it('asks for a picture with the shared secret, and has none where there’s none', async () => {
      const fetch = vi.fn(async () => new Response(new Uint8Array([1, 2, 3])));
      vi.stubGlobal('fetch', fetch);
      const picture = await feedPicture('un-id', '0123456789abcdef');
      expect(picture?.byteLength).toBe(3);
      const [url, init] = fetch.mock.calls[0] as unknown as [URL, RequestInit];
      expect(String(url)).toBe('http://api.example.test:3004/site/pictures/un-id/0123456789abcdef');
      expect(init.headers).toMatchObject({ [SITE_TOKEN_HEADER]: TOKEN, accept: 'image/webp' });
      vi.stubGlobal('fetch', answer(404));
      expect(await feedPicture('un-id', '0123456789abcdef')).toBeUndefined();
    });
  });

  it('asks for a picture of the site’s own each time, for one taken down to be gone at once', async () => {
    const fetch = vi.fn(async () => new Response(new Uint8Array([1, 2, 3])));
    vi.stubGlobal('fetch', fetch);
    expect((await siteImage('un-id', '960'))?.byteLength).toBe(3);
    const [url, init] = fetch.mock.calls[0] as unknown as [URL, RequestInit];
    expect(String(url)).toBe('http://api.example.test:3004/site/images/un-id/960');
    expect(init).toMatchObject({
      cache: 'no-store',
      headers: { [SITE_TOKEN_HEADER]: TOKEN, accept: 'image/webp' },
    });
    vi.stubGlobal('fetch', answer(404));
    expect(await siteImage('un-id', '960')).toBeUndefined();
  });
});
