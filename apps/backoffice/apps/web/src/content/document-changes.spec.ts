import type { SiteHome } from '@backoffice/domain/home';
import type { SiteNavigation } from '@backoffice/domain/navigation';

import { getTranslator } from '@backoffice/i18n/messages';
import { describe, expect, it } from 'vitest';

import { type DocumentChange, homeChanges, navigationChanges } from './document-changes';
import { documentChangesText } from './document-changes-text';

const text = documentChangesText(getTranslator());
const page = (n: number) => `0190f8c4-0000-7000-8000-00000000000${n}`;
const picture = (n: number) => `0190f8c4-0000-7000-8000-00000000010${n}`;
const around = {
  pages: [
    { id: page(1), title: 'Dudas', path: '/dudas', published: true },
    { id: page(2), title: 'Aprender', path: '/aprender', published: false },
  ],
  feeds: [{ id: page(8), name: 'Boletín' }],
  images: [
    { id: picture(1), alt: 'Una cara' },
    { id: picture(2), alt: 'Una cara' },
    { id: picture(3), alt: '' },
  ],
};

/** A change in one line: what goes in [-…-], what comes in {+…+}. */
const read = ({ under, parts, moved }: DocumentChange) =>
  `${under} | ${parts
    .map(({ kind, text: words }) =>
      kind === 'same' ? words : kind === 'added' ? `{+${words}+}` : `[-${words}-]`,
    )
    .join('')}${moved === true ? ' (moved)' : ''}`;

describe('what changes in the menu', () => {
  const site = (changed: Partial<SiteNavigation> = {}): SiteNavigation => ({
    menu: [
      { label: 'Dudas', page: page(1) },
      {
        label: 'Aprender',
        links: [
          { label: 'Vídeos', page: page(2) },
          { label: 'Dona', url: 'https://ejemplo.test/dona' },
        ],
      },
    ],
    footer: { columns: [{ label: 'Más', links: [{ label: 'Dudas', page: page(1) }] }] },
    icons: [{ icon: 'brands/x-twitter', label: 'X', url: 'https://x.ejemplo.test' }],
    ...changed,
  });
  const changes = (after: SiteNavigation, before = site()) =>
    navigationChanges(before, after, around, text).map(read);
  const [first, group] = site().menu;
  const links = group && 'links' in group ? group.links : [];

  it('is nothing between a version and itself', () => {
    expect(changes(site())).toEqual([]);
  });

  it('is a link’s few words, which come alone', () => {
    const menu = [
      first!,
      { label: 'Aprender', links: [{ ...links[0]!, text: 'Para empezar' }, links[1]!] },
    ];
    expect(changes(site({ menu }))).toEqual([
      'Menú, grupo «Aprender» | {+Vídeos: «Para empezar»+}',
    ]);
  });

  it('is where a link leads, though its name is the same', () => {
    const menu = [
      first!,
      { label: 'Aprender', links: [links[0]!, { label: 'Dona', url: 'https://otra.test/dona' }] },
    ];
    expect(changes(site({ menu }))).toEqual([
      'Menú, grupo «Aprender» | Dona → [-https://ejemplo.test/dona-]{+https://otra.test/dona+}',
    ]);
    const icons = [{ icon: 'brands/x-twitter', label: 'X', url: 'https://y.ejemplo.test' }];
    expect(changes(site({ icons }))).toEqual([
      'Iconos del pie | X → [-https://x.ejemplo.test-]{+https://y.ejemplo.test+} (brands/x-twitter)',
    ]);
  });

  it('is a name, a link that goes, one in another place and one that isn’t published yet', () => {
    const menu = [
      { label: 'Aprender', links: [{ label: 'Películas', page: page(2) }] },
      first!,
      { label: 'Nuevo', page: page(2), highlighted: true },
    ];
    expect(changes(site({ menu }))).toEqual([
      'El menú | Dudas → /dudas (moved)',
      'El menú | {+Nuevo → /aprender (sin publicar)+}',
      'El menú | {+Nuevo: destacado+}',
      'Menú, grupo «Aprender» | [-Dona → https://ejemplo.test/dona-]',
      'Menú, grupo «Aprender» | [-Vídeos-]{+Películas+} → /aprender (sin publicar)',
    ]);
  });

  it('tells apart two links to the same page that change places', () => {
    const [one, two] = [
      { label: 'Uno', page: page(1) },
      { label: 'Dos', page: page(1) },
    ];
    const rest = ['a', 'b', 'c'].map((label) => ({ label, url: `https://${label}.ejemplo.test` }));
    expect(
      changes(site({ menu: [...rest, two, one] }), site({ menu: [one, two, ...rest] })),
    ).toEqual(['El menú | Dos → /dudas (moved)', 'El menú | Uno → /dudas (moved)']);
  });

  it('is a column that comes, with all it has, and one that goes', () => {
    const columns = [
      { label: 'Más', links: [{ label: 'Dudas', page: page(1) }] },
      { label: 'Otra', links: [{ label: 'Dona', url: 'https://ejemplo.test/dona' }] },
    ];
    expect(changes(site({ footer: { columns } }))).toEqual([
      'Pie, columna «Otra» | {+Pie, columna «Otra»+}',
      'Pie, columna «Otra» | {+Dona → https://ejemplo.test/dona+}',
    ]);
    expect(changes(site(), site({ footer: { columns } }))).toEqual([
      'Pie, columna «Otra» | [-Pie, columna «Otra»-]',
    ]);
  });
});

