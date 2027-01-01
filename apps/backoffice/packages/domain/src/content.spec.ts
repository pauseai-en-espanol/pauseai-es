import { describe, expect, it } from 'vitest';

import {
  contentProblems,
  inSectionOrder,
  isToLookThrough,
  MAX_LAYERS,
  orderOf,
  partsChanged,
  sectionBlock,
  sectionShownIn,
  textParts,
} from './content.js';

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

  describe('a scene (§4b)', () => {
    const layer = (attributes = '') => `::capa{imagen="${IMAGE}"${attributes}}`;
    const scene = (inside: string, attributes = 'descripcion="Un dibujo"') =>
      `:::escena{${attributes}}\n${inside}\n:::`;

    it('takes its layers, each with what it does', () => {
      const layers = [
        layer(),
        layer(' hace="quieta"'),
        layer(' hace="entra" por="izquierda" cuanto="27" a="95"'),
        layer(' hace="sale" por="derecha" cuanto="100" de="5"'),
        layer(' hace="aparece" de="0" a="100"'),
        layer(' hace="descubre" desde="33 14"'),
      ].join('\n');
      const attributes = 'descripcion="Un robot, y una mano" encuadre="50 0" recorte="28"';
      expect(contentProblems(scene(layers, attributes))).toEqual([]);
    });

    it('says what is seen in it, for whoever can’t', () => {
      for (const attributes of ['', 'descripcion=""', 'descripcion=" "']) {
        expect(contentProblems(scene(layer(), attributes)), attributes).toEqual([
          { kind: 'blockAttribute', line: 1, name: 'escena', attribute: 'descripcion' },
        ]);
      }
    });

    it('refuses a value that is none of its own', () => {
      const wrong: [string, string][] = [
        ['hace', 'gira'],
        ['por', 'detrás'],
        ['cuanto', '101'],
        ['cuanto', '-5'],
        ['de', '5%'],
        ['a', '05'],
        ['desde', '33'],
        ['desde', '33 140'],
      ];
      for (const [attribute, value] of wrong) {
        expect(contentProblems(scene(layer(` ${attribute}="${value}"`))), value).toEqual([
          { kind: 'blockAttribute', line: 2, name: 'capa', attribute },
        ]);
      }
      expect(contentProblems(scene('::capa'))).toEqual([
        { kind: 'blockAttribute', line: 2, name: 'capa', attribute: 'imagen' },
      ]);
      expect(contentProblems(scene('::capa{imagen="https://ejemplo.test/a.png"}'))).toEqual([
        { kind: 'blockAttribute', line: 2, name: 'capa', attribute: 'imagen' },
      ]);
      for (const [attribute, value] of [
        ['recorte', '61'],
        ['encuadre', 'arriba'],
      ]) {
        expect(
          contentProblems(scene(layer(), `descripcion="Un dibujo" ${attribute}="${value}"`)),
        ).toEqual([{ kind: 'blockAttribute', line: 1, name: 'escena', attribute }]);
      }
    });

    it('has layers and nothing else, as many as may be loaded', () => {
      const holds = {
        kind: 'blockHolds',
        line: 1,
        name: 'escena',
        other: 'capa',
        most: MAX_LAYERS,
      };
      expect(contentProblems(scene(''))).toEqual([holds]);
      expect(contentProblems(scene(`${layer()}\n\nTexto.`))).toEqual([holds]);
      expect(contentProblems(scene('::video{youtube="dQw4w9WgXcQ"}'))).toEqual([holds]);
      const layers = (count: number) => Array.from({ length: count }, () => layer()).join('\n');
      expect(contentProblems(scene(layers(MAX_LAYERS)))).toEqual([]);
      expect(contentProblems(scene(layers(MAX_LAYERS + 1)))).toEqual([holds]);
    });

    it('is the only place for a layer', () => {
      expect(contentProblems(layer())).toEqual([
        { kind: 'blockWithin', line: 1, name: 'capa', other: 'escena' },
      ]);
      expect(contentProblems(`:::recuadro\n${layer()}\n:::`)).toEqual([
        { kind: 'blockWithin', line: 2, name: 'capa', other: 'escena' },
      ]);
    });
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
    const question = page('/riesgos/una', '¿Europa puede?');
    expect(inSectionOrder([race, question, news], '')).toEqual([question, news, race]);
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

  it('are seen as cards unless their block says as questions, or is the one of before', () => {
    for (const [body, shown] of [
      ['Texto.\n\n::subpaginas\n\nMás.', { view: 'cards', order: '' }],
      ['::subpaginas{como="tarjetas" orden="empleo"}', { view: 'cards', order: 'empleo' }],
      ['::subpaginas{orden="empleo" como="preguntas"}', { view: 'questions', order: 'empleo' }],
      ['::dudas', { view: 'questions', order: '' }],
      ['::dudas{temas="Uno, dos"}', { view: 'questions', order: '' }],
    ] as const) {
      expect(sectionShownIn(body), body).toEqual(shown);
      expect(contentProblems(body), body).toEqual([]);
      expect(isToLookThrough(body), body).toBe(true);
    }
    for (const body of ['Texto.', 'Con ::subpaginas dentro.', ':::cita\nUno.\n:::']) {
      expect(sectionShownIn(body), body).toBeUndefined();
      expect(isToLookThrough(body), body).toBe(false);
    }
    expect(contentProblems('::subpaginas{como="lista"}')).toEqual([
      { kind: 'blockAttribute', line: 1, name: 'subpaginas', attribute: 'como' },
    ]);
  });

  it('are written in the block as they are read', () => {
    const order = orderOf([race, news, work]);
    expect(order).toBe('la-carrera, noticias-falsas, empleo');
    for (const [shown, block] of [
      [{ view: 'cards', order: '' }, '::subpaginas'],
      [{ view: 'cards', order }, `::subpaginas{orden="${order}"}`],
      [{ view: 'questions', order: '' }, '::subpaginas{como="preguntas"}'],
      [{ view: 'questions', order }, `::subpaginas{como="preguntas" orden="${order}"}`],
    ] as const) {
      expect(sectionBlock(shown)).toBe(block);
      expect(contentProblems(block), block).toEqual([]);
      expect(sectionShownIn(block), block).toEqual(shown);
    }
  });
});

