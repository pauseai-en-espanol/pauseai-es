import type { ShownCover, SiteImage } from '@backoffice/domain/images';

import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import type { ReadPage } from './section';

import { Body } from './Body';

const html = (body: string): string => renderToStaticMarkup(createElement(Body, { body }));

/** A page right under another, as the site lists it. */
const pageAt = (path: string, title: string, more: Partial<ReadPage> = {}): ReadPage => ({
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
  ...more,
});
const withUnder = (body: string, under: ReadPage[]): string =>
  renderToStaticMarkup(createElement(Body, { body, under }));

describe('a section’s pages as questions (content spec §3d)', () => {
  const question = (path: string, title: string, more: Partial<ReadPage> = {}) =>
    pageAt(path, title, { answer: `Respuesta de **${title}**.`, ...more });
  const RULES = { theme: 'Reglas', position: 0 };
  const CONTROL = { theme: 'Control', position: 1 };
  const PAGES = [
    question('/dudas/una', '¿Una?', RULES),
    question('/dudas/otra', '¿Otra?', { ...CONTROL, claim: 'Otra cosa.', hasMore: true }),
  ];
  const BLOCK = '::subpaginas{como="preguntas"}';
  const listed = (out: string) =>
    [...out.matchAll(/<summary[^>]*><span>(?:<span[^>]*>([^<]*)<\/span>)?<h2[^>]*>([^<]*)</gu)].map(
      ([, theme, title]) => [theme, title],
    );

  it('are all there without scripts, by theme in their section’s order, each with its answer and its address', () => {
    for (const body of [BLOCK, '::dudas', '::dudas{temas="Control, Reglas"}']) {
      const out = withUnder(body, PAGES);
      expect(listed(out)).toEqual([
        ['Reglas', '¿Una?'],
        ['Control', '¿Otra?'],
      ]);
      expect(out).toContain('Respuesta de <strong>¿Una?</strong>.');
      expect(out).toMatch(/<a [^>]*href="\/dudas\/una"[^>]*>Ver sus fuentes<\/a>/u);
      expect(out).toMatch(/<a [^>]*href="\/dudas\/otra"[^>]*>Leer la respuesta completa/u);
      expect(out).toContain('«Otra cosa.»');
      expect(out).toContain('2 preguntas');
      expect(out.match(/<details/gu)).toHaveLength(2);
      expect(out).not.toContain('<details open');
    }
  });

  it('come as their block orders them within each theme, those under none last', () => {
    const pages = [
      ...PAGES,
      question('/dudas/alta', '¿Alta?', CONTROL),
      question('/dudas/b', '¿B?'),
    ];
    const titles = (body: string) => listed(withUnder(body, pages)).map(([, title]) => title);
    expect(titles(BLOCK)).toEqual(['¿Una?', '¿Alta?', '¿Otra?', '¿B?']);
    expect(titles('::subpaginas{como="preguntas" orden="b, otra"}')).toEqual([
      '¿Una?',
      '¿Otra?',
      '¿Alta?',
      '¿B?',
    ]);
    expect(withUnder(BLOCK, pages)).toMatch(/<button[^>]*>Otros temas<\/button>/u);
  });

  it('say their theme only where there are more, and need none', () => {
    expect(listed(withUnder(BLOCK, PAGES.slice(0, 1)))).toEqual([[undefined, '¿Una?']]);
    const without = withUnder(BLOCK, [
      question('/preguntas/a', '¿A?'),
      question('/preguntas/b', '¿B?'),
    ]);
    expect(listed(without)).toEqual([
      [undefined, '¿A?'],
      [undefined, '¿B?'],
    ]);
    expect(without).not.toContain('<button type="button" class="" aria-pressed');
    expect(without).not.toContain('Otros temas');
  });

  it('open what they are about where they have no short answer, and lead to the page', () => {
    const out = withUnder(BLOCK, [pageAt('/preguntas/a', '¿A?', { description: 'De qué trata.' })]);
    expect(out).toContain('De qué trata.');
    expect(out).toMatch(/<a [^>]*href="\/preguntas\/a"[^>]*>Leer la página entera<\/a>/u);
  });

  it('are nothing while none is published', () => {
    expect(withUnder(`Antes.\n\n${BLOCK}`, [])).not.toContain('role="search"');
  });
});

