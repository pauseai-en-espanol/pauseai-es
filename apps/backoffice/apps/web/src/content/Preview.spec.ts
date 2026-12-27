import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { Preview } from './Preview';

const BLOCKS = {
  joinForm: 'Aquí va el formulario de inscripción.',
  video: 'Aquí va el vídeo de YouTube {id}.',
  image: 'Aquí va la imagen «{alt}».',
  quoteSource: '— {source}',
  subpages: 'Aquí van las páginas que cuelgan de esta.',
};

const html = (body: string): string =>
  renderToStaticMarkup(createElement(Preview, { body, text: BLOCKS }));

describe('the preview (content spec §4)', () => {
  it('renders Markdown, its headings two levels below the page’s', () => {
    const out = html(
      '# Título\n\n## Sección\n\nTexto con **negrita** y _cursiva_.\n\n- uno\n- dos\n\n| A | B |\n| - | - |\n| 1 | 2 |',
    );
    expect(out).toContain('<h3>Título</h3>');
    expect(out).toContain('<h4>Sección</h4>');
    expect(out).toContain('<strong>negrita</strong>');
    expect(out).toContain('<em>cursiva</em>');
    expect(out).toContain('<ul><li><p>uno</p></li>');
    expect(out).toContain('<th');
    expect(out).toContain('<td');
  });

  it('prints raw HTML as text, never as markup', () => {
    const out = html('<script>alert(1)</script>\n\nTexto con <b onclick="x()">negrita</b>.');
    expect(out).not.toContain('<script');
    expect(out).not.toContain('<b ');
    expect(out).toContain('&lt;script&gt;');
  });

  it('makes links only of the site’s paths, the web, mail and phones', () => {
    const out = html(
      '[web](https://pauseai.es/pausa) [ruta](/riesgos) [correo](mailto:hola@ejemplo.test) [malo](javascript:alert(1)) [datos](data:text/html,hola)',
    );
    expect(out).toContain(
      '<a href="https://pauseai.es/pausa" target="_blank" rel="noopener noreferrer">web</a>',
    );
    expect(out).toContain('<a href="/riesgos"');
    expect(out).toContain('<a href="mailto:hola@ejemplo.test"');
    expect(out).not.toContain('javascript:');
    expect(out).not.toContain('data:');
    expect(out).toContain('<span>malo</span>');
  });

  it('renders the site’s blocks, and says in words what it puts in place of the join form, a video and an image', () => {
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
        '',
        '![Una manifestación](imagen:0193b3c2-0000-7000-8000-000000000001)',
      ].join('\n'),
    );
    expect(out).toContain('<aside');
    expect(out).toContain('<strong>¿Qué es?</strong>');
    expect(out).toContain('<figcaption>— Una fuente</figcaption>');
    expect(out).toContain('Aquí va el formulario de inscripción.');
    expect(out).toContain('Aquí va el vídeo de YouTube dQw4w9WgXcQ.');
    expect(out).toContain('Aquí va la imagen «Una manifestación».');
    expect(out).not.toContain('<img');
    expect(out).not.toContain('<iframe');
  });

  it('prints an inline `:name` as it was written', () => {
    expect(html('A las 10:30, Lugar:Madrid.')).toContain('A las 10:30, Lugar:Madrid.');
    expect(html('Un :video{youtube="x"} en línea.')).toContain(':video{youtube=&quot;x&quot;}');
  });
});