describe('partsChanged (content spec §3f)', () => {
  const ORIGINAL = [
    '# La propuesta',
    '',
    'Pedimos [una pausa](/pausa), como dice [el informe](https://ejemplo.test/informe).',
    '',
    `![Una pancarta](${IMAGE} "En [la plaza](https://ejemplo.test/plaza)")`,
    '',
    ':::recuadro{titulo="Qué es"}',
    'Un tratado.',
    ':::',
    '',
    '::subpaginas{orden="empleo, carrera"}',
  ].join('\n');

  it('takes a translation with everything of its original’s, said in another order', () => {
    const translation = [
      '# La proposta',
      '',
      'Com diu [l’informe](https://ejemplo.test/informe), demanem [una pausa](/pausa).',
      '',
      `![Una pancarta que ho demana](${IMAGE} "A [la plaça](https://ejemplo.test/plaza)")`,
      '',
      ':::recuadro{titulo="Què és"}',
      'Un tractat.',
      ':::',
      '',
      '::subpaginas{orden="empleo, carrera"}',
    ].join('\n');
    expect(partsChanged(ORIGINAL, translation)).toEqual({ missing: [], added: [] });
  });

  it('says what a translation lost, changed or made up', () => {
    const translation = [
      '## La proposta',
      '',
      'Demanem [una pausa](/ca/pausa), com diu [l’informe](https://ejemplo.test/informe).',
      'I [una altra vegada](https://ejemplo.test/informe).',
      '',
      ':::recuadro',
      'Un tractat.',
      ':::',
      '',
      '::subpaginas{orden="feina, cursa"}',
    ].join('\n');
    expect(partsChanged(ORIGINAL, translation)).toEqual({
      missing: [
        '#',
        '/pausa',
        IMAGE,
        'https://ejemplo.test/plaza',
        ':::recuadro titulo',
        '::subpaginas orden="empleo, carrera"',
      ],
      added: [
        '##',
        '/ca/pausa',
        'https://ejemplo.test/informe',
        ':::recuadro',
        '::subpaginas orden="feina, cursa"',
      ],
    });
  });
});

describe('what a body says, piece by piece (content spec §6)', () => {
  const parts = (...body: string[]) =>
    textParts(body.join('\n\n')).map(({ text, section }) => [text, section?.anchor ?? null]);

  it('is its words alone, each with the heading it’s under, as the page names it', () => {
    expect(
      parts(
        'Antes, a las 10:30.',
        '## Qué pedimos',
        'Un **acuerdo** [internacional](https://example.org/a).\nY más.',
        '- Uno\n- Dos\n  - Tres',
        '## Qué pedimos',
        '> Citado',
      ),
    ).toEqual([
      ['Antes, a las 10:30.', null],
      ['Un acuerdo internacional. Y más.', 'que-pedimos'],
      ['Uno', 'que-pedimos'],
      ['Dos', 'que-pedimos'],
      ['Tres', 'que-pedimos'],
      ['Citado', 'que-pedimos-2'],
    ]);
  });

  it('has what blocks, tables and the pictures’ captions say, and nothing of how they are written', () => {
    const id = '0198a000-0000-7000-8000-000000000001';
    expect(
      parts(
        ':::recuadro{titulo="Ojo"}\nDentro.\n:::',
        ':::cita{fuente="Persona de ejemplo"}\nDicho.\n:::',
        '| Uno | Dos |\n| --- | --- |\n| Tres | **Cuatro** |',
        `![Lo que se ve](imagen:${id} "Al [pie](/pausa)")`,
        `:::escena{descripcion="Una calle"}\n::capa{imagen="imagen:${id}"}\n:::`,
        '::subpaginas{como="preguntas"}',
        '::video{youtube="abcdefghijk"}',
      ).map(([text]) => text),
    ).toEqual([
      'Ojo',
      'Dentro.',
      'Persona de ejemplo',
      'Dicho.',
      'Uno · Dos',
      'Tres · Cuatro',
      'Al pie',
    ]);
  });
});
