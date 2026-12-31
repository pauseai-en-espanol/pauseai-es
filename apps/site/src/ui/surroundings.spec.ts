import type { ShownEntry, ShownLink } from '@backoffice/domain/navigation';

import { inWords } from '@backoffice/domain/short-texts';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import type { Reading } from '@/content/reading';

const usePathname = vi.hoisted(() => vi.fn(() => '/'));
vi.mock('next/navigation', () => ({ usePathname }));

const { IN_SPANISH } = await import('@/content/reading');
const { wordsIn } = await import('@/i18n');
const { Footer } = await import('./Footer');
const { Header } = await import('./Header');
const { LanguageMenu } = await import('./LanguageMenu');
const { Notice } = await import('./Notice');

const entries = (count: number): ShownLink[] =>
  Array.from({ length: count }, (_, index) => ({
    label: `Una sección ${index}`,
    href: `/seccion-${index}`,
    highlighted: false,
  }));
const reading = IN_SPANISH;
const header = (menu: ShownEntry[]) =>
  renderToStaticMarkup(createElement(Header, { menu, reading }));

describe('the menu and the footer, as the backoffice has them', () => {
  it('draws links and groups, on a computer and on a phone', () => {
    const html = header([
      { label: 'La pausa', href: '/pausa', highlighted: false },
      {
        label: 'Actúa',
        links: [
          {
            label: 'Dona',
            href: 'https://example.org/dona',
            highlighted: false,
            text: 'A la causa',
          },
          { label: 'Únete', href: '/inscripcion', highlighted: false },
        ],
        highlighted: true,
      },
    ]);
    expect(html.match(/href="\/pausa"/gu)).toHaveLength(2);
    expect(html.match(/href="https:\/\/example.org\/dona"/gu)).toHaveLength(2);
    // The group's button says it's one, and a link that leaves the site says so, seen or read out; in both menus.
    expect(html).toMatch(/<summary[^>]*><span>Actúa<\/span><span[^>]*data-chevron[^>]*><svg/u);
    expect(html.match(/aria-label="en otra web"/gu)).toHaveLength(2);
    // What is there, only where there's room for it: not on a phone's list.
    expect(html.match(/A la causa/gu)).toHaveLength(1);
  });

  it('opens a group’s list under its button, or back from its end where the page ends', () => {
    const group = { label: 'Grupo', links: entries(1), highlighted: false };
    const side = (menu: ShownEntry[]) =>
      /<ul class="[^"]*pos_absolute[^"]*(left_0|right_0)[^"]*"[^>]*><li><a[^>]*><span class/u.exec(
        header(menu),
      )?.[1];
    expect(side([group, ...entries(3)])).toBe('left_0');
    expect(side([...entries(3), group])).toBe('right_0');
  });

  it('puts in one line only a menu that fits, and draws none when there’s nothing in it', () => {
    expect(header(entries(3))).toContain('hide');
    expect(header(entries(10))).toContain('class="d_none"');
    expect(header(entries(3))).not.toContain('class="d_none"');
    expect(header([])).not.toContain('<nav');
  });

  it('makes a button of each highlighted link and group, in a line, in a list and in the footer', () => {
    const link = (label: string, highlighted: boolean) => ({ label, href: '/pausa', highlighted });
    const plain = [
      link('Una', false),
      { label: 'Grupo', links: [link('Dos', false)], highlighted: false },
    ];
    const buttons = (html: string) => html.match(/sitio-bg_brand/gu)?.length ?? 0;
    expect(buttons(header(plain))).toBe(0);
    // Each is drawn twice, for a wide screen and for a narrow one.
    const highlighted = plain.map((entry) => ({ ...entry, highlighted: true }));
    expect(buttons(header(highlighted))).toBe(4);
    const footer = (one: boolean) =>
      renderToStaticMarkup(
        createElement(Footer, {
          footer: { columns: [{ label: 'Actúa', links: [link('Dona', one)] }] },
          icons: [],
          reading,
        }),
      );
    expect(buttons(footer(true)) - buttons(footer(false))).toBe(1);
  });

  it('draws each icon with its name, any number of times, and leaves out one the catalogue doesn’t have', () => {
    const html = renderToStaticMarkup(
      createElement(Footer, {
        reading,
        footer: {
          columns: [
            {
              label: 'Legal',
              links: [{ label: 'Aviso legal', href: '/legal', highlighted: false }],
            },
          ],
        },
        icons: [
          { icon: 'brands/bluesky', label: 'Bluesky', url: 'https://example.org/azul' },
          { icon: 'solid/shirt', label: 'Camisetas', url: 'https://example.org/tienda' },
          { icon: 'solid/shirt', label: 'Sudaderas', url: 'https://example.org/sudaderas' },
          { icon: 'brands/no-hay-tal', label: 'Nada', url: 'https://example.org/nada' },
        ],
      }),
    );
    for (const name of ['Bluesky', 'Camisetas', 'Sudaderas']) {
      expect(html).toContain(`aria-label="${name}"`);
    }
    expect(html).not.toContain('Nada');
    expect(html.match(/<svg/gu)).toHaveLength(3);
    expect(html).toContain('href="/legal"');
  });
});

