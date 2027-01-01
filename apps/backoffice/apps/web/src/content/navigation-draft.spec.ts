import {
  NAVIGATION_LIMITS,
  navigationProblems,
  type SiteNavigation,
} from '@backoffice/domain/navigation';
import { describe, expect, it } from 'vitest';

import {
  added,
  changed,
  documentOf,
  draftOf,
  dropOn,
  fits,
  hasRoom,
  hiddenIn,
  type LinkDraft,
  moved,
  type NavigationDraft,
  navigationWarnings,
  pageMatches,
  type PageOption,
  placesIn,
  problemsIn,
  removed,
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
  columns: [
    {
      label: 'Información',
      links: [
        { label: 'Aviso legal', page: LEGAL.id },
        { label: 'Privacidad', page: PRIVACY.id, highlighted: true },
      ],
    },
  ],
};
/** A link, two groups, the second highlighted, a column and three icons. */
const NAVIGATION: SiteNavigation = {
  menu: [
    { label: 'Noticias', url: 'https://noticias.example.org' },
    { label: 'Más info', links: [{ label: 'Podcast', url: 'https://podcast.example.org' }] },
    {
      label: 'Actúa',
      highlighted: true,
      links: [
        { label: 'Eventos', url: 'https://eventos.example.org' },
        { label: 'La pausa', page: HIDDEN.id },
      ],
    },
  ],
  footer,
  icons: [
    { icon: 'solid/envelope', label: 'Correo', url: 'mailto:contacto@ejemplo.test' },
    { icon: 'solid/phone', label: 'Teléfono', url: 'tel:+34900000000' },
    { icon: 'brands/mastodon', label: 'Mastodon', url: 'https://social.example.org/@ejemplo' },
  ],
};
const draft = draftOf(NAVIGATION);
const [NEWS, INFO, ACT, COLUMN] = ['menu-0', 'menu-1', 'menu-2', 'columna-0'] as const;
/** The menu, the columns and their links by their names, as they are read. */
const read = (of: NavigationDraft) =>
  [...of.menu, ...of.columns].map((item) =>
    item.kind === 'group'
      ? `${item.label}: ${item.links.map(({ label }) => label).join(', ')}`
      : item.label,
  );

describe('the menu while it is edited (content spec §3b)', () => {
  it('goes to the editor and back unchanged', () => {
    expect(documentOf(draft)).toEqual(NAVIGATION);
  });

  it('gives each thing a key of its own, and its place as the document names it', () => {
    const places = placesIn(draft);
    expect(new Set(places.map(({ item }) => item.key)).size).toBe(places.length);
    expect(places.map(({ at }) => at)).toEqual([
      'menu.0',
      'menu.1',
      'menu.1.links.0',
      'menu.2',
      'menu.2.links.0',
      'menu.2.links.1',
      'footer.columns.0',
      'footer.columns.0.links.0',
      'footer.columns.0.links.1',
      'icons.0',
      'icons.1',
      'icons.2',
    ]);
  });

  it('takes an email address and a telephone as they are written, and saves them as addresses', () => {
    expect(draft.icons.map(({ url }) => url)).toEqual([
      'contacto@ejemplo.test',
      '+34900000000',
      'https://social.example.org/@ejemplo',
    ]);
    const saved = (url: string) => documentOf(changed(draft, 'icono-0', { url })).icons[0]?.url;
    expect(saved(' hola@ejemplo.test ')).toBe('mailto:hola@ejemplo.test');
    expect(saved('+34 900 00 00 00')).toBe('tel:+34900000000');
    expect(saved('@ejemplo')).toBe('@ejemplo');
    expect(saved('https://example.org/@ejemplo')).toBe('https://example.org/@ejemplo');
  });

  it('changes, adds and removes one thing, wherever it is, and nothing else', () => {
    const renamed = changed(draft, 'menu-1-0', { label: 'Boletín' });
    expect(read(renamed)).toEqual([
      'Noticias',
      'Más info: Boletín',
      'Actúa: Eventos, La pausa',
      'Información: Aviso legal, Privacidad',
    ]);
    const link: LinkDraft = {
      kind: 'link',
      key: 'nuevo-1',
      label: 'Nuevo',
      target: '',
      url: '',
      highlighted: false,
      text: '',
    };
    expect(read(added(draft, INFO, link))[1]).toBe('Más info: Podcast, Nuevo');
    expect(read(added(draft, 'menu', link)).at(3)).toBe('Nuevo');
    expect(read(removed(draft, 'columna-0-0')).at(-1)).toBe('Información: Privacidad');
    expect(read(removed(draft, ACT))).toEqual([
      'Noticias',
      'Más info: Podcast',
      'Información: Aviso legal, Privacidad',
    ]);
  });

  it('highlights as many things as wanted, each keeping it wherever it goes', () => {
    const both = changed(draft, NEWS, { highlighted: true });
    const { menu } = documentOf(moved(both, NEWS, 'menu', 3));
    expect(menu.map(({ label, highlighted }) => `${label} ${highlighted === true}`)).toEqual([
      'Más info false',
      'Actúa true',
      'Noticias true',
    ]);
  });

  it('saves what a link says is there only in a menu’s group, and keeps it wherever it goes', () => {
    const said = changed(draft, 'menu-1-0', { text: ' En YouTube ' });
    const podcast = { label: 'Podcast', url: 'https://podcast.example.org' };
    expect(documentOf(said).menu[1]).toStrictEqual({
      label: 'Más info',
      links: [{ ...podcast, text: 'En YouTube' }],
    });
    expect(draftOf(documentOf(said))).toEqual(changed(draft, 'menu-1-0', { text: 'En YouTube' }));
    // Alone in the menu or in the footer, where the site has no room for it.
    const alone = moved(said, 'menu-1-0', 'menu', 0);
    expect(documentOf(alone).menu[0]).toStrictEqual(podcast);
    expect(problemsIn(alone).has('menu-1-0')).toBe(false);
    const below = moved(said, 'menu-1-0', 'columna-0', 0);
    expect(documentOf(below).footer.columns[0]?.links[0]).toStrictEqual(podcast);
    expect(documentOf(moved(alone, 'menu-1-0', INFO, 0)).menu[1]).toStrictEqual(
      documentOf(said).menu[1],
    );
    // Nothing but spaces is nothing.
    const blank = documentOf(changed(draft, 'menu-1-0', { text: '  ' }));
    expect(blank).toStrictEqual(documentOf(draft));
  });

  it('says what each thing lacks, by its key', () => {
    const link: LinkDraft = {
      kind: 'link',
      key: 'nuevo-1',
      label: ' ',
      target: '',
      url: '',
      highlighted: false,
      text: '',
    };
    const wrong = removed(added(draft, 'menu', link), 'menu-1-0');
    expect([...problemsIn(wrong)]).toEqual([
      [INFO, ['empty']],
      ['nuevo-1', ['label', 'target']],
    ]);
    expect(problemsIn(draft).size).toBe(0);
  });
});

