import type { Authorship } from '@backoffice/domain/authorship';
import type { PageCover } from '@backoffice/domain/images';

import { getTranslator } from '@backoffice/i18n/messages';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import type { Against } from './against';

import { Changes } from './Changes';
import { contentChanges, type Written } from './compare';
import { navigationText } from './navigation-text';
import { PagePreview } from './PagePreview';
import { PageVersion } from './PageViews';
import { contentText } from './text';

const asked = vi.hoisted(() => ({ view: '' }));
vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(asked.view === '' ? '' : `vista=${asked.view}`),
}));

const text = contentText(getTranslator());
const siteText = navigationText(getTranslator());
const page = (path: string, title: string, published = true) => ({
  id: path,
  kind: 'page' as const,
  path,
  title,
  description: `Sobre ${title}.`,
  cover: null as PageCover | null,
  published,
});
const PAGES = [
  page('/riesgos', 'Riesgos'),
  page('/riesgos/empleo', 'Empleo'),
  page('/riesgos/la-carrera', 'La carrera', false),
];
const preview = (body: string, more: Partial<Parameters<typeof PagePreview>[0]> = {}): string =>
  renderToStaticMarkup(
    createElement(PagePreview, {
      path: '/pausa',
      page: { title: 'La pausa', description: 'De qué va.', body },
      pages: PAGES,
      doubts: [],
      images: [],
      narrow: false,
      text: text.blocks,
      ...more,
    }),
  );

