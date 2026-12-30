import { describe, expect, it } from 'vitest';

import {
  channelsOf,
  currentNavigation,
  EMPTY_NAVIGATION,
  menuWidth,
  NAVIGATION_LIMITS,
  navigationProblems,
  resolveNavigation,
  type SiteNavigation,
} from './navigation.js';

const PAUSE = '0193b3c2-0000-7000-8000-000000000001';
const DRAFT = '0193b3c2-0000-7000-8000-000000000002';

const navigation = (over: Partial<SiteNavigation> = {}): SiteNavigation => ({
  menu: [],
  footer: { columns: [] },
  icons: [],
  ...over,
});

const kinds = (document: unknown) =>
  navigationProblems(document).map(({ at, kind }) => `${at}: ${kind}`);

describe('navigationProblems', () => {
  it('accepts one with nothing in it', () => {
    expect(navigationProblems(EMPTY_NAVIGATION)).toEqual([]);
  });

  it('wants a link to lead to a page or to another site, never both, neither, or anything a browser would run', () => {
    const link = (target: object) => navigation({ menu: [{ label: 'Pausa', ...target }] });
    expect(kinds(link({ page: PAUSE }))).toEqual([]);
    expect(kinds(link({ url: 'https://example.org/a' }))).toEqual([]);
    for (const target of [
      {},
      { page: PAUSE, url: 'https://example.org' },
      { page: '/pausa' },
      { url: 'http://example.org' },
      { url: 'javascript:alert(1)' },
      { url: '/pausa' },
      { url: 'https://example.org/con espacio' },
    ]) {
      expect(kinds(link(target))).toEqual(['menu.0: target']);
    }
  });

  it('says where each problem is, inside groups and columns too', () => {
    expect(
      kinds({
        menu: [
          { label: 'El debate', links: [{ label: ' ', page: PAUSE }] },
          { label: 'Vacío', links: [] },
        ],
        footer: { columns: [{ label: 'x'.repeat(61), links: [{}] }] },
        icons: [
          { icon: 'brands/x-twitter', label: 'X', url: '@ejemplo' },
          { icon: 'brands/x-twitter', label: '', url: 'https://example.org/b' },
          { icon: 'myspace', label: 'MySpace', url: 'https://example.org' },
        ],
      }),
    ).toEqual([
      'menu.0.links.0: label',
      'menu.1: empty',
      'footer.columns.0: label',
      'footer.columns.0.links.0: label',
      'footer.columns.0.links.0: target',
      'icons.0: target',
      'icons.1: label',
      'icons.2: shape',
    ]);
  });

  it('takes as many highlighted links and groups as wanted, but no highlighted column', () => {
    const one = { label: 'Uno', page: PAUSE, highlighted: true };
    const group = { label: 'Grupo', links: [one, one], highlighted: true };
    const columns = [{ label: 'Pie', links: [one] }];
    expect(kinds(navigation({ menu: [one, group], footer: { columns } }))).toEqual([]);
    expect(kinds({ ...navigation(), footer: { columns: [group] } })).toEqual([
      'footer.columns.0: shape',
    ]);
    expect(kinds({ ...navigation(), menu: [{ ...one, highlighted: 'sí' }] })).toEqual([
      'menu.0: shape',
    ]);
  });

  it('takes a few words of what is there from a menu’s group’s links, and from no other', () => {
    const says = (text: unknown) => ({ label: 'Uno', page: PAUSE, text });
    const inGroup = (text: unknown) =>
      kinds({ ...navigation(), menu: [{ label: 'Grupo', links: [says(text)] }] });
    expect(inGroup('Por qué frenar')).toEqual([]);
    expect(inGroup('x'.repeat(NAVIGATION_LIMITS.text))).toEqual([]);
    for (const text of ['', ' con espacios ', 'x'.repeat(NAVIGATION_LIMITS.text + 1), 7, null]) {
      expect(inGroup(text)).toEqual(['menu.0.links.0: shape']);
    }
    expect(kinds({ ...navigation(), menu: [says('Suelto')] })).toEqual(['menu.0: shape']);
    expect(
      kinds({ ...navigation(), footer: { columns: [{ label: 'Pie', links: [says('Pie')] }] } }),
    ).toEqual(['footer.columns.0.links.0: shape']);
  });

  it('takes the same icon twice, leading to a site, an email address or a telephone, and to nothing else', () => {
    const icon = (url: string) => ({ icon: 'solid/envelope', label: 'Correo', url });
    const icons = ['https://example.org', 'mailto:hola@ejemplo.test', 'tel:+34900000000'].map(icon);
    expect(kinds(navigation({ icons }))).toEqual([]);
    for (const url of ['tel:', 'mailto:hola', 'javascript:alert(1)', 'http://example.org', '']) {
      expect(kinds(navigation({ icons: [icon(url)] }))).toEqual(['icons.0: target']);
    }
    for (const name of ['envelope', 'solid/', 'solid/../x', 'duotone/envelope', 7]) {
      expect(
        kinds({ ...navigation(), icons: [{ ...icon('https://example.org'), icon: name }] }),
      ).toEqual(['icons.0: shape']);
    }
  });

  it('bounds how many there are of each thing', () => {
    const link = { label: 'Uno', page: PAUSE };
    const many = <T>(limit: number, one: T) => Array.from({ length: limit + 1 }, () => one);
    const column = { label: 'Pie', links: [link] };
    const icon = { icon: 'solid/envelope', label: 'Correo', url: 'https://example.org' };
    expect(
      kinds({
        menu: many(NAVIGATION_LIMITS.entries, link),
        footer: {
          columns: many(NAVIGATION_LIMITS.columns, {
            ...column,
            links: many(NAVIGATION_LIMITS.links, link),
          }).map((full, index) => (index === 0 ? full : column)),
        },
        icons: many(NAVIGATION_LIMITS.icons, icon),
      }),
    ).toEqual([
      'menu: tooMany',
      'footer.columns: tooMany',
      'footer.columns.0: tooMany',
      'icons: tooMany',
    ]);
  });

  it('refuses groups two levels deep, and anything it doesn’t know', () => {
    expect(
      kinds({ ...navigation(), menu: [{ label: 'A', links: [{ label: 'B', links: [] }] }] }),
    ).toEqual(['menu.0.links.0: shape']);
    expect(kinds({ ...navigation(), menu: [{ label: 'A', page: PAUSE, html: '<b>' }] })).toEqual([
      'menu.0: shape',
    ]);
    for (const document of [null, [], 'menu', {}, { ...navigation(), extra: 1 }]) {
      expect(kinds(document)).toEqual([': shape']);
    }
  });
});

