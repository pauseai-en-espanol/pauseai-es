import type { GoneLink, LinkedPage } from '@backoffice/domain/links';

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
const said = (body: string, pages: LinkedPage[], gone: GoneLink[] = []): string =>
  renderToStaticMarkup(
    createElement(LinkWarnings, {
      id: 'x',
      path: '/pausa',
      page: { title: 'La pausa', description: null, body },
      site: { pages, redirects: [], gone },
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

  it('say which of other sites’ is no longer there, until the text has it no more', () => {
    const gone = [{ url: 'https://ejemplo.test/no-esta', since: '2026-12-01T23:30:00Z' }];
    const out = said('[a](https://ejemplo.test/no-esta#parte)', [], gone);
    expect(out).toContain('href="https://ejemplo.test/no-esta"');
    // The day it was in Madrid.
    expect(out).toContain('Ya no existe, al menos desde el 2 de diciembre de 2026.');
    expect(said('[a](https://ejemplo.test/otra)', [], gone)).toBe('');
  });

  it('say its address as people read it', () => {
    const [url, wrong] = ['https://ejemplo.test/Convenci%C3%B3n', 'https://ejemplo.test/100%'];
    const since = '2026-12-01T03:00:00Z';
    const out = said(
      `<${url}> y <${wrong}>`,
      [],
      [
        { url, since },
        { url: wrong, since },
      ],
    );
    expect(out).toContain(`href="${url}"`);
    expect(out).toContain('>https://ejemplo.test/Convención</a>');
    expect(out).toContain(`>${wrong}</a>`);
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
