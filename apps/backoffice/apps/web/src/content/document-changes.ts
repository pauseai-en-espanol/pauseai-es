import type { HomeBlock, HomeLink, SiteHome } from '@backoffice/domain/home';
import type { NavigationLink, SiteNavigation } from '@backoffice/domain/navigation';

import { imageIdOf } from '@backoffice/domain/images';

import { fill } from '@/fill';

import type { DocumentChangesText } from './document-changes-text';
import type { PageOption } from './navigation-draft';

import { align, aroundChanges, compareWords, type Part, wordsOf } from './compare';

/**
 * What changes from one version to another of the menu with the footer, or of the home page (content spec §3b, §3c): each
 * is read as sections of lines in words, and what is compared is those lines, addresses and pictures included, so a
 * link that leads elsewhere is never missed.
 */

export interface DocumentChange {
  /** The section it's in: "Menú, grupo «Aprender»", "Citas: Qué dicen". */
  under: string;
  parts: Part[];
  /** The same as it was, in another place. */
  moved?: boolean;
}

export interface Section {
  /** What it is, for one to be compared with another of its kind. */
  kind: string;
  name: string;
  lines: Line[];
  /** Said to be in another place when it is; a group of the menu's is a line of the menu's, which says it. */
  ordered: boolean;
}

export interface Around {
  pages: readonly PageOption[];
  feeds: readonly { id: string; name: string }[];
  images: readonly { id: string; alt: string }[];
}

interface Line {
  text: string;
  /** What tells it from another in the same words: a picture's id. */
  id?: string;
  /** What it's a line of, the surest first: one that changes is the one before with the same. */
  keys: string[];
}
const sectionsOfNavigation = (
  { menu, footer, icons }: SiteNavigation,
  { pages }: Pick<Around, 'pages'>,
  text: DocumentChangesText,
): Section[] => {
  const link = ({
    label,
    text: words,
    highlighted,
    ...target
  }: { text?: string } & NavigationLink): Line[] => {
    const to = addressOf(target, pages, text);
    const line = (kind: string, said: string): Line => ({
      text: said,
      keys: [`${kind} ${to}`, `${kind} ${label}`],
    });
    return [
      line('link', `${label} → ${to}`),
      ...(words === undefined ? [] : [line('text', `${label}: «${words}»`)]),
      ...(highlighted === true ? [line('highlighted', `${label}: ${text.highlighted}`)] : []),
    ];
  };
  return [
    {
      kind: 'menu',
      name: text.menu,
      ordered: false,
      lines: menu.flatMap((entry) =>
        'links' in entry
          ? [
              {
                text: `${entry.label} (${text.group})${entry.highlighted === true ? ` · ${text.highlighted}` : ''}`,
                keys: [`group ${entry.label}`],
              },
            ]
          : link(entry),
      ),
    },
    ...menu.flatMap((entry) =>
      'links' in entry
        ? [
            {
              kind: 'group',
              name: fill(text.inGroup, { name: entry.label }),
              ordered: false,
              lines: entry.links.flatMap(link),
            },
          ]
        : [],
    ),
    ...footer.columns.map((column) => ({
      kind: 'column',
      name: fill(text.inColumn, { name: column.label }),
      ordered: true,
      lines: column.links.flatMap(link),
    })),
    {
      kind: 'icons',
      name: text.icons,
      ordered: false,
      lines: icons.map(({ icon, label, url }) => ({
        text: `${label} → ${url} (${icon})`,
        keys: [`icon ${label}`, `icon ${url}`],
      })),
    },
  ];
};

const addressOf = (
  { page, url }: Pick<HomeLink, 'page' | 'url'>,
  pages: readonly PageOption[],
  text: DocumentChangesText,
): string => {
  if (page === undefined) {
    return url ?? text.nowhere;
  }
  const found = pages.find(({ id }) => id === page);
  return found === undefined
    ? text.pageGone
    : found.published
      ? found.path
      : `${found.path} (${text.unpublished})`;
};

