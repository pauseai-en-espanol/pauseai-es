import { DEFAULT_NAVIGATION, navigationProblems } from '@backoffice/domain/navigation';
import { describe, expect, it } from 'vitest';

import {
  documentOf,
  draftOf,
  moved,
  type NavigationWarning,
  navigationWarnings,
  type PageOption,
} from './navigation-draft';

const page = (id: number, path: string, published = true): PageOption => ({
  id: `0190f8c4-0000-7000-8000-00000000000${id}`,
  title: `Página ${id}`,
  path,
  published,
});
const LEGAL = page(1, '/aviso-legal');
const PRIVACY = page(2, '/privacidad');
const HIDDEN = page(3, '/pausa', false);
const PAGES = [LEGAL, PRIVACY, HIDDEN];
const footer = {
  button: null,
  columns: [
    {
      label: 'Información',
      links: [
        { label: 'Aviso legal', page: LEGAL.id },
        { label: 'Privacidad', page: PRIVACY.id },
      ],
    },
  ],
};
const kinds = (warnings: NavigationWarning[]) => warnings.map(({ kind }) => kind);

describe('the menu while it is edited (content spec §3b)', () => {
  it('goes to the editor and back unchanged', () => {
    const document = {
      ...DEFAULT_NAVIGATION,
      menu: [...DEFAULT_NAVIGATION.menu, { label: 'La pausa', page: HIDDEN.id }],
      footer: { ...footer, button: { label: 'Únete', page: HIDDEN.id } },
    };
    expect(documentOf(draftOf(document))).toEqual(document);
  });

  it('gives each thing a key of its own', () => {
    const { menu, columns, channels } = draftOf({ ...DEFAULT_NAVIGATION, footer });
    const keys = [...menu, ...columns, ...channels].flatMap((one) => [
      one.key,
      ...('links' in one ? one.links.map((link) => link.key) : []),
    ]);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('shows an email address without its mailto, and saves it with it', () => {
    const draft = draftOf(DEFAULT_NAVIGATION);
    expect(draft.channels[0]?.url).toBe('contacto@pauseai.es');
    expect(documentOf(draft).channels[0]?.url).toBe('mailto:contacto@pauseai.es');
  });

  it('keeps the orange button on its entry as it moves', () => {
    const draft = draftOf(DEFAULT_NAVIGATION);
    const last = draft.menu.length - 1;
    const { menu } = documentOf({ ...draft, menu: moved(draft.menu, last, -1) });
    expect(menu[last - 1]).toMatchObject({ label: 'Actúa', highlighted: true });
    expect(menu.filter((entry) => entry.highlighted)).toHaveLength(1);
  });

  it('saves a link whose target isn’t chosen as one with a problem', () => {
    const draft = draftOf({ ...DEFAULT_NAVIGATION, menu: [] });
    const document = documentOf({
      ...draft,
      menu: [{ kind: 'link', key: 'nuevo-1', label: ' Nada ', target: '', url: '' }],
    });
    expect(document.menu).toEqual([{ label: 'Nada' }]);
    expect(navigationProblems(document)).toEqual([{ at: 'menu.0', kind: 'target' }]);
  });

  it('moves a thing one place, and nowhere past the ends', () => {
    expect(moved(['a', 'b', 'c'], 2, -1)).toEqual(['a', 'c', 'b']);
    expect(moved(['a', 'b', 'c'], 0, 1)).toEqual(['b', 'a', 'c']);
    expect(moved(['a', 'b', 'c'], 0, -1)).toEqual(['a', 'b', 'c']);
    expect(moved(['a', 'b', 'c'], 2, 1)).toEqual(['a', 'b', 'c']);
  });
});

describe('what to look at before publishing a menu', () => {
  it('says nothing of a short menu with the pages the law asks for', () => {
    expect(navigationWarnings({ ...DEFAULT_NAVIGATION, footer }, PAGES)).toEqual([]);
  });

  it('names each link to a page that isn’t published', () => {
    const document = {
      ...DEFAULT_NAVIGATION,
      menu: [{ label: 'Más', links: [{ label: 'La pausa', page: HIDDEN.id }] }],
      footer,
    };
    expect(navigationWarnings(document, PAGES)).toEqual([
      { kind: 'unpublished', label: 'La pausa', path: '/pausa' },
    ]);
  });

  it('warns of a menu too long for one line, and of a footer without the legal pages', () => {
    const menu = Array.from({ length: 9 }, (_, index) => ({
      label: `Una sección ${index}`,
      url: 'https://example.org',
    }));
    expect(kinds(navigationWarnings({ ...DEFAULT_NAVIGATION, menu, footer }, PAGES))).toEqual([
      'long',
    ]);
    expect(kinds(navigationWarnings(DEFAULT_NAVIGATION, PAGES))).toEqual(['legal', 'privacy']);
  });
});
