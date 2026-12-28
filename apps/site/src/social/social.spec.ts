import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { shared } from './metadata';
import { drawable, renderCard } from './render';
import { fit, LINE_HEIGHT, ROOMS } from './size';

afterEach(() => vi.unstubAllEnvs());

const imageOf = (page: Parameters<typeof shared>[0]): string => {
  const images = shared(page).openGraph?.images as { url: string }[] | undefined;
  return images?.[0]?.url ?? '';
};

describe('what a shared link says', () => {
  it('points at the instance shared, a preview’s at the preview, while the canonical address stays the live site’s', () => {
    vi.stubEnv('SITE_ORIGIN', 'https://preview.example.org');
    const page = { path: '/pausa', title: 'La pausa', version: '2026-12-26T10:00:00.000Z' };
    expect(imageOf(page)).toBe('https://preview.example.org/api/social/pausa?v=1-1798279200000');
    expect(shared(page).openGraph).toMatchObject({ url: 'https://preview.example.org/pausa' });
    expect(shared(page).alternates).toEqual({ canonical: '/pausa' });
  });

  it('has a new card address once the page is published again, so no network shows the old one', () => {
    // The home page's card, by its title: it has no date of its own.
    const home = (title: string) => imageOf({ path: '/', title });
    expect(home('Inicio')).toMatch(/^https:\/\/pauseai\.es\/api\/social\?v=1-[\da-f]{8}$/u);
    expect(home('Inicio')).toBe(home('Inicio'));
    expect(home('Otro')).not.toBe(home('Inicio'));
    const at = (version: string) => imageOf({ path: '/pausa', title: 'La pausa', version });
    expect(at('2026-12-26T10:00:00Z')).not.toBe(at('2026-12-27T10:00:00Z'));
  });

  it('always has a description: the site’s when the page has none', () => {
    expect(
      shared({ path: '/', title: 'Inicio', description: null }).openGraph?.description,
    ).toMatch(/pausar/u);
  });
});

describe('the card', () => {
  it('draws only what its typefaces have: never an emoji or a letter it would have to fetch', () => {
    expect(drawable('¿Y  si… “España” pausa la IA? 🛑')).toBe('¿Y si… “España” pausa la IA?');
    expect(drawable('Michal Šimečka y 日本')).toBe('Michal Simecka y');
    expect(drawable('EE.‑UU.')).toBe('EE.-UU.');
  });

  it('shows a long title whole, and gives a short one the largest letters', () => {
    // The longest on the current site: 126 letters.
    const longest =
      'Piquete de 3 días en San Francisco: Exigiendo una pausa en el desarrollo de inteligencia artificial avanzada ' +
      'cerca de OpenAI';
    expect(fit(longest, 'wide').size).toBeGreaterThan(46);
    expect(
      fit('Secretismo y ambición en la carrera armamentística de la IA', 'strip').size,
    ).toBeGreaterThanOrEqual(60);
    expect(fit('La pausa', 'wide').size).toBe(ROOMS.wide.largest);
  });

  it('keeps every title inside its room, cutting only what the smallest letters can’t hold', () => {
    for (const room of ['wide', 'column', 'strip'] as const) {
      for (const words of [1, 4, 9, 16, 40]) {
        const { size, lines } = fit(Array.from({ length: words }, () => 'palabra').join(' '), room);
        expect(lines * size * LINE_HEIGHT).toBeLessThanOrEqual(ROOMS[room].height);
        expect(size).toBeGreaterThanOrEqual(46);
      }
    }
  });

  describe('drawn', () => {
    // Satori asks the internet for what a typeface lacks: here that is refused, and seen.
    const outside = vi.fn<(url: string) => void>();
    const { fetch } = globalThis;
    beforeEach(() => {
      outside.mockClear();
      vi.stubGlobal('fetch', (input: string | URL, init?: RequestInit) => {
        const url = input.toString();
        // Its own WebAssembly, carried in the package as a data: address.
        if (url.startsWith('data:')) {
          return fetch(url, init);
        }
        outside(url);
        return Promise.reject(new Error('no network'));
      });
    });
    afterEach(() => vi.unstubAllGlobals());

    const draw = async (path: string, title: string): Promise<Buffer> =>
      Buffer.from(
        await (await renderCard({ look: 'risk', path, kicker: 'Riesgos', title })).arrayBuffer(),
      );

    it.each(['/pausa', '/riesgos/empleo', '/riesgos/noticias-falsas', '/riesgos/la-carrera'])(
      'is a 1200 × 630 PNG light enough for WhatsApp: %s',
      async (path) => {
        const png = await draw(path, 'Título 🛑 de ejemplo');
        expect(png.subarray(1, 4).toString()).toBe('PNG');
        expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
        expect(png.length).toBeLessThan(300_000);
        expect(outside).not.toHaveBeenCalled();
      },
      20_000,
    );

    it('draws a card once, and again when its title changes', async () => {
      const one = await draw('/pausa', 'Uno');
      const timed = performance.now();
      expect((await draw('/pausa', 'Uno')).equals(one)).toBe(true);
      expect(performance.now() - timed).toBeLessThan(20);
      expect((await draw('/pausa', 'Otro')).equals(one)).toBe(false);
    });

    it('asks nothing of the internet for any sign it lets through', async () => {
      const signs = Array.from({ length: 0x20_ad }, (_, code) => String.fromCodePoint(code)).filter(
        (sign) => drawable(sign) === sign,
      );
      expect(signs.length).toBeGreaterThan(190);
      for (let from = 0; from < signs.length; from += 40) {
        await draw('/pausa', signs.slice(from, from + 40).join(''));
      }
      expect(outside).not.toHaveBeenCalled();
    }, 30_000);
  });
});
