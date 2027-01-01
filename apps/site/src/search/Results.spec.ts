import type { ShownCover } from '@backoffice/domain/images';

import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import type { ReadPage } from '@/content/section';

import { IN_SPANISH, type Reading } from '@/content/reading';
import { wordsIn } from '@/i18n';

import type { Hit, Piece } from './find';
import type { Group } from './search';

import { Results } from './Results';
import { SearchPanel } from './SearchPanel';

const page = (path: string, title: string, more: Partial<ReadPage> = {}): ReadPage => ({
  path,
  original: path,
  language: 'es',
  originalPath: null,
  title,
  description: null,
  theme: null,
  position: null,
  claim: null,
  answer: null,
  keywords: null,
  hasMore: false,
  publishedAt: '2026-12-13T10:00:00Z',
  findable: true,
  cover: null,
  ...more,
});
const plain = (text: string): Piece[] => [{ text, isHit: false }];
const hit = (of: ReadPage, more: Partial<Hit<ReadPage>> = {}): Hit<ReadPage> => ({
  of,
  title: plain(of.title),
  text: null,
  section: null,
  ...more,
});
const COVER: ShownCover = {
  id: '0193b3c2-0000-7000-8000-00000000000a',
  alt: 'Una cadena de montaje',
  width: 1600,
  height: 840,
  credit: null,
  x: 50,
  y: 27,
};
const mark = (text: string): Piece[] =>
  text.split(/(empleo)/u).map((one) => ({ text: one, isHit: one === 'empleo' }));
const drawn = (group: Group, reading: Reading = IN_SPANISH): string =>
  renderToStaticMarkup(createElement(Results, { group, reading, mark }));
const section = (view: 'cards' | 'questions', hits: Hit<ReadPage>[]): Group => ({
  kind: 'section',
  key: 'riesgos',
  section: page('/riesgos', 'Riesgos'),
  view,
  hits,
});

describe('what is found, as it’s drawn (content spec §6)', () => {
  it('says how many a section has, and leads to it', () => {
    const out = drawn(section('cards', [hit(page('/riesgos/empleo', 'Empleo'))]));
    expect(out).toContain('(1 resultado)');
    expect(out).toMatch(/<a [^>]*href="\/riesgos"[^>]*>Ver la sección entera<\/a>/u);
    const rest = drawn({ kind: 'pages', key: 'paginas', hits: [hit(page('/a', 'A'))] });
    expect(rest).toContain('Páginas');
    expect(rest).not.toContain('Ver la sección entera');
  });

  it('draws a section’s pages as its cards, with their covers, which say nothing twice', () => {
    const out = drawn(
      section('cards', [
        hit(page('/riesgos/empleo', 'Empleo', { cover: COVER })),
        hit(page('/riesgos/b', 'B')),
      ]),
    );
    expect(out.match(/<img /gu)).toHaveLength(1);
    expect(out).toMatch(/<img [^>]*alt=""/u);
    expect(out).toMatch(/<h3[^>]*><a [^>]*href="\/riesgos\/empleo"[^>]*>Empleo<\/a><\/h3>/u);
  });

  it('shows where the word is, marked, and leads to that part', () => {
    const text: Piece[] = [
      { text: 'El ', isHit: false },
      { text: 'empleo', isHit: true },
    ];
    const at = { title: 'Qué cambia', anchor: 'que-cambia' };
    const out = drawn(section('cards', [hit(page('/riesgos/b', 'B'), { text, section: at })]));
    expect(out).toMatch(/El <mark[^>]*>empleo<\/mark>/u);
    expect(out).toMatch(
      /En el apartado <a [^>]*href="\/riesgos\/b#que-cambia"[^>]*>Qué cambia<\/a>/u,
    );
  });

  it('says what a page says of itself where the word is only in its title', () => {
    const of = page('/riesgos/b', 'B', { description: 'De qué va.' });
    expect(drawn(section('cards', [hit(of)]))).toContain('De qué va.');
  });

  it('opens a question where it is, with its answer, marked, and the way to its page', () => {
    const of = page('/dudas/a', '¿Y el empleo?', {
      theme: 'Impactos',
      answer: 'Del empleo, **mucho**.',
      claim: 'Siempre ha habido otro.',
    });
    const out = drawn(section('questions', [hit(of)]));
    expect(out.match(/<details/gu)).toHaveLength(1);
    expect(out).not.toContain('<details open');
    expect(out).toContain('Impactos');
    expect(out).toContain('Siempre ha habido otro.');
    expect(out).toMatch(/Del <mark[^>]*>empleo<\/mark>, <strong>mucho<\/strong>\./u);
    expect(out).toMatch(/<a [^>]*href="\/dudas\/a"[^>]*>Ver sus fuentes<\/a>/u);
  });

  it('leads to another site saying so', () => {
    const out = drawn({
      kind: 'links',
      key: 'enlaces',
      hits: [
        {
          of: { label: 'Dona', href: 'https://example.org/donate', text: 'Ayuda con los gastos' },
          title: plain('Dona'),
          text: null,
          section: null,
        },
      ],
    });
    expect(out).toContain('href="https://example.org/donate"');
    expect(out).toContain('aria-label="en otra web"');
    expect(out).toContain('Ayuda con los gastos');
  });

  it('says which are in Spanish to whoever reads in another language', () => {
    const catalan: Reading = { ...IN_SPANISH, language: 'ca', t: wordsIn('ca') };
    for (const view of ['cards', 'questions'] as const) {
      const out = drawn(section(view, [hit(page('/riesgos/empleo', 'Empleo'))]), catalan);
      expect(out, view).toContain('<li class="');
      expect(out, view).toMatch(/<li [^>]*lang="es"/u);
      expect(out, view).toContain(`(${wordsIn('ca')('languages.inSpanish')})`);
    }
  });
});

describe('the search in the header', () => {
  it('leads to the results’ page without a script', () => {
    const out = renderToStaticMarkup(
      createElement(SearchPanel, {
        action: '/ca/cerca',
        language: 'ca',
        longest: 100,
        lens: null,
        arrow: null,
        words: {
          open: 'Cerca',
          label: 'Cerca al web',
          failed: '',
          inSpanish: '',
          outside: '',
          all: { one: '', other: '' },
          none: '',
        },
      }),
    );
    expect(out).toMatch(/<form [^>]*action="\/ca\/cerca"/u);
    const id = /<label for="([^"]+)"[^>]*>Cerca al web<\/label>/u.exec(out)?.[1];
    expect(out).toMatch(new RegExp(`<input id="${id}" type="search" [^>]*name="q"`, 'u'));
    expect(out).toMatch(/<summary[^>]*><span[^>]*>Cerca<\/span><\/summary>/u);
  });
});