const sectionsOfHome = (
  { blocks }: SiteHome,
  { pages, feeds, images }: Around,
  text: DocumentChangesText,
): Section[] => {
  const { field } = text;
  const to = (link: HomeLink) => `${link.label} → ${addressOf(link, pages, text)}`;
  /** A field of the block's or of one of its things, said with its name; nothing when it's empty. */
  const said = (
    name: string,
    value: number | string | null | undefined,
    { of = '', place = 0, id }: { of?: string; place?: number; id?: string | undefined } = {},
  ): Line[] =>
    value === '' || value === null || value === undefined
      ? []
      : [
          {
            text: `${of === '' ? '' : `${of}. `}${name}: ${value}`,
            keys: [`${of} ${name}`, `${place} ${name}`],
            ...(id === undefined ? {} : { id }),
          },
        ];
  const is = (name: string, value: boolean | undefined): Line[] =>
    said(name, value === true ? text.yes : undefined);
  const picture = (name: string, image: string | undefined, of: string, place: number) => {
    const id = image === undefined ? undefined : imageIdOf(image);
    const alt = images.find((one) => one.id === id)?.alt ?? '';
    return said(
      name,
      image === undefined ? undefined : alt === '' ? text.undescribed : `«${alt}»`,
      { of, place, id },
    );
  };
  const contentOf = (block: HomeBlock): Line[] => {
    switch (block.type) {
      case 'hero':
        return [
          ...said(field.kicker, block.kicker),
          ...said(field.text, block.lead),
          ...block.buttons.flatMap(({ highlighted, ...link }, place) => [
            ...said(field.button, to(link), { place }),
            ...said(field.highlighted, highlighted === true ? text.yes : null, {
              of: link.label,
              place,
            }),
          ]),
        ];
      case 'photos':
        return [
          ...block.photos.flatMap(({ image, x, y }, place) => {
            const [photo] = picture(field.photo, image, '', place);
            return photo ? [{ ...photo, text: `${photo.text} (${x} %, ${y} %)` }] : [];
          }),
          ...said(field.seconds, block.seconds),
        ];
      case 'cards':
        return [
          ...said(field.columns, block.columns),
          ...block.cards.flatMap(({ kicker, title, text: words, link }, place) => {
            const at = { of: title, place };
            return [
              ...said(field.card, title, { place }),
              ...said(field.kicker, kicker, at),
              ...said(field.text, words, at),
              ...said(field.link, link && to(link), at),
            ];
          }),
        ];
      case 'news':
      case 'events':
        return [
          ...said(
            field.feeds,
            block.feeds
              .map((id) => feeds.find((feed) => feed.id === id)?.name ?? text.feedGone)
              .join(', '),
          ),
          ...said(field.count, block.count),
          ...said(field.look, text.lookIs[block.look]),
          ...said(field.columns, block.columns),
          ...is(field.photo, block.photo),
          ...is(field.feedLinks, block.feedLinks),
          ...said(field.link, block.link && to(block.link)),
          ...(block.type === 'news'
            ? [
                ...said(field.order, text.orderIs[block.order]),
                ...is(field.date, block.date),
                ...is(field.summary, block.summary),
              ]
            : said(field.whenNone, block.empty)),
        ];
      case 'quotes':
        return [
          ...said(field.columns, block.columns),
          ...block.quotes.flatMap(({ text: words, who, role, image }, place) => {
            const at = { of: who, place };
            return [
              ...said(field.quote, `«${words}»`, at),
              ...said(field.role, role, at),
              ...picture(field.photo, image, who, place),
            ];
          }),
        ];
      case 'stats':
        return [
          ...said(field.columns, block.columns),
          ...is(field.people, block.people),
          ...block.stats.flatMap(({ figure, text: words, source }, place) => {
            const at = { of: figure, place };
            return [...said(field.of, words, at), ...said(field.source, source && to(source), at)];
          }),
        ];
      case 'press':
        return block.outlets.flatMap(({ name, url, image }, place) => [
          ...said(field.outlet, `${name} → ${url}`, { place }),
          ...picture(field.logo, image, name, place),
        ]);
      case 'letter':
        return [...said(field.text, block.text), ...said(field.link, to(block.link))];
      case 'text':
        return said(field.text, block.body);
    }
  };
  return blocks.map((block) => ({
    kind: block.type,
    // Its title is in its name, so it's no line of its own.
    name:
      'title' in block && block.title !== ''
        ? `${text.type[block.type]}: ${block.title}`
        : text.type[block.type],
    ordered: true,
    lines: [
      ...is(text.hidden, 'hidden' in block && block.hidden === true),
      ...is(text.onPhotos, 'onPhotos' in block && block.onPhotos === true),
      ...contentOf(block),
    ],
  }));
};

const identityOf = ({ text, id = '' }: Line): string => `${text}\n${id}`;
/** An address is one word: where a link led and where it leads are read whole, not put together from pieces. */
const wordsAndAddresses = (text: string): string[] =>
  text
    .split(/(?<=\s)((?:https?:|mailto:|tel:|\/)\S*)/u)
    .flatMap((piece, index) => (index % 2 === 1 ? [piece] : wordsOf(piece)));
/** From one line to another in its place: its words, or all of it when they are the same and what it is isn't. */
const partsBetween = (before: string, after: string): Part[] =>
  before === after
    ? [
        { kind: 'removed', text: before },
        { kind: 'added', text: ` ${after}` },
      ]
    : aroundChanges(compareWords(before, after, wordsAndAddresses));