describe('currentNavigation', () => {
  const nameOf = (channel: string) => `nombre de ${channel}`;
  const link = { label: 'Dona', url: 'https://example.org/dona' };
  const earlier = {
    menu: [{ label: 'Actúa', links: [link], highlighted: true }],
    footer: { button: null, columns: [{ label: 'Pie', links: [link] }] },
    channels: [
      { channel: 'x' as const, url: 'https://example.org/x' },
      { channel: 'email' as const, url: 'mailto:hola@ejemplo.test' },
    ],
  };

  it('leaves a version as it is', () => {
    const now = navigation({ menu: [link] });
    expect(currentNavigation(now, nameOf)).toBe(now);
  });

  it('reads one saved with channels: the same menu, and an icon with its name for each', () => {
    const now = currentNavigation(earlier, nameOf);
    expect(now).toEqual({
      menu: earlier.menu,
      footer: { columns: earlier.footer.columns },
      icons: [
        { icon: 'brands/x-twitter', label: 'nombre de x', url: 'https://example.org/x' },
        { icon: 'solid/envelope', label: 'nombre de email', url: 'mailto:hola@ejemplo.test' },
      ],
    });
    expect(navigationProblems(now)).toEqual([]);
  });

  it('makes the footer’s button a highlighted link, in a column of its own where there’s none', () => {
    const button = { label: 'Únete', url: 'https://example.org/unete' };
    const shown = { ...button, highlighted: true };
    const columnsWith = (columns: (typeof earlier)['footer']['columns']) =>
      currentNavigation({ ...earlier, footer: { button, columns } }, nameOf).footer.columns;
    expect(columnsWith(earlier.footer.columns)).toEqual([{ label: 'Pie', links: [shown, link] }]);
    expect(columnsWith([])).toEqual([{ label: 'Únete', links: [shown] }]);
  });

  it('gives a site that reads channels the icons that were, once each and in their order', () => {
    expect(
      channelsOf([
        { icon: 'brands/x-twitter', label: 'X', url: 'https://example.org/x' },
        { icon: 'solid/shirt', label: 'Camiseta', url: 'https://example.org/tienda' },
        { icon: 'brands/x-twitter', label: 'X', url: 'https://example.org/otra' },
        { icon: 'solid/envelope', label: 'Correo', url: 'mailto:hola@ejemplo.test' },
        { icon: 'brands/whatsapp', label: 'WhatsApp', url: 'tel:900000000' },
      ]),
    ).toEqual(earlier.channels);
  });
});

