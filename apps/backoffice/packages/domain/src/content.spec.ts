import { describe, expect, it } from 'vitest';

import { contentProblems, inSectionOrder, sectionBlock } from './content.js';

const IMAGE = 'imagen:0193b3c2-0000-7000-8000-000000000001';

describe('contentProblems (content spec §4)', () => {
  it('takes Markdown: headings, lists, links, emphasis, quotes, tables, and code that shows HTML', () => {
    const body = [
      '# ¿Por qué pausar la IA avanzada?',
      '',
      'Texto con **negrita**, _cursiva_, ~~tachado~~ y un [enlace](https://pauseai.es/pausa). Nota: a las 10:30.',
      '',
      '- uno',
      '- dos',
      '',
      '> Una cita en Markdown.',
      '',
      '| Año | Hechos |',
      '| --- | ------ |',
      '| 2026 | Algo |',
      '',
      '```html',
      '<div class="info-box">dentro de un bloque de código no cuenta</div>',
      '```',
      '',
      'Y `<b>en línea</b>` dentro de código tampoco.',
    ].join('\n');
    expect(contentProblems(body)).toEqual([]);
  });

  it('refuses raw HTML, as a block, inline, or a comment, with its line', () => {
    expect(contentProblems('Hola\n\n<div class="info-box">\n\nTexto\n\n</div>')).toEqual([
      { kind: 'html', line: 3 },
      { kind: 'html', line: 7 },
    ]);
    expect(contentProblems('Texto con <b>negrita</b>.')).toEqual([
      { kind: 'html', line: 1 },
      { kind: 'html', line: 1 },
    ]);
    expect(contentProblems('<!-- un comentario -->')).toEqual([{ kind: 'html', line: 1 }]);
  });

  it('takes the named blocks written their way', () => {
    const body = [
      ':::recuadro{titulo="¿Qué es la interpretabilidad?"}',
      'Texto del recuadro, en **Markdown**.',
      ':::',
      '',
      ':::cita{fuente="Geoffrey Hinton, 2023"}',
      'Una frase.',
      ':::',
      '',
      ':::recuadro',
      'Sin título.',
      ':::',
      '',
      '::formulario-inscripcion',
      '',
      '::video{youtube="dQw4w9WgXcQ"}',
    ].join('\n');
    expect(contentProblems(body)).toEqual([]);
  });

  it('refuses an unknown block', () => {
    expect(contentProblems(':::caja\nTexto\n:::')).toEqual([
      { kind: 'unknownBlock', line: 1, name: 'caja' },
    ]);
    expect(contentProblems('::caja')).toEqual([{ kind: 'unknownBlock', line: 1, name: 'caja' }]);
  });

  it('reads an inline `:name` as text, never as a block', () => {
    expect(contentProblems('A las 10:30, Lugar:Madrid.')).toEqual([]);
    expect(contentProblems('Un :video{youtube="x"} en línea es texto.')).toEqual([]);
  });

  it('refuses a block in the wrong form', () => {
    expect(contentProblems('::recuadro')).toEqual([
      { kind: 'blockForm', line: 1, name: 'recuadro' },
    ]);
    expect(contentProblems(':::formulario-inscripcion\nTexto\n:::')).toEqual([
      { kind: 'blockForm', line: 1, name: 'formulario-inscripcion' },
    ]);
  });

  it("refuses an attribute a block doesn't take, a value it doesn't, and one it needs that's missing", () => {
    expect(contentProblems(':::recuadro{color="rojo"}\nTexto\n:::')).toEqual([
      { kind: 'blockAttribute', line: 1, name: 'recuadro', attribute: 'color' },
    ]);
    expect(contentProblems('::video{youtube="corto"}')).toEqual([
      { kind: 'blockAttribute', line: 1, name: 'video', attribute: 'youtube' },
    ]);
    expect(contentProblems('::video')).toEqual([
      { kind: 'blockAttribute', line: 1, name: 'video', attribute: 'youtube' },
    ]);
    expect(contentProblems(':::recuadro{titulo=" "}\nTexto\n:::')).toEqual([
      { kind: 'blockAttribute', line: 1, name: 'recuadro', attribute: 'titulo' },
    ]);
    expect(contentProblems('::formulario-inscripcion{pais="es"}')).toEqual([
      { kind: 'blockAttribute', line: 1, name: 'formulario-inscripcion', attribute: 'pais' },
    ]);
  });

  it('takes an uploaded image and refuses any other', () => {
    expect(contentProblems(`![Manifestación en Madrid](${IMAGE})`)).toEqual([]);
    expect(
      contentProblems(`![Una](${IMAGE} "Foto: [autoría](https://ejemplo.test), CC BY")`),
    ).toEqual([]);
    expect(
      contentProblems(`Antes.\n\n![Una](${IMAGE} "<b>no</b>") ![Otra](${IMAGE} "![x](${IMAGE})")`),
    ).toEqual([
      { kind: 'html', line: 3 },
      { kind: 'html', line: 3 },
      { kind: 'imageHere', line: 3 },
    ]);
    expect(contentProblems(`![Una](${IMAGE})`, false)).toEqual([{ kind: 'imageHere', line: 1 }]);
    expect(contentProblems('![Una foto](https://example.org/foto.jpg)')).toEqual([
      { kind: 'image', line: 1 },
    ]);
    expect(contentProblems('Texto\n\n![Una foto](/static/foto.jpg)')).toEqual([
      { kind: 'image', line: 3 },
    ]);
  });

  it('takes a section’s order as the names of its pages, and nothing else', () => {
    for (const order of ['empleo', 'la-carrera, noticias-falsas, empleo', 'la-carrera,empleo']) {
      expect(contentProblems(`::subpaginas{orden="${order}"}`), order).toEqual([]);
    }
    for (const order of ['', '/riesgos/empleo', 'Empleo', 'empleo,', 'uno dos', 'a, <b>']) {
      expect(contentProblems(`::subpaginas{orden="${order}"}`), order).toEqual([
        { kind: 'blockAttribute', line: 1, name: 'subpaginas', attribute: 'orden' },
      ]);
    }
  });

  it('refuses names inherited from Object, which are no block', () => {
    expect(contentProblems(':::constructor\nTexto\n:::')).toEqual([
      { kind: 'unknownBlock', line: 1, name: 'constructor' },
    ]);
    expect(contentProblems(':::recuadro{toString="x"}\nTexto\n:::')).toEqual([
      { kind: 'blockAttribute', line: 1, name: 'recuadro', attribute: 'toString' },
    ]);
  });
});

describe('a section’s pages (content spec §3b)', () => {
  const page = (path: string, title: string) => ({ path, title });
  const race = page('/riesgos/la-carrera', 'Secretismo');
  const news = page('/riesgos/noticias-falsas', 'Fake news');
  const work = page('/riesgos/empleo', 'Ámbito laboral');

  it('go by their title until they are given an order', () => {
    expect(inSectionOrder([race, news, work], undefined)).toEqual([work, news, race]);
    expect(inSectionOrder([race, news, work], null)).toEqual([work, news, race]);
  });

  it('go in their section’s order, and after them those it doesn’t name', () => {
    expect(inSectionOrder([work, news, race], 'la-carrera, noticias-falsas,empleo')).toEqual([
      race,
      news,
      work,
    ]);
    expect(inSectionOrder([race, news, work], 'noticias-falsas, ya-no-existe')).toEqual([
      news,
      work,
      race,
    ]);
  });

  it('are written in the block as they are read', () => {
    const block = sectionBlock([race, news, work]);
    expect(block).toBe('::subpaginas{orden="la-carrera, noticias-falsas, empleo"}');
    expect(contentProblems(block)).toEqual([]);
  });
});