describe('moving a thing', () => {
  it('goes one place, or anywhere in its list', () => {
    expect(read(moved(draft, ACT, 'menu', 0))[0]).toBe('Actúa: Eventos, La pausa');
    expect(read(moved(draft, NEWS, 'menu', 2)).slice(0, 2)).toEqual([
      'Más info: Podcast',
      'Noticias',
    ]);
    expect(moved(draft, NEWS, 'menu', 1)).toEqual(draft);
    expect(read(moved(draft, 'menu-2-1', ACT, 0))[2]).toBe('Actúa: La pausa, Eventos');
  });

  it('takes a link from a group to another, to the menu and to the footer, and back', () => {
    expect(read(moved(draft, 'menu-2-0', INFO, 1)).slice(1, 3)).toEqual([
      'Más info: Podcast, Eventos',
      'Actúa: La pausa',
    ]);
    expect(read(moved(draft, 'menu-2-0', 'menu', 0))[0]).toBe('Eventos');
    expect(read(moved(draft, NEWS, COLUMN, 0)).at(-1)).toBe(
      'Información: Noticias, Aviso legal, Privacidad',
    );
    expect(read(moved(draft, 'columna-0-1', ACT, 2))[1 + 1]).toBe(
      'Actúa: Eventos, La pausa, Privacidad',
    );
  });

  it('keeps groups, columns and icons in their own lists, and none in a list that’s full', () => {
    expect(fits(draft, ACT, 'columns')).toBe(false);
    expect(fits(draft, ACT, INFO)).toBe(false);
    expect(fits(draft, COLUMN, 'menu')).toBe(false);
    expect(fits(draft, 'icono-0', 'menu')).toBe(false);
    expect(fits(draft, NEWS, 'icons')).toBe(false);
    expect(fits(draft, NEWS, 'columns')).toBe(false);
    expect(moved(draft, ACT, 'columns', 0)).toEqual(draft);
    const full = draftOf({
      ...NAVIGATION,
      menu: [
        { label: 'Suelto', url: 'https://example.org' },
        {
          label: 'Lleno',
          links: Array.from({ length: NAVIGATION_LIMITS.links }, (_, index) => ({
            label: `Enlace ${index}`,
            url: 'https://example.org',
          })),
        },
      ],
    });
    expect(hasRoom(full, 'menu-1')).toBe(false);
    expect(fits(full, 'menu-0', 'menu-1')).toBe(false);
    expect(fits(full, 'menu-1-0', 'menu-1')).toBe(true);
    expect(navigationProblems(documentOf(moved(full, 'menu-1-0', 'menu-1', 5)))).toEqual([]);
  });
});

