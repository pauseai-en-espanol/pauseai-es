import type { SiteNavigation } from '@backoffice/domain/navigation';

import { getTranslator } from '@backoffice/i18n/messages';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { drawingsOf } from './drawings';
import { draftOf, navigationTargets, placesIn, problemsIn } from './navigation-draft';
import { nameOf, navigationText, problemTexts } from './navigation-text';
import { NavigationEditor } from './NavigationEditor';
import { NavigationPreview } from './NavigationPreview';

vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: () => undefined }) }));

const text = navigationText(getTranslator());
const PUBLISHED = '0190f8c4-0000-7000-8000-000000000001';
const HIDDEN = '0190f8c4-0000-7000-8000-000000000002';
const pages = [
  { id: PUBLISHED, title: 'La pausa', path: '/pausa', published: true },
  { id: HIDDEN, title: 'Oculta', path: '/oculta', published: false },
];
const NAVIGATION: SiteNavigation = {
  menu: [
    { label: 'La pausa', page: PUBLISHED, highlighted: true },
    { label: 'Por salir', links: [{ label: 'Oculta', page: HIDDEN }] },
  ],
  footer: {
    columns: [{ label: 'Más', links: [{ label: 'Otra web', url: 'https://example.org/a' }] }],
  },
  icons: [{ icon: 'solid/envelope', label: 'Correo', url: 'mailto:hola@ejemplo.test' }],
};

describe('Menú y pie in words', () => {
  it('says what each thing lacks, an icon’s address in words of its own', () => {
    const draft = draftOf({
      menu: [{ label: '' }, { label: 'Vacío', links: [] }],
      footer: { columns: [] },
      icons: [{ icon: 'solid/envelope', label: 'Correo', url: 'mal' }],
    });
    const problems = problemsIn(draft);
    const said = placesIn(draft).map(({ item }) => [
      nameOf(item, text),
      ...problemTexts(item, problems.get(item.key) ?? [], text),
    ]);
    expect(said).toEqual([
      [
        'sin nombre',
        'Escribe un nombre de hasta 60 caracteres.',
        'Elige una página, o escribe una dirección completa, empezando por https://',
      ],
      ['Vacío', 'Añade al menos un enlace.'],
      ['Correo', 'Escribe una web completa (https://…), un correo o un teléfono.'],
    ]);
  });

  it('lists where each link of a version leads, as the site has it', () => {
    expect(navigationTargets(NAVIGATION, pages)).toEqual([
      { label: 'La pausa', href: '/pausa' },
      { label: 'Otra web', href: 'https://example.org/a' },
      { label: 'Correo', href: 'hola@ejemplo.test' },
    ]);
  });
});

describe('the header and the footer, as they are drawn', () => {
  const drawings = drawingsOf(NAVIGATION, 'solid/link');

  it('shows a visitor what the site would: nothing of a page that isn’t published', () => {
    for (const narrow of [false, true]) {
      const html = renderToStaticMarkup(
        createElement(NavigationPreview, { document: NAVIGATION, pages, drawings, narrow, text }),
      );
      expect(html).toContain('La pausa');
      expect(html).toContain('href="https://example.org/a"');
      expect(html).toContain('href="mailto:hola@ejemplo.test"');
      expect(html).not.toContain('Oculta');
      expect(html).not.toContain('Por salir');
      expect(html).not.toContain('data-key');
    }
  });

  it('shows whoever edits it everything, with a mark on what the site won’t have yet', () => {
    const html = renderToStaticMarkup(
      createElement(NavigationEditor, {
        start: NAVIGATION,
        pages,
        drawings,
        savedState: '',
        publish: undefined,
        text,
      }),
    );
    expect(html.match(/data-key=/gu)).toHaveLength(5);
    expect(html).toMatch(/<span>Por salir<\/span>.*?<\/svg><\/span><span[^>]*>no sale todavía</u);
    expect(html.match(/no sale todavía/gu)).toHaveLength(1);
    // Without the legal pages, which the site doesn't have either: said, with nothing to add.
    expect(html).toContain('El pie no enlaza al aviso legal');
  });
});
