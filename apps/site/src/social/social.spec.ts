import type { ShownCover } from '@backoffice/domain/images';

import { fit, LINE_HEIGHT, placeOf, ROOMS } from '@pauseai-es/site-ui/social';
import { randomBytes } from 'node:crypto';
import sharp from 'sharp';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { shared } from './metadata';
import { drawable, renderCard } from './render';

afterEach(() => vi.unstubAllEnvs());

const coverOf = (id: string, width = 1600, height = 840): ShownCover => ({
  id,
  alt: '',
  width,
  height,
  credit: null,
  x: 50,
  y: 50,
});

const imageOf = (page: Parameters<typeof shared>[0]): string => {
  const images = shared(page).openGraph?.images as { url: string }[] | undefined;
  return images?.[0]?.url ?? '';
};

describe('what a shared link says', () => {
  it('points at the instance shared, a preview’s at the preview, while the canonical address stays the live site’s', () => {
    vi.stubEnv('SITE_ORIGIN', 'https://preview.example.org');
    const page = { path: '/pausa', title: 'La pausa', version: '2026-12-26T10:00:00.000Z' };
    expect(imageOf(page)).toBe('https://preview.example.org/api/social/pausa?v=2-1798279200000');
    expect(shared(page).openGraph).toMatchObject({ url: 'https://preview.example.org/pausa' });
    expect(shared(page).alternates).toEqual({ canonical: '/pausa' });
  });

  it('has a new card address once the page is published again, so no network shows the old one', () => {
    // The home page's card, by its title: it has no date of its own.
    const home = (title: string) => imageOf({ path: '/', title });
    expect(home('Inicio')).toMatch(/^https:\/\/pauseai\.es\/api\/social\?v=2-[\da-f]{8}$/u);
    expect(home('Inicio')).toBe(home('Inicio'));
    expect(home('Otro')).not.toBe(home('Inicio'));
    const at = (version: string) => imageOf({ path: '/pausa', title: 'La pausa', version });
    expect(at('2026-12-26T10:00:00Z')).not.toBe(at('2026-12-27T10:00:00Z'));
  });

  it('has another once its pictures change, a section’s being its pages’', () => {
    const cover = coverOf('a');
    const at = (covers: ShownCover[]) =>
      imageOf({ path: '/riesgos', title: 'Riesgos', version: '2026-12-26T10:00:00Z', covers });
    const all = [
      [],
      [cover],
      [cover, coverOf('b')],
      [coverOf('b'), cover],
      [{ ...cover, x: 0 }],
      [{ ...cover, y: 0 }],
      [{ ...cover, credit: { text: 'Foto: Persona de ejemplo', url: null } }],
    ].map((covers) => at(covers));
    expect(new Set(all).size).toBe(all.length);
    expect(at([cover])).toBe(at([{ ...cover, alt: 'Descrita de otra manera' }]));
    const typeOf = (covers: ShownCover[]) =>
      shared({ path: '/riesgos', title: 'Riesgos', covers }).openGraph?.images;
    expect(typeOf([])).toMatchObject([{ type: 'image/png' }]);
    expect(typeOf([cover])).toMatchObject([{ type: 'image/jpeg' }]);
  });

  it('says its language and where it is in the others, the Spanish one for whoever reads none', () => {
    const versions = { es: '/pausa', ca: '/ca/pausa' };
    const page = { path: '/ca/pausa', title: 'La pausa', language: 'ca', versions } as const;
    expect(shared(page).alternates).toEqual({
      canonical: '/ca/pausa',
      languages: { ...versions, 'x-default': '/pausa' },
    });
    expect(shared(page).openGraph).toMatchObject({ locale: 'ca_ES' });
    expect(shared(page).description).toMatch(/^Ens arrisquem/u);
    expect(shared({ ...page, versions: { es: '/pausa' } }).alternates).toEqual({
      canonical: '/ca/pausa',
    });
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

  // A drawing is work for the processor, which may be busy with the other tests.
  describe('drawn', { timeout: 30_000 }, () => {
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

    const read = vi.fn<(id: string, width: string) => Promise<ArrayBuffer | undefined>>();
    beforeEach(() => read.mockReset());
    const draw = async (title: string, covers: ShownCover[] = []): Promise<Buffer> =>
      Buffer.from(
        await (await renderCard({ kicker: 'Riesgos', title, covers, read })).arrayBuffer(),
      );
    /** The colour of a point of a card, as one letter. */
    const seenAt = async (card: Buffer, left: number, top: number): Promise<string> => {
      const { data } = await sharp(card)
        .extract({ left, top, width: 1, height: 1 })
        .raw()
        .toBuffer({ resolveWithObject: true });
      const [red = 0, green = 0, blue = 0] = data;
      return red > 200 && green < 90 ? 'r' : blue > 200 && red < 90 ? 'b' : 'other';
    };
    /** Red on its left half and blue on its right one, WebP as the backoffice gives it. */
    const halves = async (width: number, height: number) =>
      new Uint8Array(
        await sharp({ create: { width, height, channels: 3, background: '#ff0000' } })
          .composite([
            {
              input: {
                create: { width: width / 2, height, channels: 3, background: '#0000ff' },
              },
              left: width / 2,
              top: 0,
            },
          ])
          .webp({ lossless: true })
          .toBuffer(),
      ).buffer;

    it('is a 1200 × 630 PNG light enough for WhatsApp, for a page without a picture', async () => {
      const png = await draw('Título 🛑 de ejemplo');
      expect(await sharp(png).metadata()).toMatchObject({
        format: 'png',
        width: 1200,
        height: 630,
      });
      expect(png.length).toBeLessThan(300_000);
      expect(outside).not.toHaveBeenCalled();
    });

    it('has the page’s cover over its title, or beside it where more of it is seen', async () => {
      expect(placeOf([])).toBeUndefined();
      expect(placeOf([{ width: 1600, height: 840 }])).toMatchObject({ place: 'above' });
      for (const [width, height] of [
        [900, 1200],
        [1000, 1000],
        [1500, 1000],
      ] as const) {
        expect(placeOf([{ width, height }])).toMatchObject({ place: 'beside' });
      }
      read.mockResolvedValue(await halves(1600, 840));
      const above = await draw('Encima', [coverOf('a')]);
      expect([await seenAt(above, 300, 100), await seenAt(above, 900, 100)]).toEqual(['r', 'b']);
      expect(await seenAt(above, 300, 500)).toBe('other');
      // In the smallest width that fills it.
      expect(read.mock.calls).toEqual([['a', '1600']]);

      read.mockResolvedValue(await halves(900, 900));
      const beside = await draw('Al lado', [{ ...coverOf('b', 900, 900), x: 0 }]);
      expect([await seenAt(beside, 700, 300), await seenAt(beside, 1150, 300)]).toEqual(['r', 'b']);
      expect(await seenAt(beside, 300, 580)).toBe('other');
    });

    it('is cropped around the cover’s point', async () => {
      read.mockResolvedValue(await halves(1000, 1000));
      const at = async (x: number) =>
        seenAt(await draw('Al lado', [{ ...coverOf('c', 1000, 1000), x }]), 910, 300);
      expect([await at(0), await at(100)]).toEqual(['r', 'b']);
    });

    it('has a section’s side by side', async () => {
      read.mockImplementation(async (id) => {
        const one = id === 'rojo' ? '#ff0000' : '#0000ff';
        return new Uint8Array(
          await sharp({ create: { width: 900, height: 600, channels: 3, background: one } })
            .webp()
            .toBuffer(),
        ).buffer;
      });
      const card = await draw('Riesgos', [
        coverOf('rojo', 900, 600),
        coverOf('azul', 900, 600),
        coverOf('rojo', 900, 600),
      ]);
      const colours = [];
      for (const left of [200, 600, 1000]) {
        colours.push(await seenAt(card, left, 200));
      }
      expect(colours).toEqual(['r', 'b', 'r']);
    });

    it('is as light with a photo, a JPEG then', async () => {
      // More detail than any photo has.
      const noise = await sharp(randomBytes(400 * 210 * 3), {
        raw: { width: 400, height: 210, channels: 3 },
      })
        .resize(1600, 840)
        .webp()
        .toBuffer();
      read.mockResolvedValue(new Uint8Array(noise).buffer);
      const card = await draw('Una foto', [coverOf('foto')]);
      expect(await sharp(card).metadata()).toMatchObject({
        format: 'jpeg',
        width: 1200,
        height: 630,
      });
      expect(card.length).toBeLessThan(300_000);
    });

    it('is drawn without its cover while it can’t be read, and nobody keeps it so', async () => {
      const said = vi.spyOn(console, 'error').mockReturnValue();
      read.mockResolvedValueOnce(undefined);
      const without = await renderCard({
        kicker: 'Riesgos',
        title: 'Sin ella',
        covers: [coverOf('d')],
        read,
      });
      expect(without.headers.get('cache-control')).toBe('no-store');
      expect(without.headers.get('content-type')).toBe('image/png');
      expect((await sharp(await without.arrayBuffer()).metadata()).format).toBe('png');
      expect(said).toHaveBeenCalledOnce();
      said.mockRestore();
      read.mockResolvedValue(await halves(1600, 840));
      expect(await seenAt(await draw('Sin ella', [coverOf('d')]), 300, 100)).toBe('r');
    });

    it('is drawn once, and again when its title or its cover changes', async () => {
      const one = await draw('Uno');
      const timed = performance.now();
      expect((await draw('Uno')).equals(one)).toBe(true);
      expect(performance.now() - timed).toBeLessThan(20);
      expect((await draw('Otro')).equals(one)).toBe(false);
      read.mockResolvedValue(await halves(1600, 840));
      const covered = await draw('Uno', [coverOf('e')]);
      expect(covered.equals(one)).toBe(false);
      expect((await draw('Uno', [coverOf('e')])).equals(covered)).toBe(true);
      expect(read).toHaveBeenCalledTimes(1);
      await draw('Uno', [{ ...coverOf('e'), y: 0 }]);
      expect(read).toHaveBeenCalledTimes(2);
    });

    it('asks nothing of the internet for any sign it lets through', async () => {
      const signs = Array.from({ length: 0x20_ad }, (_, code) => String.fromCodePoint(code)).filter(
        (sign) => drawable(sign) === sign,
      );
      expect(signs.length).toBeGreaterThan(190);
      for (let from = 0; from < signs.length; from += 40) {
        await draw(signs.slice(from, from + 40).join(''));
      }
      expect(outside).not.toHaveBeenCalled();
    }, 30_000);
  });
});