describe('resolveNavigation', () => {
  const link = { label: 'La pausa', page: PAUSE };
  const draft = { label: 'Borrador', page: DRAFT };

  it('puts each published page’s address in the place of its id', () => {
    expect(
      resolveNavigation(navigation({ menu: [{ ...link, highlighted: true }] }), {
        [PAUSE]: '/pausa',
      }).menu,
    ).toEqual([{ label: 'La pausa', href: '/pausa', highlighted: true }]);
  });

  it('says which groups are highlighted, whatever their links are', () => {
    const group = { label: 'Debate', links: [link] };
    const { menu } = resolveNavigation(
      navigation({ menu: [{ ...group, highlighted: true }, group] }),
      { [PAUSE]: '/pausa' },
    );
    const links = [{ label: 'La pausa', href: '/pausa', highlighted: false }];
    expect(menu).toEqual([
      { label: 'Debate', links, highlighted: true },
      { label: 'Debate', links, highlighted: false },
    ]);
  });

  it('gives what is there in a link of a group’s, only where it’s said', () => {
    const links = [{ ...link, text: 'Por qué frenar' }, link];
    const { menu } = resolveNavigation(navigation({ menu: [{ label: 'Debate', links }] }), {
      [PAUSE]: '/pausa',
    });
    const shown = { label: 'La pausa', href: '/pausa', highlighted: false };
    expect(menu).toStrictEqual([
      { label: 'Debate', links: [{ ...shown, text: 'Por qué frenar' }, shown], highlighted: false },
    ]);
  });

  it('drops a link to a page the site doesn’t show, and a group left with none', () => {
    const shown = resolveNavigation(
      navigation({
        menu: [draft, { label: 'Debate', links: [link, draft] }, { label: 'Solo', links: [draft] }],
        footer: {
          columns: [
            { label: 'Pie', links: [draft] },
            { label: 'Más', links: [link, draft] },
          ],
        },
      }),
      { [PAUSE]: '/pausa' },
    );
    expect(shown.menu).toEqual([
      {
        label: 'Debate',
        links: [{ label: 'La pausa', href: '/pausa', highlighted: false }],
        highlighted: false,
      },
    ]);
    expect(shown.footer.columns).toEqual([
      { label: 'Más', links: [{ label: 'La pausa', href: '/pausa', highlighted: false }] },
    ]);
  });
});

describe('menuWidth', () => {
  it('counts the arrow of a group and of a link to another site, as saved and as shown', () => {
    const label = 'Uno';
    const plain = menuWidth([{ label, page: PAUSE }]);
    expect(menuWidth([{ label, href: '/uno', highlighted: false }])).toBe(plain);
    const group = menuWidth([{ label, links: [] }]);
    expect(group).toBeGreaterThan(plain);
    for (const outside of [
      { label, url: 'https://example.org' },
      { label, href: 'https://example.org', highlighted: false },
    ]) {
      expect(menuWidth([outside])).toBe(group);
    }
    expect(
      menuWidth([
        { label, page: PAUSE },
        { label, links: [] },
      ]),
    ).toBe(plain + group);
  });
});
