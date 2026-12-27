import type { NavigationProblem } from '@backoffice/domain/navigation';

import { navigationProblems } from '@backoffice/domain/navigation';
import { getTranslator } from '@backoffice/i18n/messages';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { navigationProblemText, navigationText } from './navigation-text';
import { NavigationPreview } from './NavigationPreview';

const text = navigationText(getTranslator());
const PUBLISHED = '0190f8c4-0000-7000-8000-000000000001';
const HIDDEN = '0190f8c4-0000-7000-8000-000000000002';

describe('Menú y pie in words', () => {
  it('says where each problem is, by the name of its group once it has one', () => {
    const document = {
      menu: [
        { label: '' },
        { label: 'Más', links: [{ label: 'Bien', url: 'mal' }] },
        { label: '', links: [{ label: '', url: 'https://example.org' }] },
      ],
      footer: { button: { label: 'Únete' }, columns: [{ label: 'Actúa', links: [] }] },
      channels: [{ channel: 'x' as const, url: 'x.com' }],
    };
    const said = navigationProblems(document).map((problem: NavigationProblem) =>
      navigationProblemText(problem, document, text),
    );
    expect(said).toEqual([
      'Menú, puesto 1: escribe un nombre de hasta 60 caracteres.',
      'Menú, puesto 1: elige una página, o escribe una dirección completa.',
      '«Más», enlace 1: elige una página, o escribe una dirección completa.',
      'Menú, puesto 3: escribe un nombre de hasta 60 caracteres.',
      'Menú, puesto 3, enlace 1: escribe un nombre de hasta 60 caracteres.',
      'Botón del pie: elige una página, o escribe una dirección completa.',
      'Pie, columna 1: no tiene ningún enlace.',
      'Redes, puesto 1: elige una página, o escribe una dirección completa.',
    ]);
  });
});

describe('the preview of the menu and the footer', () => {
  it('shows what the site would: a published page by its address, nothing of one that isn’t', () => {
    const html = renderToStaticMarkup(
      createElement(NavigationPreview, {
        document: {
          menu: [
            { label: 'La pausa', page: PUBLISHED, highlighted: true },
            { label: 'Grupo vacío', links: [{ label: 'Oculta', page: HIDDEN }] },
          ],
          footer: { button: null, columns: [] },
          channels: [{ channel: 'email', url: 'mailto:hola@ejemplo.test' }],
        },
        pages: [
          { id: PUBLISHED, title: 'La pausa', path: '/pausa', published: true },
          { id: HIDDEN, title: 'Oculta', path: '/oculta', published: false },
        ],
        text,
      }),
    );
    expect(html).toContain('<strong>La pausa</strong> (botón naranja)');
    expect(html).toContain('/pausa');
    expect(html).toContain('Correo');
    expect(html).not.toContain('Oculta');
    expect(html).not.toContain('Grupo vacío');
  });
});