describe('a page’s preview (content spec §4)', () => {
  it('is the site’s page, its title a level under this screen’s and the body’s headings under it', () => {
    const out = preview('# Sección\n\n## Apartado\n\nTexto con **negrita**.');
    expect(out).toMatch(/<header[^>]*><h3[^>]*>La pausa<\/h3><p[^>]*>De qué va\.<\/p>/u);
    expect(out).toMatch(/<h4[^>]*>Sección<\/h4>/u);
    expect(out).toMatch(/<h5[^>]*>Apartado<\/h5>/u);
    expect(out).toContain('<strong>negrita</strong>');
  });

  it('has the covers of a section’s pages, while it’s written and as the site shows it', () => {
    const image = { id: 'foto', alt: 'Una mano', width: 1000, height: 500, credit: null };
    const pages = [PAGES[0]!, { ...PAGES[1]!, cover: { id: 'foto', x: 10, y: 90 } }, PAGES[2]!];
    const at = (more: Partial<Parameters<typeof PagePreview>[0]>) =>
      preview('::subpaginas', { path: '/riesgos', pages, images: [image], ...more });
    for (const out of [at({}), at({ onBody: () => undefined })]) {
      expect(out).toContain('src="/api/images/foto/960"');
      expect(out).toContain('object-position:10% 90%');
    }
    expect(at({ images: [] })).not.toContain('<img');
  });

  it('says how it was made under its title, or nothing where nobody has said it', () => {
    const page = { title: 'La pausa', description: 'De qué va.', body: 'Texto.' };
    const at = (authorship?: Authorship) =>
      preview('', { page: authorship ? { ...page, authorship } : page });
    const labels = (html: string) =>
      [
        ...(html.match(/<header.*?<\/header>/su)?.[0] ?? '').matchAll(
          /<li>.*?<\/svg>(.*?)<\/li>/gsu,
        ),
      ].map(([, label]) => label);
    expect(labels(at())).toEqual([]);
    expect(at({ written: null, translated: null })).toBe(at());
    expect(labels(at({ written: 'people', translated: null }))).toEqual(['Escrito por humanos']);
    expect(labels(at({ written: 'people', translated: 'ai' }))).toEqual([
      'Escrito por humanos',
      'Traducido con IA',
    ]);
    expect(labels(at({ written: null, translated: 'ai_reviewed' }))).toEqual([
      'Traducido con IA y revisado por humanos',
    ]);
  });

  it('has its section over the title, when the site shows it, and nothing otherwise', () => {
    const at = (path: string, pages = PAGES) => preview('Texto.', { path, pages });
    expect(at('/riesgos/empleo')).toMatch(/<p[^>]*>Riesgos<\/p><h3/u);
    expect(at('/riesgos/empleo', [page('/riesgos', 'Riesgos', false)])).toMatch(
      /<header[^>]*><h3/u,
    );
  });

  it('leads out only to the web, mail and phones, and says where a link to the site’s own pages would', () => {
    const out = preview(
      '[web](https://pauseai.info/) [ruta](/riesgos) [correo](mailto:hola@ejemplo.test) [malo](javascript:alert(1)) [datos](data:text/html,hola)',
    );
    expect(out).toMatch(
      /<a href="https:\/\/pauseai\.info\/" class="[^"]+" target="_blank" rel="noopener noreferrer">web<\/a>/u,
    );
    expect(out).toContain('<a href="mailto:hola@ejemplo.test"');
    expect(out).toMatch(/<span class="[^"]+" title="\/riesgos">ruta<\/span>/u);
    expect(out).not.toContain('javascript:');
    expect(out).not.toContain('data:');
    expect(out).toContain('<span>malo</span>');
  });

  it('prints raw HTML as text, never as markup', () => {
    const out = preview('<script>alert(1)</script>\n\nTexto con <b onclick="x()">negrita</b>.');
    expect(out).not.toContain('<script');
    expect(out).not.toContain('<b ');
    expect(out).toContain('&lt;script&gt;');
  });

  it('loads nothing from elsewhere: the join form is said in words, and a video is a link', () => {
    const out = preview('::formulario-inscripcion\n\n::video{youtube="dQw4w9WgXcQ"}');
    expect(out).toContain('Aquí va el formulario de inscripción.');
    expect(out).toContain('href="https://www.youtube.com/watch?v=dQw4w9WgXcQ"');
    expect(out).toContain('Ver el vídeo en YouTube');
    expect(out).not.toContain('<img');
    expect(out).not.toContain('<iframe');
  });

  it('shows a picture of the library with its caption, and says where one isn’t there', () => {
    const id = '0193b3c2-0000-7000-8000-000000000001';
    const body = `![Una marcha](imagen:${id} "Foto de [Persona de ejemplo](https://ejemplo.test/)")`;
    const images = [{ id, alt: 'Gente', width: 1000, height: 500, credit: null }];
    const out = preview(body, { images });
    expect(out).toMatch(
      new RegExp(`<figure[^>]*><img src="/api/images/${id}/960"[^>]*alt="Una marcha"`, 'u'),
    );
    expect(out).toMatch(/<figcaption>Foto de <a href="https:\/\/ejemplo\.test\/"/u);
    const none = preview(body);
    expect(none).toContain('Aquí va una imagen que no está en la biblioteca.');
    expect(none).not.toContain('<img');
  });

  it('has the scene it starts with over its text, and says where its pictures aren’t there', () => {
    const id = '0193b3c2-0000-7000-8000-000000000001';
    const body = `:::escena{descripcion="Un dibujo"}\n::capa{imagen="imagen:${id}" hace="entra"}\n:::\n\nTexto.`;
    const images = [{ id, alt: '', width: 750, height: 330, credit: null }];
    const out = preview(body, { images });
    expect(out).toMatch(
      /<\/header><div[^>]*>.*aria-label="Un dibujo".*<\/figure><\/div><\/div>.*<p>Texto\.<\/p>/u,
    );
    expect(out.match(/aria-label="Un dibujo"/gu)).toHaveLength(1);
    expect(preview(body)).toContain('Aquí va una imagen que no está en la biblioteca.');
  });

  it('shows a section’s pages as the site does; while it’s written, those to come too, with buttons', () => {
    const section = { path: '/riesgos', pages: PAGES };
    const body = '::subpaginas{orden="la-carrera, empleo"}';
    const read = preview(body, section);
    expect(read).toMatch(/01<\/p><h3[^>]*><span[^>]*>Empleo<\/span><\/h3><p[^>]*>Sobre Empleo\./u);
    expect(read).not.toContain('La carrera');
    expect(read).not.toContain('<button');
    const written = preview(body, { ...section, onBody: () => undefined });
    expect(written).toMatch(/01.*La carrera.*no sale todavía.*02.*Empleo/u);
    expect(written).toContain('aria-label="Subir «Empleo»"');
    expect(preview(body)).not.toContain('Aquí van las páginas');
    expect(preview(body, { onBody: () => undefined })).toContain('Aquí van las páginas');
  });
});

