import type { ShownCover } from '@backoffice/domain/images';

import { describe, expect, it } from 'vitest';

import { coversOf, inOrder, pagesUnder, type ReadPage, sectionOf } from './section';

const page = (path: string, title: string): ReadPage => ({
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
  publishedAt: '2026-12-13T10:00:00+01:00',
  findable: true,
  cover: null,
});
const PAGES = [
  page('/riesgos', 'Riesgos'),
  page('/riesgos/la-carrera', 'La carrera'),
  page('/riesgos/empleo', 'Ámbito laboral'),
  page('/riesgos/empleo/datos', 'Datos'),
  page('/riesgos-futuros', 'Futuros'),
];

describe('a section, a page with others under its address (content spec §3b)', () => {
  it('names the page another hangs from, if it’s published', () => {
    expect(sectionOf('/riesgos/empleo', PAGES)?.title).toBe('Riesgos');
    expect(sectionOf('/riesgos', PAGES)).toBeUndefined();
    expect(sectionOf('/otra/cosa', PAGES)).toBeUndefined();
  });

  it('lists the pages right under it, and no deeper', () => {
    expect(pagesUnder('/riesgos', PAGES).map(({ title }) => title)).toEqual([
      'La carrera',
      'Ámbito laboral',
    ]);
    expect(pagesUnder('/pausa', PAGES)).toEqual([]);
  });
});

describe('a section in another language (ADR-0005)', () => {
  it('has the pages of the Spanish one, in its order, whatever their addresses are', () => {
    const pages = PAGES.map((one) =>
      one.path === '/riesgos/empleo'
        ? { ...one, path: '/ca/feina', originalPath: one.path, language: 'ca' as const }
        : one,
    );
    expect(sectionOf('/riesgos/empleo', pages)?.title).toBe('Riesgos');
    expect(
      inOrder(pagesUnder('/riesgos', pages), 'empleo, la-carrera').map(({ path }) => path),
    ).toEqual(['/ca/feina', '/riesgos/la-carrera']);
  });
});

describe('what a page is shared with (content spec §6)', () => {
  const cover = (id: string): ShownCover => ({
    id,
    alt: '',
    width: 1000,
    height: 500,
    credit: null,
    x: 50,
    y: 50,
  });
  const pages = ['a', 'b', 'c', 'd', 'e', 'f'].map((name) => ({
    ...page(`/riesgos/${name}`, name),
    cover: name === 'b' ? null : cover(name),
  }));
  const ids = (body: string, own: ShownCover | null = null) =>
    coversOf({ original: '/riesgos', body, cover: own }, pages).map(({ id }) => id);

  it('is its own cover, or those of the pages it shows, in their order and four at most', () => {
    expect(ids('::subpaginas{orden="d, b, a"}', cover('suya'))).toEqual(['suya']);
    expect(ids('Texto.\n\n::subpaginas{orden="d, b, a"}')).toEqual(['d', 'a', 'c', 'e']);
    expect(ids('::subpaginas')).toEqual(['a', 'c', 'd', 'e']);
    expect(ids('::subpaginas{como="preguntas" orden="d"}')).toEqual(['d', 'a', 'c', 'e']);
    expect(ids('No las muestra.')).toEqual([]);
  });
});
