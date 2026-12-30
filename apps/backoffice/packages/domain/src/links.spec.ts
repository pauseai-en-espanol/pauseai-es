import { describe, expect, it } from 'vitest';

import { indexOf, sectionsOf } from './content.js';
import {
  goneIn,
  linkedIn,
  type LinkedPage,
  linkProblems,
  lostSections,
  outsideLinks,
  outsideLinksIn,
  siteLinks,
} from './links.js';

const page = (path: string, more: Partial<LinkedPage> = {}): LinkedPage => ({
  id: `id-${path}`,
  path,
  title: `Título de ${path}`,
  shown: true,
  anchors: [],
  shownAnchors: [],
  links: [],
  shownLinks: [],
  ...more,
});

describe('a page’s sections (content spec §4)', () => {
  it('have the address their heading’s words give, without accents, signs or capitals', () => {
    const body = '# ¿Qué es la **IA**?\n\nTexto.\n\n## Año 2026: `código` y más\n\n# ¡!';
    expect(sectionsOf(body)).toEqual([
      { anchor: 'que-es-la-ia', title: '¿Qué es la IA?' },
      { anchor: 'ano-2026-codigo-y-mas', title: 'Año 2026: código y más' },
      { anchor: 'apartado', title: '¡!' },
    ]);
  });

  it('never share one, nor take the page’s own', () => {
    expect(
      sectionsOf('# Riesgos\n\n# Riesgos 2\n\n# Riesgos\n\n# Contenido').map(
        ({ anchor }) => anchor,
      ),
    ).toEqual(['riesgos', 'riesgos-2', 'riesgos-3', 'contenido-2']);
  });

  it('are those inside a block too', () => {
    expect(sectionsOf(':::recuadro\n# Dentro\n:::')).toEqual([
      { anchor: 'dentro', title: 'Dentro' },
    ]);
  });
});

describe('a page’s index (content spec §4)', () => {
  it('names its main headings, with the addresses they have in the page', () => {
    expect(indexOf('# Uno\n\n## Dentro\n\n# *Uno*\n\n# Dos')).toEqual([
      { anchor: 'uno', title: 'Uno' },
      { anchor: 'uno-2', title: 'Uno' },
      { anchor: 'dos', title: 'Dos' },
    ]);
    // Whatever the level they are written with.
    expect(indexOf('## Uno\n\n### Dentro\n\n## Dos').map(({ title }) => title)).toEqual([
      'Uno',
      'Dos',
    ]);
  });

  it('leaves out a block’s, whose address the others still count', () => {
    expect(indexOf(':::recuadro\n# Uno\n:::\n\n# Uno\n\n# Dos')).toEqual([
      { anchor: 'uno-2', title: 'Uno' },
      { anchor: 'dos', title: 'Dos' },
    ]);
  });

  it('is none for a single heading, or for a page to look through', () => {
    expect(indexOf('Texto.')).toEqual([]);
    expect(indexOf('# Uno\n\n## Dentro\n\n## Más')).toEqual([]);
    expect(indexOf('# Uno\n\n# Dos\n\n::subpaginas')).toEqual([]);
    expect(indexOf('# Uno\n\n# Dos\n\n::dudas')).toEqual([]);
  });
});

describe('siteLinks', () => {
  it('are those to the site’s pages, once each, with the part they lead to', () => {
    const text = [
      '[uno](/pausa#riesgos), [uno otra vez](/pausa#riesgos), [dos](/pausa/), [tres](#aqui) y [cuatro][c].',
      '',
      '[fuera](https://ejemplo.test/pausa#riesgos), [portada](/), [correo](mailto:hola@ejemplo.test), [nada](//otra.test)',
      '',
      '![Foto](imagen:0193b3c2-0000-7000-8000-000000000001 "De [quien la hizo](/autoria)")',
      '',
      '[c]: /riesgos/empleo?x=1#la%20parte',
    ].join('\n');
    expect(siteLinks([text, '[más](/mas)'], '/esta')).toEqual([
      { path: '/pausa', anchor: 'riesgos' },
      { path: '/pausa', anchor: null },
      { path: '/esta', anchor: 'aqui' },
      { path: '/autoria', anchor: null },
      { path: '/riesgos/empleo', anchor: 'la parte' },
      { path: '/mas', anchor: null },
    ]);
  });
});

describe('linkProblems', () => {
  const site = {
    pages: [
      page('/pausa', { anchors: ['nuevo'], shownAnchors: ['riesgos'] }),
      page('/borrador', { shown: false, anchors: ['algo'] }),
    ],
    redirects: [{ from: '/pause', to: '/pausa' }],
    gone: [],
  };
  const problems = (...links: string[]) =>
    linkProblems(
      {
        path: '/esta',
        anchors: ['aqui'],
        links: siteLinks([links.map((link) => `[x](${link})`).join(' ')], '/esta'),
      },
      site,
    ).map(({ kind, path, anchor }) => [kind, path, anchor]);

  it('are none for what the site shows, or this page has, by an old address too', () => {
    expect(problems('/pausa', '/pausa#riesgos', '/pause#riesgos', '#aqui', '/esta#aqui')).toEqual(
      [],
    );
  });

  it('say what isn’t there, and what the site doesn’t show yet', () => {
    expect(problems('/nada', '/pausa#otra', '#otra', '/borrador', '/pausa#nuevo')).toEqual([
      ['noPage', '/nada', null],
      ['noSection', '/pausa', 'otra'],
      ['noSection', '/esta', 'otra'],
      ['notShown', '/borrador', null],
      ['notShown', '/pausa', 'nuevo'],
    ]);
  });
});

