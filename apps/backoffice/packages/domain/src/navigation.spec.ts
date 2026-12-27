import { describe, expect, it } from 'vitest';

import {
  DEFAULT_NAVIGATION,
  navigationProblems,
  resolveNavigation,
  type SiteNavigation,
} from './navigation.js';

const PAUSE = '0193b3c2-0000-7000-8000-000000000001';
const DRAFT = '0193b3c2-0000-7000-8000-000000000002';

const navigation = (over: Partial<SiteNavigation> = {}): SiteNavigation => ({
  menu: [],
  footer: { button: null, columns: [] },
  channels: [],
  ...over,
});

const kinds = (document: unknown) =>
  navigationProblems(document).map(({ at, kind }) => `${at}: ${kind}`);

describe('navigationProblems', () => {
  it('accepts what the site starts with', () => {
    expect(navigationProblems(DEFAULT_NAVIGATION)).toEqual([]);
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
        footer: { button: { label: 'Únete' }, columns: [{ label: 'x'.repeat(61), links: [{}] }] },
        channels: [
          { channel: 'email', url: 'https://example.org' },
          { channel: 'x', url: 'https://x.com/a' },
          { channel: 'x', url: 'https://x.com/b' },
          { channel: 'myspace', url: 'https://example.org' },
        ],
      }),
    ).toEqual([
      'menu.0.links.0: label',
      'menu.1: empty',
      'footer.button: target',
      'footer.columns.0: label',
      'footer.columns.0.links.0: label',
      'footer.columns.0.links.0: target',
      'channels.0: target',
      'channels.2: repeated',
      'channels.3: shape',
    ]);
  });

  it('allows one highlighted entry, groups one level deep, and nothing it doesn’t know', () => {
    const one = { label: 'Uno', page: PAUSE, highlighted: true };
    expect(kinds(navigation({ menu: [one, one] }))).toEqual(['menu.1: highlighted']);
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

  it('drops a link to a page the site doesn’t show, and a group left with none', () => {
    const shown = resolveNavigation(
      navigation({
        menu: [draft, { label: 'Debate', links: [link, draft] }, { label: 'Solo', links: [draft] }],
        footer: { button: draft, columns: [{ label: 'Pie', links: [draft] }] },
      }),
      { [PAUSE]: '/pausa' },
    );
    expect(shown.menu).toEqual([
      { label: 'Debate', links: [{ label: 'La pausa', href: '/pausa' }], highlighted: false },
    ]);
    expect(shown.footer).toEqual({ button: null, columns: [] });
  });
});