describe('a page’s body (content spec §4)', () => {
  it('has an address for each heading, and never a link within another', () => {
    const out = html('# Con [enlace](/pausa)\n\n# Riesgos\n\n# Riesgos');
    expect(out).toMatch(
      /<h2 id="con-enlace"[^>]*>Con <a [^>]*href="\/pausa"[^>]*>enlace<\/a><\/h2>/u,
    );
    expect([...out.matchAll(/<h2 id="([^"]*)"/gu)].map(([, id]) => id)).toEqual([
      'con-enlace',
      'riesgos',
      'riesgos-2',
    ]);
  });

  it('renders Markdown, its headings one level below the page’s title', () => {
    const out = html(
      '# Sección\n\n## Apartado\n\nTexto con **negrita** y _cursiva_.\n\n1. uno\n2. dos',
    );
    expect(out).toMatch(/<h2 id="seccion"[^>]*><a [^>]*href="#seccion"[^>]*>Sección<\/a><\/h2>/u);
    expect(out).toMatch(
      /<h3 id="apartado"[^>]*><a [^>]*href="#apartado"[^>]*>Apartado<\/a><\/h3>/u,
    );
    expect(out).toContain('<strong>negrita</strong>');
    expect(out).toContain('<em>cursiva</em>');
    expect(out).toContain('<ol><li>');
    expect(html('3. tres\n4. cuatro')).toContain('<ol start="3">');
  });

  it('passes no HTML through, and makes links only of the site’s pages, the web, mail and phones', () => {
    const out = html(
      '<script>alert(1)</script>\n\n[ruta](/riesgos) [web](https://pauseai.info/) [correo](mailto:hola@ejemplo.test) [malo](javascript:alert(1)) [otro](//ejemplo.test/x)',
    );
    expect(out).not.toContain('<script');
    expect(out).not.toContain('alert(1)</script>');
    expect(out).toContain('href="/riesgos"');
    expect(out).toMatch(/<a href="https:\/\/pauseai\.info\/" class="[^"]+">web<\/a>/u);
    expect(out).toContain('href="mailto:hola@ejemplo.test"');
    expect(out).not.toContain('javascript:');
    expect(out).not.toContain('//ejemplo.test');
    expect(out).toContain('<span>malo</span>');
  });

  it('renders the info box and the quote, the join form as Global’s embed, and a video as a link', () => {
    const out = html(
      [
        ':::recuadro{titulo="¿Qué es?"}',
        'Dentro.',
        ':::',
        '',
        ':::cita{fuente="Una fuente"}',
        'Una frase.',
        ':::',
        '',
        '::formulario-inscripcion',
        '',
        '::video{youtube="dQw4w9WgXcQ"}',
      ].join('\n'),
    );
    expect(out).toMatch(/<aside[^>]*><p[^>]*>¿Qué es\?<\/p><p>Dentro\.<\/p><\/aside>/u);
    expect(out).toContain('<figcaption>— Una fuente</figcaption>');
    expect(out).toContain('src="https://pauseai.info/embed/onboarding-form?bg=fff&amp;locale=es"');
    expect(out).toContain('href="https://pauseai.info/join"');
    expect(out).toMatch(
      /<a href="https:\/\/www\.youtube\.com\/watch\?v=dQw4w9WgXcQ" class="[^"]+">Ver el vídeo en YouTube<\/a>/u,
    );
    expect(out).not.toContain('youtube.com/embed');
  });

  describe('a picture of the site’s own (content spec §3)', () => {
    const [ONE, SMALL] = [
      '0193b3c2-0000-7000-8000-000000000001',
      '0193b3c2-0000-7000-8000-000000000002',
    ];
    const images = [
      { id: ONE, alt: 'Como en la biblioteca', width: 1200, height: 800, credit: null },
      { id: SMALL, alt: '', width: 300, height: 300, credit: null },
    ];
    const drawn = (body: string, credit: SiteImage['credit'] = null) =>
      renderToStaticMarkup(
        createElement(Body, { body, images: images.map((image) => ({ ...image, credit })) }),
      );

    it('is a figure by itself, in every width it has, with its caption and the links it has', () => {
      const out = drawn(
        `Antes.\n\n![Una marcha](imagen:${ONE} "Foto: [autoría](https://ejemplo.test/a), CC BY")`,
      );
      expect(out).toMatch(/<p>Antes\.<\/p><figure[^>]*><img /u);
      expect(out).toContain(`src="/api/image/${ONE}/960"`);
      expect(out).toContain(
        `srcSet="${[480, 960, 1200].map((width) => `/api/image/${ONE}/${width} ${width}w`).join(', ')}"`,
      );
      expect(out).toMatch(/width="1200" height="800" alt="Una marcha" loading="lazy"/u);
      expect(out).toMatch(
        /<figcaption>Foto: <a href="https:\/\/ejemplo\.test\/a" class="[^"]+">autoría<\/a>, CC BY<\/figcaption>/u,
      );
    });

    it('says what the library says of it where the page says nothing, and nothing if it only decorates', () => {
      expect(drawn(`![](imagen:${ONE})`)).toContain('alt="Como en la biblioteca"');
      const decorative = drawn(`![](imagen:${SMALL})`);
      expect(decorative).toContain('alt=""');
      expect(decorative).toContain(`src="/api/image/${SMALL}/300"`);
      expect(decorative).not.toContain('<figcaption');
    });

    it('has whose it is under it, with its caption or without one, unless that says so', () => {
      const credit = { text: 'Foto: Persona de ejemplo', url: null };
      const under = (body: string, by: SiteImage['credit'] = credit) =>
        /<figcaption>(.*)<\/figcaption>/u
          .exec(drawn(body, by))?.[1]
          ?.replaceAll(/ class="[^"]*"/gu, '');
      expect(under(`![](imagen:${ONE})`)).toBe('<span>Foto: Persona de ejemplo</span>');
      expect(under(`![](imagen:${ONE} "En una plaza")`)).toBe(
        'En una plaza<span>Foto: Persona de ejemplo</span>',
      );
      expect(under(`![](imagen:${ONE} "En una plaza. Foto: *Persona de ejemplo*")`)).toBe(
        'En una plaza. Foto: <em>Persona de ejemplo</em>',
      );
      const url = 'https://ejemplo.test/persona';
      expect(under(`![](imagen:${ONE})`, { ...credit, url })).toBe(
        `<span><a href="${url}">Foto: Persona de ejemplo</a></span>`,
      );
      // Among words, right after it.
      expect(drawn(`Con ![pausa](imagen:${SMALL}) aquí.`, credit)).toMatch(
        /\/><small[^>]*> \(Foto: Persona de ejemplo\)<\/small> aquí\./u,
      );
    });

    it('goes in a line with its words, and is nothing where there isn’t one', () => {
      expect(drawn(`Un icono ![pausa](imagen:${SMALL}) aquí.`)).toMatch(
        /<p>Un icono <img [^>]*alt="pausa"[^>]*\/> aquí\.<\/p>/u,
      );
      const none = html(`![Una foto](imagen:${ONE} "Pie")`);
      expect(none).not.toContain('<img');
      expect(none).not.toContain('<fig');
      expect(drawn('![Fuera](https://ejemplo.test/a.png)')).not.toContain('<img');
    });
  });

  describe('a scene (content spec §4b)', () => {
    const [BACK, FRONT] = [
      '0193b3c2-0000-7000-8000-000000000001',
      '0193b3c2-0000-7000-8000-000000000002',
    ];
    const credit = { text: 'Ilustración: Persona de ejemplo', url: null };
    const images = [BACK, FRONT].map((id) => ({ id, alt: '', width: 750, height: 330, credit }));
    const block = (...layers: string[]) =>
      [
        ':::escena{descripcion="Un robot quita un billete" recorte="20" encuadre="50 10"}',
        ...layers,
        ':::',
      ].join('\n');
    const both = block(
      `::capa{imagen="imagen:${BACK}"}`,
      `::capa{imagen="imagen:${FRONT}" hace="sale" por="derecha" cuanto="67" de="5"}`,
    );
    const drawn = (body: string, more: Partial<Parameters<typeof Body>[0]> = {}) =>
      renderToStaticMarkup(createElement(Body, { body, images, ...more }));

    it('is one picture for whoever can’t see it, its layers over one another', () => {
      const out = drawn(both);
      expect(out.match(/role="img" aria-label="Un robot quita un billete"/gu)).toHaveLength(1);
      expect([...out.matchAll(/<img src="\/api\/image\/([^/]+)\//gu)].map(([, id]) => id)).toEqual([
        BACK,
        FRONT,
      ]);
      expect(out.match(/ alt=""/gu)).toHaveLength(2);
      expect(out).toContain('--from:0.05;--to:1;--x:67%;--y:0%');
      expect(out).toContain('--shape:750 / 330;--shape-on-a-phone:600 / 330;--in-sight:50% 10%');
    });

    it('says once whose it is, and nothing where it isn’t said', () => {
      expect(drawn(both).match(/Ilustración: Persona de ejemplo/gu)).toHaveLength(1);
      const none = images.map((image) => ({ ...image, credit: null }));
      expect(drawn(both, { images: none })).not.toContain('<figcaption');
    });

    it('is asked for at once where the page starts with it, over its text, and later elsewhere', () => {
      const body = `${both}\n\nTexto.`;
      const opening = drawn(body, { part: 'opening' });
      expect(opening).toContain('fetchPriority="high"');
      expect(opening).not.toContain('Texto.');
      const rest = drawn(body, { part: 'rest' });
      expect(rest).toContain('<p>Texto.</p>');
      expect(rest).not.toContain('role="img"');
      expect(drawn(`Antes.\n\n${both}`, { part: 'rest' })).toMatch(
        /Antes\..*role="img".*loading="lazy"/u,
      );
    });

    it('goes on without a layer there isn’t, and is nothing without any', () => {
      const out = drawn(both, { images: images.slice(1) });
      expect(out.match(/<img/gu)).toHaveLength(1);
      expect(html(both)).not.toMatch(/role="img"|<fig/u);
    });

    it('shows what is uncovered around the mouse too, the same picture', () => {
      const out = drawn(block(`::capa{imagen="imagen:${BACK}" hace="descubre" desde="33 14"}`));
      expect(out.match(new RegExp(`src="/api/image/${BACK}/`, 'gu'))).toHaveLength(2);
      expect(out).toContain('--at:33% 14%');
    });
  });

  it('shows nothing for a video id that isn’t one, and inline names as written', () => {
    expect(html('::video{youtube="x"}')).not.toContain('youtube');
    expect(html('A las 10:30, Lugar:Madrid.')).toContain('A las 10:30, Lugar:Madrid.');
  });

  it('shows the pages under this one where the block is, and nothing when there are none', () => {
    const out = withUnder('Antes.\n\n::subpaginas\n\nDespués.', [
      pageAt('/riesgos/empleo', 'Empleo', { description: 'Qué cambia.' }),
    ]);
    expect(out).toMatch(/Antes\..*href="\/riesgos\/empleo".*Empleo.*Qué cambia\..*Después\./u);
    expect(html('Antes.\n\n::subpaginas')).not.toContain('<ul');
  });

  it('shows them in the order the block gives, numbered as they go', () => {
    const under = [
      pageAt('/riesgos/empleo', 'Empleo'),
      pageAt('/riesgos/noticias-falsas', 'Fake'),
      pageAt('/riesgos/la-carrera', 'Z'),
    ];
    const order = (body: string) =>
      [...withUnder(body, under).matchAll(/(\d\d)<\/p>.*?href="\/riesgos\/([a-z-]+)"/gu)].map(
        ([, number, name]) => `${number} ${name}`,
      );
    expect(order('::subpaginas{orden="la-carrera, noticias-falsas, empleo"}')).toEqual([
      '01 la-carrera',
      '02 noticias-falsas',
      '03 empleo',
    ]);
    expect(order('::subpaginas')).toEqual(['01 empleo', '02 noticias-falsas', '03 la-carrera']);
  });

  it('shows them under their themes’ names, where they have them, and goes on counting', () => {
    const out = withUnder('::subpaginas{orden="empleo"}', [
      pageAt('/riesgos/a', 'A', { theme: 'Mañana', position: 1 }),
      pageAt('/riesgos/b', 'B'),
      pageAt('/riesgos/c', 'C', { theme: 'Hoy', position: 0 }),
      pageAt('/riesgos/empleo', 'Empleo', { theme: 'Hoy', position: 0 }),
    ]);
    const seen = [
      ...out.matchAll(/<h2[^>]*><span>([^<]*)|(\d\d)<\/p><h(\d)[^>]*><a [^>]*>([^<]*)/gu),
    ];
    expect(seen.map(([, theme, number, level, title]) => theme ?? [number, level, title])).toEqual([
      'Hoy',
      ['01', '3', 'Empleo'],
      ['02', '3', 'C'],
      'Mañana',
      ['03', '3', 'A'],
      'Otros temas',
      ['04', '3', 'B'],
    ]);
  });

  it('shows each one’s cover over its title, around its point, and says whose it is', () => {
    const page = (name: string, cover: ShownCover | null) =>
      pageAt(`/riesgos/${name}`, name, { cover });
    const id = '0190f8c4-0000-7000-8000-000000000001';
    const cover: ShownCover = {
      id,
      alt: 'Una mano',
      width: 1000,
      height: 500,
      credit: { text: 'Foto: Persona de ejemplo', url: 'https://ejemplo.test' },
      x: 10,
      y: 90,
    };
    const drawn = (under: ReadPage[]) => withUnder('::subpaginas', under);
    const [first = '', second = ''] = drawn([page('a', cover), page('b', null)])
      .split('<li')
      .slice(1);
    expect(first).toContain(`src="/api/image/${id}/960"`);
    expect(first).toContain('object-position:10% 90%');
    // The title already says what it leads to; and the whole card is one link, so the credit isn't another.
    expect(first).toContain('alt=""');
    expect(first).toContain('Foto: Persona de ejemplo');
    expect(first.match(/<a /gu)).toHaveLength(1);
    // One without a cover, beside another that has one, has the brand's mark in its place.
    expect(second).not.toContain('<img');
    expect(second).toContain('<svg');
    expect(drawn([page('a', null), page('b', null)])).not.toMatch(/<img|<svg/u);
  });
});
