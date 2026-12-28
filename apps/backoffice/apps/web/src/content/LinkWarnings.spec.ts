import type { LinkedPage } from '@backoffice/domain/links';

import { getTranslator } from '@backoffice/i18n/messages';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { LinkWarnings } from './LinkWarnings';
import { contentText } from './text';

const text = contentText(getTranslator()).links;
const page = (path: string, more: Partial<LinkedPage> = {}): LinkedPage => ({
  id: `id${path}`,
  path,
  title: `Título de ${path}`,
  shown: true,
  anchors: [],
  shownAnchors: [],
  links: [],
  shownLinks: [],
  ...more,
});
const said = (body: string, pages: LinkedPage[]): string =>
  renderToStaticMarkup(
    createElement(LinkWarnings, {
      id: 'x',
      path: '/pausa',
      page: { title: 'La pausa', description: null, body },
      site: { pages, redirects: [] },
      text,
    }),
  );

describe('the links to look at, under a page’s text (content spec §4)', () => {
  it('say nothing while each leads where it says', () => {
    expect(said('# Riesgos\n\n[a](#riesgos) y [b](/debate)', [page('/debate')])).toBe('');
  });

  it('say which don’t, and why', () => {
    const out = said('[a](/nada), [b](/debate#parte) y [c](/borrador)', [
      page('/debate'),
      page('/borrador', { shown: false }),
    ]);
    expect(out).toContain('/nada: no hay ninguna página en esa dirección.');
    expect(out).toContain('/debate#parte: la página /debate no tiene ningún apartado');
    expect(out).toContain('/borrador: todavía no está publicado.');
  });

  it('say who links to a heading that is no longer here, with the way there', () => {
    const links = [{ path: '/pausa', anchor: 'riesgos' }];
    const debate = page('/debate', { links, shownLinks: links });
    expect(said('# Riesgos', [debate])).toBe('');
    const out = said('# Peligros', [debate]);
    expect(out).toContain('href="/contenido/id/debate"');
    expect(out.match(/enlaza al apartado «#riesgos»/gu)).toHaveLength(1);
  });
});