describe('the notice over the header', () => {
  const notice = {
    id: '0190f8c4-0000-7000-8000-000000000001',
    text: 'Protesta de ejemplo',
    href: '/protesta',
  };
  const drawn = (shown: typeof notice | undefined) =>
    renderToStaticMarkup(createElement(Notice, { notice: shown, reading }));

  it('is drawn with the page, its link and a button that closes it', () => {
    const html = drawn(notice);
    expect(html).toContain('<a');
    expect(html).toContain('href="/protesta"');
    expect(html).toContain('Protesta de ejemplo');
    expect(html).toContain('aria-label="Cerrar el aviso"');
    expect(html).toContain(`data-aviso="${notice.id}"`);
  });

  it('isn’t drawn on the page it leads to, nor when there’s none', () => {
    // As a browser gives it, and as the server does, where its route is (proxy.ts).
    for (const path of ['/protesta', '/es/protesta']) {
      usePathname.mockReturnValueOnce(path);
      expect(drawn(notice), path).toBe('');
    }
    expect(drawn(undefined)).toBe('');
  });

  it('never puts the notice’s words in the script', () => {
    const [, script] = drawn({ ...notice, text: '</script><b>x' }).split('<script>');
    expect(script).not.toContain('<b>');
  });
});

describe('the button of the site’s languages (ADR-0005)', () => {
  const button = (props: Parameters<typeof LanguageMenu>[0]) =>
    renderToStaticMarkup(createElement(LanguageMenu, props));

  it('is only there once the site is offered in more than one', () => {
    expect(button({ language: 'es', offered: [], versions: { es: '/pausa' } })).toBe('');
  });

  it('leads to the page in each, or to the home page of one it isn’t in yet, and says so in it', () => {
    const html = button({
      language: 'ca',
      offered: ['ca', 'gl'],
      versions: { es: '/pausa', ca: '/ca/pausa' },
    });
    const items = [...html.matchAll(/<li lang="(\w+)">(.*?)<\/li>/gu)].map(
      ([, language, item = '']) => [
        language,
        /href="([^"]+)"/u.exec(item)?.[1],
        item.includes('aria-current="true"'),
        item.includes('Esta páxina aínda non está'),
      ],
    );
    expect(items).toEqual([
      ['es', '/pausa', false, false],
      ['ca', '/ca/pausa', true, false],
      ['gl', '/gl', false, true],
    ]);
    expect(html).toContain('Idioma: Català / Valencià');
    expect(html).not.toContain('Euskara');
  });
});

describe('the menu, the footer and the notice in another language (ADR-0005)', () => {
  const TEXTS: Record<string, string> = {
    Dona: 'Fes una donació',
    Protesta: 'Protesta',
    Tienda: 'Botiga',
  };
  const catalan: Reading = {
    language: 'ca',
    t: wordsIn('ca'),
    lead: (href) => ({ href }),
    texts: new Map(Object.entries(TEXTS)),
    say: (thing, sayer) => inWords(thing, sayer, new Map(Object.entries(TEXTS))),
  };
  const link = (label: string) => ({ label, href: '/x', highlighted: false });

  it('say in Spanish, and to who reads it aloud, only what isn’t translated', () => {
    const menu = renderToStaticMarkup(
      createElement(Header, { menu: [link('Dona'), link('Contacto')], reading: catalan }),
    );
    expect(menu.match(/Fes una donació/gu)).toHaveLength(2);
    expect(menu).not.toMatch(/lang="es"[^>]*>(?:<[^>]*>)*Fes una donació/u);
    expect(menu.match(/<li[^>]*lang="es"[^>]*>(?:<[^>]*>)*Contacto/gu)).toHaveLength(2);

    const footer = renderToStaticMarkup(
      createElement(Footer, {
        reading: catalan,
        footer: { columns: [{ label: 'Legal', links: [link('Dona')] }] },
        icons: [{ icon: 'solid/shirt', label: 'Tienda', url: 'https://example.org/tienda' }],
      }),
    );
    expect(footer).toContain('aria-label="Botiga"');
    // A column is in one language: whole in Spanish until its name is translated too.
    expect(footer).toMatch(/<section[^>]*lang="es"[^>]*>.*Legal.*Dona/u);

    const id = '0190f8c4-0000-7000-8000-000000000001';
    const notice = (text: string) =>
      renderToStaticMarkup(
        createElement(Notice, { notice: { id, text, href: null }, reading: catalan }),
      );
    expect(notice('Protesta')).not.toContain('lang="es"');
    expect(notice('Otra cosa')).toMatch(/lang="es"[^>]*>(?:<[^>]*>)*Otra cosa/u);
  });
});