const linesChanged = (
  before: readonly Line[],
  after: readonly Line[],
): Omit<DocumentChange, 'under'>[] => {
  const steps = align(before, after, identityOf);
  const added = steps.flatMap(({ kind, item }) => (kind === 'added' ? [item] : []));
  const removed = steps.flatMap(({ kind, item }) => (kind === 'removed' ? [item] : []));
  // Each line that comes, with the one it takes the place of: the very same, or the surest there is.
  const pairs = new Map<Line, Line>();
  const left = new Set(removed);
  const pair = (isOf: (line: Line, old: Line) => boolean) => {
    for (const line of added) {
      const old = pairs.has(line) ? undefined : [...left].find((one) => isOf(line, one));
      if (old) {
        pairs.set(line, old);
        left.delete(old);
      }
    }
  };
  pair((line, old) => identityOf(line) === identityOf(old));
  for (const place of [0, 1]) {
    pair((line, old) => line.keys[place] !== undefined && line.keys[place] === old.keys[place]);
  }
  return steps.flatMap(({ kind, item }) => {
    if (kind === 'same' || (kind === 'removed' && !left.has(item))) {
      return [];
    }
    const old = pairs.get(item);
    if (old === undefined) {
      return [{ parts: [{ kind, text: item.text }] }];
    }
    return identityOf(old) === identityOf(item)
      ? [{ parts: [{ kind: 'same' as const, text: item.text }], moved: true }]
      : [{ parts: partsBetween(old.text, item.text) }];
  });
};

/** Which section of before each one is now: the same, else one with its name, else the next of its kind. */
const pairSections = (
  before: readonly Section[],
  after: readonly Section[],
): Map<Section, Section> => {
  const pairs = new Map<Section, Section>();
  const left = new Set(before);
  const written = ({ name, lines }: Section) => [name, ...lines.map(identityOf)].join('\n');
  for (const isOf of [
    (one: Section, old: Section) => written(one) === written(old),
    (one: Section, old: Section) => one.name === old.name,
    () => true,
  ]) {
    for (const section of after) {
      const old = pairs.has(section)
        ? undefined
        : [...left].find((one) => one.kind === section.kind && isOf(section, one));
      if (old) {
        pairs.set(section, old);
        left.delete(old);
      }
    }
  }
  return pairs;
};

/** Every change from some sections to others, in the order they have now; what goes whole, last. */
export const sectionChanges = (
  before: readonly Section[],
  after: readonly Section[],
): DocumentChange[] => {
  const pairs = pairSections(before, after);
  const kept = new Set(pairs.values());
  const place = new Map(before.map((section, index) => [section, String(index)]));
  const placeOf = (section: Section | undefined) => (section && place.get(section)) ?? '';
  const inOrder = after.filter((section) => section.ordered && pairs.has(section));
  const moved = new Set(
    align(
      before.filter((section) => section.ordered && kept.has(section)).map(placeOf),
      inOrder.map((section) => placeOf(pairs.get(section))),
      (one) => one,
    ).flatMap(({ kind, item }) => (kind === 'added' ? [item] : [])),
  );
  return [
    ...after.flatMap((section) => {
      const { name, lines } = section;
      const old = pairs.get(section);
      if (old === undefined) {
        return [
          { under: name, parts: [{ kind: 'added' as const, text: name }] },
          ...lines.map((line) => ({
            under: name,
            parts: [{ kind: 'added' as const, text: line.text }],
          })),
        ];
      }
      return [
        ...(moved.has(placeOf(old))
          ? [{ under: name, parts: [{ kind: 'same' as const, text: name }], moved: true }]
          : []),
        ...(old.name === name ? [] : [{ under: name, parts: partsBetween(old.name, name) }]),
        ...linesChanged(old.lines, lines).map((change) => ({ under: name, ...change })),
      ];
    }),
    ...before
      .filter((section) => !kept.has(section))
      .map(({ name }) => ({ under: name, parts: [{ kind: 'removed' as const, text: name }] })),
  ];
};

export const navigationChanges = (
  before: SiteNavigation,
  after: SiteNavigation,
  around: Pick<Around, 'pages'>,
  text: DocumentChangesText,
): DocumentChange[] =>
  sectionChanges(
    sectionsOfNavigation(before, around, text),
    sectionsOfNavigation(after, around, text),
  );

export const homeChanges = (
  before: SiteHome,
  after: SiteHome,
  around: Around,
  text: DocumentChangesText,
): DocumentChange[] =>
  sectionChanges(sectionsOfHome(before, around, text), sectionsOfHome(after, around, text));