describe('what changes in the home page', () => {
  const hero = { type: 'hero' as const, kicker: '', title: 'Hola', lead: '', buttons: [] };
  const quote = { text: 'Cuidado.', who: 'Persona de ejemplo', role: '' };
  const quotes = (changed: object = {}) => ({
    type: 'quotes' as const,
    title: 'Qué dicen',
    columns: 2,
    quotes: [{ ...quote, ...changed }],
  });
  const stats = (people?: boolean) => ({
    type: 'stats' as const,
    title: 'Qué opinan',
    columns: 2,
    stats: [{ figure: '70 %', text: 'quiere más control', source: null }],
    ...(people === undefined ? {} : { people }),
  });
  const press = (image?: string) => ({
    type: 'press' as const,
    title: 'En los medios',
    outlets: [
      {
        name: 'Diario',
        url: 'https://diario.ejemplo.test',
        ...(image === undefined ? {} : { image: `imagen:${image}` }),
      },
    ],
  });
  const changes = (before: SiteHome['blocks'], after: SiteHome['blocks']) =>
    homeChanges({ blocks: before }, { blocks: after }, around, text).map(read);

  it('is a face, a logo and the people of a percentage, and nothing else', () => {
    expect(
      changes(
        [hero, quotes(), stats(), press()],
        [hero, quotes({ image: `imagen:${picture(1)}` }), stats(true), press(picture(3))],
      ),
    ).toEqual([
      'Citas: Qué dicen | {+Persona de ejemplo. Foto: «Una cara»+}',
      'Cifras: Qué opinan | {+Dibujar los porcentajes: sí+}',
      'Prensa: En los medios | {+Diario. Logotipo: una imagen sin describir+}',
    ]);
  });

  it('is another picture, though both are described alike', () => {
    expect(
      changes(
        [hero, quotes({ image: `imagen:${picture(1)}` })],
        [hero, quotes({ image: `imagen:${picture(2)}` })],
      ),
    ).toEqual([
      'Citas: Qué dicen | [-Persona de ejemplo. Foto: «Una cara»-]{+ Persona de ejemplo. Foto: «Una cara»+}',
    ]);
  });

  it('is a block in another place, once, and one that comes with all it says', () => {
    expect(changes([hero, quotes(), press()], [hero, press(), quotes()])).toEqual([
      'Citas: Qué dicen | Citas: Qué dicen (moved)',
    ]);
    expect(changes([hero], [hero, press()])).toEqual([
      'Prensa: En los medios | {+Prensa: En los medios+}',
      'Prensa: En los medios | {+Nombre: Diario → https://diario.ejemplo.test+}',
    ]);
    expect(changes([hero, press()], [hero])).toEqual([
      'Prensa: En los medios | [-Prensa: En los medios-]',
    ]);
  });

  it('is a block hidden, and its title', () => {
    expect(
      changes([hero, press()], [hero, { ...press(), title: 'En la prensa', hidden: true }]),
    ).toEqual([
      'Prensa: En la prensa | Prensa: En [-los medios-]{+la prensa+}',
      'Prensa: En la prensa | {+Oculto: sí+}',
    ]);
  });

  it('says each feed by its name, and where each link leads', () => {
    const news = (feeds: string[], link: null | { label: string; page: string }) => ({
      type: 'news' as const,
      title: '',
      feeds,
      count: 3,
      look: 'list' as const,
      columns: 1,
      photo: false,
      feedLinks: false,
      link,
      order: 'latest' as const,
      date: true,
      summary: false,
    });
    expect(
      changes(
        [hero, news([page(8), page(9)], null)],
        [hero, news([page(8)], { label: 'Más', page: page(1) })],
      ),
    ).toEqual([
      'Novedades | De dónde sale: Boletín[-, una fuente quitada-]',
      'Novedades | {+Enlace: Más → /dudas+}',
    ]);
  });
});
