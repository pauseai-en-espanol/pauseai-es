import type { SiteImage } from '@backoffice/domain/images';

import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { Body } from './Body';

const html = (body: string): string => renderToStaticMarkup(createElement(Body, { body }));

describe('the doubts in a page (content spec §3d)', () => {
  const doubt = (path: string, title: string, theme: string) => ({
    path,
    title,
    theme,
    position: theme === 'Reglas' ? 0 : 1,
    claim: null,
    answer: `Respuesta de **${title}**.`,
    keywords: null,
    hasMore: false,
  });
  const doubts = [
    doubt('/dudas/una', '¿Una?', 'Reglas'),
    { ...doubt('/dudas/otra', '¿Otra?', 'Control'), claim: 'Otra cosa.', hasMore: true },
  ];
  const drawn = (body: string, all: typeof doubts = doubts) =>
    renderToStaticMarkup(createElement(Body, { body, doubts: all }));

  it('are all there without scripts, by theme in their page’s order, each with its answer and its address', () => {
    const out = drawn('::dudas{temas="Control, Reglas"}');
    const listed = [...out.matchAll(/<span[^>]*>([^<]*)<\/span><h2[^>]*>([^<]*)<\/h2>/gu)];
    expect(listed.map(([, theme, question]) => [theme, question])).toEqual([
      ['Reglas', '¿Una?'],
      ['Control', '¿Otra?'],
    ]);
    expect(out).toContain('Respuesta de <strong>¿Una?</strong>.');
    expect(out).toMatch(/<a [^>]*href="\/dudas\/una"[^>]*>Ver sus fuentes<\/a>/u);
    expect(out).toMatch(/<a [^>]*href="\/dudas\/otra"[^>]*>Leer la respuesta completa/u);
    expect(out).toContain('«Otra cosa.»');
    expect(out).toContain('2 dudas');
    expect(out.match(/<details/gu)).toHaveLength(2);
    expect(out).not.toContain('<details open');
  });

  it('say their theme only where there are more', () => {
    const card = /<span[^>]*>Reglas<\/span><h2/u;
    expect(drawn('::dudas')).toMatch(card);
    expect(drawn('::dudas', doubts.slice(0, 1))).not.toMatch(card);
  });

  it('are nothing while none is published', () => {
    expect(drawn('Antes.\n\n::dudas', [])).not.toContain('role="search"');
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

  it('shows nothing for a video id that isn’t one, and inline names as written', () => {
    expect(html('::video{youtube="x"}')).not.toContain('youtube');
    expect(html('A las 10:30, Lugar:Madrid.')).toContain('A las 10:30, Lugar:Madrid.');
  });

  it('shows the pages under this one where the block is, and nothing when there are none', () => {
    const subpages = [
      {
        kind: 'page' as const,
        path: '/riesgos/empleo',
        title: 'Empleo',
        description: 'Qué cambia.',
        happenedOn: null,
        byline: null,
        publishedAt: '2026-12-13T10:00:00+01:00',
      },
    ];
    const out = renderToStaticMarkup(
      createElement(Body, { body: 'Antes.\n\n::subpaginas\n\nDespués.', subpages }),
    );
    expect(out).toMatch(/Antes\..*href="\/riesgos\/empleo".*Empleo.*Qué cambia\..*Después\./u);
    expect(html('Antes.\n\n::subpaginas')).not.toContain('<ul');
  });

  it('shows them in the order the block gives, numbered as they go', () => {
    const page = (name: string, title: string) => ({
      kind: 'page' as const,
      path: `/riesgos/${name}`,
      title,
      description: null,
      happenedOn: null,
      byline: null,
      publishedAt: '2026-12-13T10:00:00+01:00',
    });
    const subpages = [
      page('empleo', 'Empleo'),
      page('noticias-falsas', 'Fake'),
      page('la-carrera', 'Z'),
    ];
    const order = (body: string) =>
      [
        ...renderToStaticMarkup(createElement(Body, { body, subpages })).matchAll(
          /(\d\d)<\/p>.*?href="\/riesgos\/([a-z-]+)"/gu,
        ),
      ].map(([, number, name]) => `${number} ${name}`);
    expect(order('::subpaginas{orden="la-carrera, noticias-falsas, empleo"}')).toEqual([
      '01 la-carrera',
      '02 noticias-falsas',
      '03 empleo',
    ]);
    expect(order('::subpaginas')).toEqual(['01 empleo', '02 noticias-falsas', '03 la-carrera']);
  });
});
