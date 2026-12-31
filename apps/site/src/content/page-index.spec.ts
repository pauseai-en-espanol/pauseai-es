import { indexOf } from '@backoffice/domain/content';
import { SitePage } from '@pauseai-es/site-ui/Page';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { Body } from './Body';
import { contentLink } from './draw';
import { IN_SPANISH } from './reading';

/** A page as the site draws it. */
const page = (body: string): string =>
  renderToStaticMarkup(
    SitePage({
      title: 'Título',
      index: { title: 'En esta página', sections: indexOf(body), link: contentLink(IN_SPANISH) },
      children: createElement(Body, { body }),
    }),
  );

describe('a page’s index (content spec §4)', () => {
  it('leads to the headings the page has, by their addresses, before its text', () => {
    const out = page('# Uno\n\nTexto.\n\n# Uno\n\n# ¿Y ahora qué?');
    const [, index = '', rest = ''] = /<nav[^>]*>(.*)<\/nav>(.*)/u.exec(out) ?? [];
    const led = [...index.matchAll(/href="#([^"]+)"/gu)].map(([, anchor]) => anchor);
    expect(led).toEqual(['uno', 'uno-2', 'y-ahora-que']);
    for (const anchor of led) {
      expect(rest).toContain(` id="${anchor}"`);
    }
    // Told by its own title.
    const id = /<nav aria-labelledby="([^"]+)"/u.exec(out)?.[1];
    expect(index).toContain(`<p id="${id}"`);
  });

  it('isn’t there for a page with a single part', () => {
    expect(page('# Uno\n\nTexto.')).not.toContain('<nav');
  });
});