describe('dropping a thing', () => {
  const over = (key: string, item: string, ratio: number) => {
    const drop = dropOn(draft, key, { item }, ratio);
    return drop && `${drop.list} ${drop.index} ${drop.mark.side}`;
  };

  it('goes before or after what it is dropped on, by which half, inside a group’s list too', () => {
    expect(over(ACT, NEWS, 0.2)).toBe('menu 0 before');
    expect(over(NEWS, ACT, 0.9)).toBe('menu 3 after');
    expect(over('menu-2-1', 'menu-2-0', 0.4)).toBe(`${ACT} 0 before`);
    expect(over('menu-2-0', 'menu-2-1', 0.6)).toBe(`${ACT} 2 after`);
    expect(over('icono-2', 'icono-0', 0.1)).toBe('icons 0 before');
  });

  it('puts a link in the group or the column it is dropped on, or beside the group near its edges', () => {
    expect(over(NEWS, INFO, 0.5)).toBe(`${INFO} 1 inside`);
    expect(over('menu-2-0', INFO, 0.3)).toBe(`${INFO} 1 inside`);
    expect(over('menu-2-0', INFO, 0.7)).toBe(`${INFO} 1 inside`);
    expect(over('menu-2-0', INFO, 0.1)).toBe('menu 1 before');
    expect(over('menu-2-0', INFO, 0.9)).toBe('menu 2 after');
    // A column has no list of links beside it.
    expect(over(NEWS, COLUMN, 0.1)).toBe(`${COLUMN} 2 inside`);
    // A group goes beside another, never into it.
    expect(over(ACT, INFO, 0.4)).toBe('menu 1 before');
  });

  it('takes a link into another list, before or after one of its links', () => {
    expect(over('menu-2-0', 'columna-0-1', 0.2)).toBe(`${COLUMN} 1 before`);
    expect(over('columna-0-0', 'menu-1-0', 0.8)).toBe(`${INFO} 1 after`);
    expect(over('columna-0-0', NEWS, 0.8)).toBe('menu 1 after');
  });

  it('goes last on a list’s «+», and nowhere it can’t be', () => {
    expect(dropOn(draft, NEWS, { add: ACT }, 0.5)).toEqual({
      list: ACT,
      index: 2,
      mark: { on: `+${ACT}`, side: 'before' },
    });
    expect(dropOn(draft, NEWS, { add: 'icons' }, 0.5)).toBeUndefined();
    expect(over('icono-0', NEWS, 0.5)).toBeUndefined();
    expect(over(NEWS, 'icono-0', 0.5)).toBeUndefined();
    expect(over(COLUMN, INFO, 0.5)).toBeUndefined();
    expect(over(NEWS, NEWS, 0.5)).toBeUndefined();
    expect(dropOn(draft, 'no-hay-tal', { item: NEWS }, 0.5)).toBeUndefined();
  });
});

describe('what to look at before publishing a menu', () => {
  it('marks a link to a page that isn’t published, and a group with nothing else', () => {
    expect([...hiddenIn(draft, PAGES)]).toEqual(['menu-2-1']);
    expect([...hiddenIn(removed(draft, 'menu-2-0'), PAGES)]).toEqual([ACT, 'menu-2-1']);
    expect(hiddenIn(draft, [LEGAL, PRIVACY]).size).toBe(0);
  });

  it('says nothing of a short menu with the pages the law asks for', () => {
    expect(navigationWarnings(NAVIGATION, PAGES)).toEqual([]);
  });

  it('warns of a menu too long for one line, and of a footer without the legal pages, naming those there are', () => {
    const menu = Array.from({ length: 9 }, (_, index) => ({
      label: `Una sección ${index}`,
      url: 'https://example.org',
    }));
    expect(navigationWarnings({ ...NAVIGATION, menu }, PAGES)).toEqual([{ kind: 'long' }]);
    expect(navigationWarnings({ ...NAVIGATION, footer: { columns: [] } }, [LEGAL])).toEqual([
      { kind: 'legal', page: LEGAL },
      { kind: 'privacy', page: undefined },
    ]);
  });
});

describe('pageMatches', () => {
  const question: PageOption = {
    id: '0190f8c4-0000-7000-8000-000000000009',
    title: '¿Está todo dicho sobre el año 2030?',
    path: '/dudas/predicciones',
    published: true,
  };

  it('finds a page by any part of its title or its address, accents and capitals aside', () => {
    for (const query of ['', '  ', 'está', 'ESTA', 'ano 2030', 'dudas/pre', 'predicciones dicho']) {
      expect(pageMatches(question, query), query).toBe(true);
    }
  });

  it('leaves out one that lacks any of the words', () => {
    expect(pageMatches(question, 'dicho privacidad')).toBe(false);
    expect(pageMatches(LEGAL, 'dudas')).toBe(false);
  });
});
