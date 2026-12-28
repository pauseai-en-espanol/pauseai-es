import { getTranslator } from '@backoffice/i18n/messages';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { Changes } from './Changes';
import { contentChanges } from './compare';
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
      narrow: false,
      text: text.blocks,
      ...more,
    }),
  );

describe('a page’s preview (content spec §4)', () => {
  it('is the site’s page, its title a level under this screen’s and the body’s headings under it', () => {
    const out = preview('# Sección\n\n## Apartado\n\nTexto con **negrita**.');
    expect(out).toMatch(
      /<article.*<p[^>]*>PauseAI en Español<\/p><h3[^>]*>La pausa<\/h3><p[^>]*>De qué va\.<\/p>/u,
    );
    expect(out).toMatch(/<h4[^>]*>Sección<\/h4>/u);
    expect(out).toMatch(/<h5[^>]*>Apartado<\/h5>/u);
    expect(out).toContain('<strong>negrita</strong>');
  });

  it('has its section over the title, when the site shows it', () => {
    const at = (path: string, pages = PAGES) => preview('Texto.', { path, pages });
    expect(at('/riesgos/empleo')).toMatch(/<p[^>]*>Riesgos<\/p><h3/u);
    expect(at('/riesgos/empleo', [page('/riesgos', 'Riesgos', false)])).toMatch(
      /<p[^>]*>PauseAI en Español<\/p><h3/u,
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

  it('loads nothing: the join form is said in words, a video is a link, and an image its words', () => {
    const out = preview(
      '::formulario-inscripcion\n\n::video{youtube="dQw4w9WgXcQ"}\n\n![Una manifestación](imagen:0193b3c2-0000-7000-8000-000000000001)',
    );
    expect(out).toContain('Aquí va el formulario de inscripción.');
    expect(out).toContain('href="https://www.youtube.com/watch?v=dQw4w9WgXcQ"');
    expect(out).toContain('Ver el vídeo en YouTube');
    expect(out).toContain('Aquí va la imagen «Una manifestación».');
    expect(out).not.toContain('<img');
    expect(out).not.toContain('<iframe');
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
    theme,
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
  ];

  it('are the site’s in a page; while it’s written, those to come too, marked', () => {
    const body = '::dudas{temas="Reglas"}';
    const read = preview(body, { doubts });
    expect(read).toMatch(/<h4[^>]*>Reglas<.*¿Una\?.*<h4[^>]*>Control<.*¿Tres\?/u);
    expect(read).toContain('2 dudas');
    expect(read).not.toContain('¿Dos?');
    expect(read).not.toContain('<a ');
    const written = preview(body, { doubts, onBody: () => undefined });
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
    expect(out).not.toContain('palabra');
    expect(out).toContain('Todas las dudas');
  });

  it('aren’t among a section’s pages', () => {
    const pages = [{ ...PAGES[1]!, kind: 'doubt' as const }];
    expect(preview('::subpaginas', { path: '/riesgos', pages })).not.toContain('Empleo');
  });
});

describe('a version of a page', () => {
  const version = (view: string, shown: string | null): string => {
    asked.view = view;
    return renderToStaticMarkup(
      createElement(PageVersion, {
        path: '/pausa',
        page: { title: 'La pausa', description: null, body: 'Texto nuevo.' },
        shown: shown === null ? null : { title: 'La pausa', description: null, body: shown },
        around: {
          pages: PAGES,
          doubts: [],
          navigation: {
            menu: [{ label: 'Los riesgos', page: '/riesgos' }],
            footer: { columns: [] },
            icons: [],
          },
          drawings: {},
        },
        text,
        siteText,
      }),
    );
  };

  it('is seen within the site, with its published menu', () => {
    const out = version('', 'Texto viejo.');
    expect(out).toContain('aria-label="La página, dentro de la web"');
    expect(out).toMatch(/<nav aria-label="Menú de la web">.*Los riesgos.*<article/u);
    expect(out).toContain('aria-pressed="false">Cambios (1)</button>');
  });

  it('is seen by what it would change there, where the site shows another', () => {
    const out = version('cambios', 'Texto viejo.');
    expect(out).toMatch(/<del><span[^>]*>Se quita: <\/span>viejo<\/del>/u);
    expect(out).toMatch(/<ins><span[^>]*>Se añade: <\/span>nuevo<\/ins>/u);
    expect(out).not.toContain('<article');
    const only = version('cambios', null);
    expect(only).toContain('<article');
    expect(only).not.toContain('Cambios (');
  });
});

describe('the changes in words', () => {
  it('says where each one is, and when there are none', () => {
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
    expect(out([])).toContain('Nada: el texto es el mismo que muestra la web.');
  });
});