describe('lostSections', () => {
  it('are what other pages link to and this one no longer has, by an old address too', () => {
    const site = {
      pages: [
        page('/debate', {
          links: [
            { path: '/pausa', anchor: 'riesgos' },
            { path: '/pausa', anchor: 'sigue' },
            { path: '/pausa', anchor: null },
            { path: '/otra', anchor: 'riesgos' },
          ],
        }),
        page('/vieja', {
          links: [{ path: '/pause', anchor: 'riesgos' }],
          shownLinks: [
            { path: '/pause', anchor: 'riesgos' },
            { path: '/pausa', anchor: 'antes' },
          ],
        }),
        page('/pausa', { links: [{ path: '/pausa', anchor: 'riesgos' }] }),
      ],
      redirects: [{ from: '/pause', to: '/pausa' }],
      gone: [],
    };
    expect(
      lostSections({ path: '/pausa', anchors: ['sigue'] }, site).map(({ anchor, from }) => [
        anchor,
        from.path,
      ]),
    ).toEqual([
      ['riesgos', '/debate'],
      ['riesgos', '/vieja'],
      ['antes', '/vieja'],
    ]);
  });
});

describe('the links to other sites (content spec §4)', () => {
  it('are each page’s once, as a browser writes its address, wherever the text has it', () => {
    expect(
      outsideLinks([
        '[una](https://Ejemplo.test/a#parte), [otra vez](https://ejemplo.test/a) y https://ejemplo.test/b?c=1',
        '[ref][1]\n\n[1]: http://ejemplo.test/ref',
        '![Algo](imagen:0190f8c4-0000-7000-8000-000000000001 "De [alguien](https://ejemplo.test/foto)")',
        ':::recuadro\n[dentro](https://ejemplo.test/dentro)\n:::',
      ]),
    ).toEqual([
      'https://ejemplo.test/a',
      'https://ejemplo.test/b?c=1',
      'http://ejemplo.test/ref',
      'https://ejemplo.test/foto',
      'https://ejemplo.test/dentro',
    ]);
  });

  it('are neither the site’s own nor what isn’t a page', () => {
    expect(
      outsideLinks([
        '[a](/pausa) [b](#parte) [c](mailto:hola@ejemplo.test) [d](https://) ' +
          `[e](https://ejemplo.test/${'x'.repeat(2000)})`,
      ]),
    ).toEqual([]);
  });

  it('are found wherever a document has an address or a text', () => {
    expect(
      outsideLinksIn({
        menu: [{ label: 'Fuera', url: 'https://ejemplo.test/EE._UU.' }, { page: 'x' }],
        blocks: [{ type: 'text', text: 'Lee [esto](https://ejemplo.test/esto).', columns: 2 }],
        icons: [{ icon: 'mail', url: 'mailto:hola@ejemplo.test' }],
        none: null,
      }),
    ).toEqual(['https://ejemplo.test/EE._UU.', 'https://ejemplo.test/esto']);
  });

  it('are said when they lead nowhere any more, whatever part of the page they name', () => {
    const gone = [
      { url: 'https://ejemplo.test/no-esta', since: '2026-12-01T03:00:00Z' },
      { url: 'https://ejemplo.test/otra', since: '2026-12-01T03:00:00Z' },
    ];
    expect(goneIn(['[a](https://ejemplo.test/no-esta#parte)'], { gone })).toEqual([gone[0]]);
    expect(goneIn(['Ya sin el enlace.'], { gone })).toEqual([]);
  });
});

describe('all that a page has of links, read at once', () => {
  it('is what each of its texts would give, with the parts of the first alone', () => {
    const body =
      '# Una parte\n\n[otra](/otra#parte), [aquí](#una-parte) y [fuera](https://ejemplo.test/a#b)';
    const more = '# Otra parte\n\n[tercera](/tercera) y [otra](/otra#parte)';
    const read = linkedIn([body, more], '/una');
    expect(read).toEqual({
      anchors: ['una-parte'],
      links: siteLinks([body, more], '/una'),
      outside: outsideLinks([body, more]),
    });
    expect(read.links.map(({ path }) => path)).toEqual(['/otra', '/una', '/tercera']);
    expect(read.outside).toEqual(['https://ejemplo.test/a']);
    expect(linkedIn([], '/una')).toEqual({ anchors: [], links: [], outside: [] });
  });
});
