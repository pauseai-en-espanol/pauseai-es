import { describe, expect, it } from 'vitest';

import type { IndexEntry } from '@/backoffice/client';

import { pagesUnder, sectionOf } from './section';

const page = (path: string, title: string): IndexEntry => ({
  kind: 'page',
  path,
  title,
  description: null,
  happenedOn: null,
  byline: null,
  publishedAt: '2026-12-13T10:00:00+01:00',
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

  it('lists the pages right under it by their title, and no deeper', () => {
    expect(pagesUnder('/riesgos', PAGES).map(({ title }) => title)).toEqual([
      'Ámbito laboral',
      'La carrera',
    ]);
    expect(pagesUnder('/pausa', PAGES)).toEqual([]);
  });
});