describe('the doubts in a preview (content spec §3d)', () => {
  const doubt = (path: string, title: string, theme: string, published = true) => ({
    path,
    title,
    page: '/dudas',
    theme,
    themeId: theme,
    position: theme === 'Reglas' ? 0 : 1,
    claim: null,
    answer: `Respuesta de ${title}`,
    keywords: null,
    hasMore: false,
    published,
  });
  const doubts = [
    doubt('/dudas/una', '¿Una?', 'Reglas'),
    doubt('/dudas/dos', '¿Dos?', 'Reglas', false),
    doubt('/dudas/tres', '¿Tres?', 'Control'),
    {
      ...doubt('/preguntas/una', '¿De otra página?', 'Reglas'),
      page: '/preguntas',
      themeId: 'otro',
    },
  ];
  const inPage = { path: '/dudas', doubts };

  it('are the page’s own; while it’s written, those to come too, marked', () => {
    const body = '::dudas';
    const read = preview(body, inPage);
    expect(read).not.toContain('¿De otra página?');
    expect(read).toMatch(/>Reglas<\/span><h4[^>]*>¿Una\?.*>Control<\/span><h4[^>]*>¿Tres\?/u);
    expect(read).toContain('2 dudas');
    // To look through, not to read: its sheet is as wide as the header.
    expect(read).not.toContain('sitio-max-w_sheet');
    expect(preview('Texto.')).toContain('sitio-max-w_sheet');
    expect(read).not.toContain('¿Dos?');
    expect(read).not.toContain('<a ');
    const written = preview(body, { ...inPage, onBody: () => undefined });
    expect(written).toContain('3 dudas');
    expect(written).toMatch(/¿Dos\?.*no sale todavía/u);
    expect(preview(body)).not.toContain('Aquí van las dudas');
    expect(preview(body, { onBody: () => undefined })).toContain('Aquí van las dudas');
  });

  it('have a page each, with what is said, the answers, the sources and the others of its theme', () => {
    const page = {
      title: '¿Cuatro?',
      description: null,
      body: 'La larga.',
      doubt: {
        theme: 'Reglas',
        themeId: 'Reglas',
        claim: 'Ya hay reglas.',
        answer: 'La **corta**.',
        sources: '- [Una](https://ejemplo.test/)',
        keywords: 'palabra',
      },
    };
    const pages = [...PAGES, { ...PAGES[0]!, id: 'd', path: '/dudas', title: 'Dudas' }];
    const out = preview('', { path: '/dudas/cuatro', page, pages, doubts });
    expect(out).toMatch(
      /<p[^>]*>Dudas · Reglas<\/p><h3[^>]*>¿Cuatro\?<\/h3><p[^>]*>Se suele decir: «Ya hay reglas\.»<\/p>/u,
    );
    expect(out).toMatch(
      /La <strong>corta<\/strong>\..*La larga\..*<h4[^>]*>Fuentes<\/h4>.*Una<\/a>/u,
    );
    expect(out).toMatch(/Otras dudas sobre Reglas<\/h4>.*title="\/dudas\/una">¿Una\?<\/span>/u);
    expect(out).not.toContain('¿Dos?');
    expect(out).not.toContain('¿Tres?');
    expect(out).not.toContain('¿De otra página?');
    expect(out).not.toContain('palabra');
    expect(out).toContain('Todas las dudas');
  });

  it('aren’t among a section’s pages', () => {
    const pages = [{ ...PAGES[1]!, kind: 'doubt' as const }];
    expect(preview('::subpaginas', { path: '/riesgos', pages })).not.toContain('Empleo');
  });
});

