import { sayEntry } from '@backoffice/domain/short-texts';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const publishedIndex = vi.hoisted(() => vi.fn());
const publishedContent = vi.hoisted(() => vi.fn());
const siteTexts = vi.hoisted(() => vi.fn());
const siteHome = vi.hoisted(() => vi.fn());
vi.mock('@/backoffice/client', () => ({
  publishedIndex,
  publishedContent,
  siteTexts,
  siteHome,
}));

const { Body } = await import('./Body');
const { homeReadIn } = await import('./home');
const { asReadIn, versionsOf } = await import('./in-language');
const { readingIn } = await import('./reading');

const text = (
  path: string,
  language: 'ca' | 'es' | 'gl' = 'es',
  originalPath: string | null = null,
) => ({
  path,
  language,
  originalPath,
  title: path,
});
const PAGES = [
  text('/pausa'),
  text('/ca/la-pausa', 'ca', '/pausa'),
  text('/gl/a-pausa', 'gl', '/pausa'),
  text('/propuesta'),
  text('/gl/proposta', 'gl', '/propuesta'),
];
const DOUBTS = [text('/dudas/una'), text('/ca/dubtes/un', 'ca', '/dudas/una')];
const TEXTS = new Map([
  ['Dona', 'Fes una donació'],
  ['Actúa', 'Actua'],
  ['Pausa ya', 'Pausa ara'],
  ['Antes de que sea tarde.', 'Abans que sigui tard.'],
]);
const BODIES: Record<string, string> = {
  '/pausa': '# Qué es\n\n# Cómo sería\n\nTexto.',
  '/ca/la-pausa': '# Què és\n\n# Com seria\n\nText.',
};

beforeEach(() => {
  publishedIndex.mockImplementation((kind: string) =>
    Promise.resolve(kind === 'doubt' ? DOUBTS : PAGES),
  );
  publishedContent.mockImplementation((path: string) =>
    Promise.resolve({ body: BODIES[path] ?? '' }),
  );
  siteTexts.mockResolvedValue(TEXTS);
});

describe('what there is to read in a language (ADR-0005)', () => {
  it('is each text once: its translation where there is one, otherwise the one in Spanish', () => {
    expect(asReadIn(PAGES, 'ca').map(({ original, path }) => [original, path])).toEqual([
      ['/pausa', '/ca/la-pausa'],
      ['/propuesta', '/propuesta'],
    ]);
    expect(asReadIn(PAGES, 'es').map(({ path }) => path)).toEqual(['/pausa', '/propuesta']);
  });

  it('is in every language the site shows it in', () => {
    expect(versionsOf('/pausa', PAGES)).toEqual({
      es: '/pausa',
      ca: '/ca/la-pausa',
      gl: '/gl/a-pausa',
    });
  });
});

describe('where a link leads for whoever reads the site in a language', () => {
  const leads = async (href: string, language: 'ca' | 'es' = 'ca') =>
    (await readingIn(language, [`[a](${href})`])).lead(href);

  it('is the page in that language where it is in it, a doubt too, and the home page is in every one', async () => {
    expect(await leads('/pausa')).toEqual({ href: '/ca/la-pausa', language: 'ca' });
    expect(await leads('/pausa?de=correo')).toEqual({
      href: '/ca/la-pausa?de=correo',
      language: 'ca',
    });
    expect(await leads('/dudas/una')).toEqual({ href: '/ca/dubtes/un', language: 'ca' });
    expect(await leads('/')).toEqual({ href: '/ca', language: 'ca' });
    expect(await leads('/ca/la-pausa')).toEqual({ href: '/ca/la-pausa', language: 'ca' });
  });

  it('is the page in Spanish where it isn’t, which it says', async () => {
    expect(await leads('/propuesta')).toEqual({ href: '/propuesta', language: 'es' });
    expect(await leads('/no-hay-tal#aqui')).toEqual({ href: '/no-hay-tal#aqui', language: 'es' });
  });

  it('is the same part of the page, by its place, or its start where they don’t have the same parts', async () => {
    expect(await leads('/pausa#como-seria')).toEqual({
      href: '/ca/la-pausa#com-seria',
      language: 'ca',
    });
    expect((await leads('/pausa#no-esta')).href).toBe('/ca/la-pausa');
    publishedContent.mockImplementation((path: string) =>
      Promise.resolve({ body: path === '/pausa' ? BODIES[path] : '# Com seria' }),
    );
    expect((await leads('/pausa#como-seria')).href).toBe('/ca/la-pausa');
  });

  it('is as it’s written in Spanish, and to anywhere else', async () => {
    expect((await leads('/pausa#como-seria', 'es')).href).toBe('/pausa#como-seria');
    expect(publishedIndex).not.toHaveBeenCalled();
    expect(await leads('https://example.org/pausa')).toEqual({ href: 'https://example.org/pausa' });
    expect(await leads('#aqui')).toEqual({ href: '#aqui' });
  });

  it('is said to be in Spanish, in words too, only where the reader isn’t', async () => {
    const drawn = async (language: 'ca' | 'es') =>
      renderToStaticMarkup(
        createElement(Body, {
          body: '[Uno](/pausa), [dos](/propuesta) y [tres](https://example.org).',
          reading: await readingIn(language),
        }),
      );
    const html = await drawn('ca');
    expect(html).toMatch(/href="\/ca\/la-pausa"[^>]*>Uno<\/a>/u);
    expect(html).toMatch(/hrefLang="es"[^>]*href="\/propuesta"[^>]*>dos<span lang="ca"/u);
    expect(html.match(/en castellà\)/gu)).toHaveLength(1);
    expect(await drawn('es')).not.toMatch(/hrefLang|title=/u);
  });
});

describe('what the site says besides its pages, in a language (ADR-0005)', () => {
  const group = (...labels: string[]) => ({
    label: 'Actúa',
    links: labels.map((label) => ({ label, href: '/x', highlighted: false })),
    highlighted: false,
  });

  it('is said in it once every word of the piece is, and until then in Spanish, which it says', async () => {
    const { say } = await readingIn('ca');
    expect(say(group('Dona'), sayEntry)).toMatchObject({
      label: 'Actua',
      links: [{ label: 'Fes una donació' }],
    });
    expect(say(group('Dona'), sayEntry)).not.toHaveProperty('language');
    // Never half in each.
    expect(say(group('Dona', 'Contacto'), sayEntry)).toEqual({
      ...group('Dona', 'Contacto'),
      language: 'es',
    });
    const spanish = await readingIn('es');
    expect(spanish.say(group('Dona'), sayEntry)).toEqual(group('Dona'));
  });

  it('is the home page’s blocks too, and the title and text of its card', async () => {
    const hero = {
      type: 'hero',
      kicker: '',
      title: 'Pausa ya',
      lead: 'Antes de que sea tarde.',
      buttons: [],
    };
    const text = { type: 'text', title: 'Sin traducir', body: 'Texto.' };
    const home = {
      blocks: [hero, text],
      feeds: [],
      images: [],
      title: hero.title,
      lead: hero.lead,
    };
    siteHome.mockResolvedValue(home);
    const { blocks, title, lead } = await homeReadIn('ca');
    expect([title, lead]).toEqual(['Pausa ara', 'Abans que sigui tard.']);
    expect(blocks).toEqual([
      { ...hero, title: 'Pausa ara', lead: 'Abans que sigui tard.' },
      { ...text, language: 'es' },
    ]);
    expect(await homeReadIn('es')).toBe(home);
  });
});