describe('a page with what changes in it from another version (content spec §4)', () => {
  const compared = (before: Written, page: Written, more = {}) =>
    preview('', { page, compared: { before, text: text.changes }, ...more });
  const goes = (words: string) => `<del[^>]*><span[^>]*>Se quita: </span>${words}</del>`;
  const comes = (words: string) => `<ins[^>]*><span[^>]*>Se añade: </span>${words}</ins>`;
  const at = (...parts: string[]) => new RegExp(parts.join(''), 'u');

  it('has it in its place: in its title, its description and its text', () => {
    const out = compared(
      { title: 'La pausa', description: 'De qué va.', body: 'Uno dos.\n\nSobra.' },
      { title: 'Una pausa', description: 'De qué va.', body: 'Uno tres.\n\n# Más' },
    );
    expect(out).toMatch(at('<h3[^>]*>', goes('La'), comes('Una'), '<span> pausa</span></h3>'));
    expect(out).toMatch(at('<p>Uno ', goes('dos'), comes('tres'), '\\.</p>'));
    expect(out).toMatch(/<p[^>]*>Se quita<\/p><del[^>]*><p>Sobra\.<\/p><\/del>/u);
    expect(out).toMatch(/<p[^>]*>Se añade<\/p><ins[^>]*><h4[^>]*>Más<\/h4><\/ins>/u);
    expect(out).not.toMatch(/<(?:del|ins)[^>]*>[^<]*De qué va/u);
  });

  it('has a description that comes or goes whole', () => {
    const page = { title: 'La pausa', description: null, body: 'Uno.' };
    const said = { ...page, description: 'De qué va.' };
    expect(compared(page, said)).toMatch(at('<p[^>]*>', comes('De qué va\\.'), '</p></header>'));
    expect(compared(said, page)).toMatch(at('<p[^>]*>', goes('De qué va\\.'), '</p></header>'));
    expect(compared(page, page)).not.toMatch(/<\/h3><p/u);
    // One the site keeps for search engines isn't there, and its coming or going is the words'.
    const kept = { ...said, descriptionShown: false };
    expect(preview('', { page: kept })).not.toContain('De qué va.');
    expect(compared(kept, said)).toMatch(at('<p[^>]*>', comes('De qué va\\.'), '</p></header>'));
    expect(compared(said, kept)).toMatch(at('<p[^>]*>', goes('De qué va\\.'), '</p></header>'));
  });

  it('says how it was written where the words don’t tell', () => {
    const page = { title: 'La pausa', description: null, body: '## Fuentes' };
    const out = compared({ ...page, body: '# Fuentes' }, page);
    expect(out).toMatch(/Cambia\. Antes era: <code># Fuentes<\/code>.*<h5[^>]*>Fuentes<\/h5>/u);
  });

  it('has a doubt’s own fields, sources that go too', () => {
    const doubt = {
      theme: 'Reglas',
      themeId: 'r',
      claim: 'Ya hay.',
      answer: 'No basta.',
      sources: '- Una',
      keywords: '',
    };
    const page = { title: '¿Una?', description: null, body: '', doubt };
    const next = { ...doubt, theme: 'Control', claim: null, answer: 'No alcanza.', sources: null };
    const out = compared(page, { ...page, doubt: next });
    expect(out).toMatch(at(goes('Reglas'), comes('Control'), '</p><h3'));
    expect(out).toMatch(at(goes('Se suele decir: «Ya hay\\.»')));
    expect(out).toMatch(at(goes('basta'), comes('alcanza')));
    expect(out).toMatch(/Fuentes<\/h4>.*Se quita<\/p><del[^>]*><ul>.*Una/u);
  });
});

describe('a version of a page', () => {
  const written = (body: string): Written => ({ title: 'La pausa', description: null, body });
  const version = (view: string, against: Partial<Against>): string => {
    asked.view = view;
    return renderToStaticMarkup(
      createElement(PageVersion, {
        path: '/pausa',
        page: written('Texto nuevo.'),
        against: { item: 'i', versions: [], first: null, isOnly: true, read: {}, ...against },
        around: {
          pages: PAGES,
          doubts: [],
          doubtPages: [],
          navigation: {
            menu: [{ label: 'Los riesgos', page: '/riesgos' }],
            footer: { columns: [] },
            icons: [],
          },
          drawings: {},
          library: { on: true, images: [] },
          links: Promise.resolve(null),
        },
        text,
        siteText,
      }),
    );
  };
  const one = (id: string, isShown = false) => ({
    id,
    isShown,
    isLatest: false,
    savedAt: '2026-12-01T10:00:00Z',
  });
  const old = { a: written('Texto viejo.') };
  const site = { versions: [one('a', true), one('b')], first: 'a', isOnly: false, read: old };

  it('is seen within the site, with its published menu', () => {
    const out = version('', site);
    expect(out).toContain('aria-label="La página, dentro de la web"');
    expect(out).toMatch(/<nav aria-label="Menú de la web">.*Los riesgos.*<article/u);
    expect(out).toContain('aria-pressed="false">Cambios (1)</button>');
    expect(out).not.toMatch(/<del/u);
  });

  it('is seen by what changes from the one the site shows, over the page, and others to choose', () => {
    const out = version('cambios', site);
    expect(out).toMatch(
      /<option value="a" selected="">Lo que muestra la web \(del 1 dic 2026, 11:00\)<\/option>/u,
    );
    expect(out).toContain('La versión del 1 dic 2026, 11:00');
    expect(out).toContain('Lo que cambiaría en la web al publicar este texto');
    expect(out).toMatch(/<article.*<del[^>]*><span[^>]*>Se quita: <\/span>viejo<\/del>/u);
  });

  it('is said to change from that version, and not on the site, where it’s another', () => {
    const out = version('cambios', { ...site, versions: [one('a')] });
    expect(out).toContain('Lo que cambia desde esa versión');
    expect(out).not.toContain('Lo que cambiaría en la web');
    const same = version('cambios', {
      ...site,
      versions: [one('a')],
      read: { a: written('Texto nuevo.') },
    });
    expect(same).toContain('Nada: el texto es el mismo que el de esa versión.');
    expect(same).not.toContain('<article');
  });

  it('says so when it’s the only one, or the other can’t be read', () => {
    const only = version('cambios', {});
    expect(only).toContain('no hay otra con la que compararla');
    expect(only).toContain('aria-pressed="true">Cambios</button>');
    const unread = version('cambios', { ...site, read: {} });
    expect(unread).toContain('No se ha podido leer esa versión.');
    expect(unread).toContain('Volver a intentarlo');
    expect(unread).toContain('aria-pressed="true">Cambios</button>');
  });
});

describe('the changes in words', () => {
  it('says where each one is', () => {
    const before = { title: 'A', description: null, body: 'Uno dos.\n\n# Riesgos\n\nTres cuatro.' };
    const after = { title: 'B', description: 'C', body: 'Uno tres.\n\n# Riesgo\n\nTres cinco.' };
    const out = (changes: Parameters<typeof Changes>[0]['changes']) =>
      renderToStaticMarkup(createElement(Changes, { changes, text: text.changes }));
    const wheres = [...out(contentChanges(before, after)).matchAll(/<li><p[^>]*>([^<]*)<\/p>/gu)];
    expect(wheres.map(([, where]) => where)).toEqual([
      'Título',
      'Descripción',
      'Al principio',
      'Título de un apartado',
      'En «Riesgo»',
    ]);
  });

  it('says how the text was made before and how it is now, what wasn’t said too', () => {
    const page = { title: 'A', description: null, body: 'Uno.' };
    const out = (before: Authorship, after: Authorship) =>
      renderToStaticMarkup(
        createElement(Changes, {
          changes: contentChanges({ ...page, authorship: before }, { ...page, authorship: after }),
          text: text.changes,
        }),
      ).replaceAll(/<[^>]+>/gu, '|');
    const people = { written: 'people', translated: null } as const;
    const translated = out(people, { written: 'people', translated: 'ai' });
    expect(translated).toMatch(/Cómo se ha traducido.*No es una traducción.*Traducido con IA/u);
    expect(translated).not.toContain('Cómo se ha escrito');
    expect(out({ written: null, translated: null }, people)).toMatch(
      /Cómo se ha escrito.*Sin decir cómo se ha escrito.*Escrito por humanos/u,
    );
  });
});
