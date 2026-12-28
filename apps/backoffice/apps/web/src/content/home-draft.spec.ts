import type { SiteFeed } from '@backoffice/domain/feeds';

import {
  HOME_BLOCK_TYPES,
  HOME_LIMITS,
  type HomeBlockType,
  homeProblems,
  type SiteHome,
} from '@backoffice/domain/home';
import { describe, expect, it } from 'vitest';

import type { PageOption } from './navigation-draft';

import {
  added,
  asShown,
  asVisited,
  type BlockDraft,
  changed,
  documentOf,
  draftOf,
  dropOn,
  type HomeDraft,
  itemsOf,
  linkState,
  moved,
  newBlock,
  problemsIn,
  removed,
  roomFor,
  siteFeeds,
  summaryOf,
  textAt,
  valueAt,
  withItems,
  withValueAt,
} from './home-draft';

const id = (n: number) => `0190f8c4-0000-7000-8000-00000000000${n}`;
const page = (n: number, path: string, published = true): PageOption => ({
  id: id(n),
  title: `Página ${n}`,
  path,
  published,
});
const PAGES = [page(1, '/unete'), page(2, '/propuesta', false)];

const HOME: SiteHome = {
  blocks: [
    {
      type: 'hero',
      kicker: 'De ejemplo',
      title: 'Una portada',
      lead: '',
      buttons: [
        { label: 'Únete', page: id(1), highlighted: true },
        { label: 'Dona', url: 'https://dona.example.org' },
      ],
    },
    {
      type: 'cards',
      title: '',
      columns: 3,
      cards: [
        {
          kicker: '',
          title: 'La propuesta',
          text: 'Texto.',
          link: { label: 'Léela', page: id(2) },
        },
        { kicker: '', title: 'Sin enlace', text: '', link: null },
      ],
    },
    {
      type: 'stats',
      title: '',
      columns: 2,
      stats: [
        { figure: '86 %', text: 'de ejemplo', source: { label: 'Encuesta de ejemplo, 2023' } },
      ],
    },
    { type: 'text', title: 'Oculto', body: 'Texto.', hidden: true },
  ],
};
const FEEDS: SiteFeed[] = [
  { id: id(5), kind: 'substack', name: 'Boletín', url: 'https://boletin.example.org', items: [] },
  { id: id(6), kind: 'luma', name: 'Eventos', url: 'https://luma.example.org', items: [] },
  {
    id: id(7),
    kind: 'youtube_shorts',
    name: 'Short',
    url: 'https://videos.example.org',
    items: [],
  },
];
const WORDS = {
  news: 'Últimas noticias',
  events: 'Próximos eventos',
  letter: 'Suscríbete',
  letterLink: 'Suscribirse',
  press: 'Han hablado',
};
const keysOf = ({ blocks }: HomeDraft) => blocks.map(({ key }) => key);
const blockAt = (draft: HomeDraft, index: number): BlockDraft => {
  const block = draft.blocks[index];
  if (block === undefined) {
    throw new Error(`No block ${index}`);
  }
  return block;
};

describe('the document and the editor’s draft of it', () => {
  it('comes back the same: links to pages, to other sites, only words, and none', () => {
    expect(documentOf(draftOf(HOME))).toEqual(HOME);
  });

  it('loses the spaces around what was typed, however deep', () => {
    const draft = changed(draftOf(HOME), 'bloque-1', 'cards.0.title', '  La propuesta ');
    expect(documentOf(draft)).toEqual(HOME);
  });

  it('takes a link without words for none, whatever it leads to', () => {
    const draft = changed(draftOf(HOME), 'bloque-1', 'cards.0.link.label', '  ');
    expect(valueAt(documentOf(draft), 'blocks.1.cards.0.link')).toBeNull();
  });

  it('keeps a link that has words and leads nowhere yet, which can’t be saved', () => {
    const draft = changed(draftOf(HOME), 'bloque-1', 'cards.1.link.label', 'Más');
    expect(valueAt(documentOf(draft), 'blocks.1.cards.1.link')).toEqual({ label: 'Más' });
    expect([...problemsIn(draft)]).toEqual([
      ['bloque-1', [{ at: 'cards.1.link.target', kind: 'target' }]],
    ]);
  });

  it('says nothing of a block being hidden once it’s shown again', () => {
    const draft = changed(draftOf(HOME), 'bloque-3', 'hidden', false);
    expect(documentOf(draft).blocks[3]).toEqual({ type: 'text', title: 'Oculto', body: 'Texto.' });
  });
});

describe('a value by its place', () => {
  it('is read and changed within lists, leaving the rest as it was', () => {
    const block = blockAt(draftOf(HOME), 1);
    const next = withValueAt(block, 'cards.1.title', 'Otra');
    expect(textAt(next, 'cards.1.title')).toBe('Otra');
    expect(textAt(next, 'cards.0.title')).toBe('La propuesta');
    expect(textAt(block, 'cards.1.title')).toBe('Sin enlace');
    expect(Array.isArray(valueAt(next, 'cards'))).toBe(true);
  });

  it('is nothing where there is none, and no text where it isn’t one', () => {
    expect(valueAt(HOME, 'blocks.9.title')).toBeUndefined();
    expect(textAt(HOME, 'blocks.0.buttons')).toBe('');
  });
});

describe('the order of the blocks', () => {
  const draft = draftOf(HOME);

  it('moves a block, never before the page’s title, nor past the end', () => {
    expect(keysOf(moved(draft, 'bloque-3', 1))).toEqual([
      'bloque-0',
      'bloque-3',
      'bloque-1',
      'bloque-2',
    ]);
    expect(keysOf(moved(draft, 'bloque-3', 0))[0]).toBe('bloque-0');
    expect(keysOf(moved(draft, 'bloque-1', 99)).at(-1)).toBe('bloque-1');
  });

  it('leaves the page’s title where it is, and in it', () => {
    expect(moved(draft, 'bloque-0', 2)).toBe(draft);
    expect(keysOf(removed(draft, 'bloque-0'))).toEqual(keysOf(draft));
    expect(keysOf(removed(draft, 'bloque-1'))).not.toContain('bloque-1');
  });

  it('adds one after the title at the soonest', () => {
    const block = newBlock('text', 'nuevo-1', [], WORDS);
    expect(keysOf(added(draft, block, 0)).indexOf('nuevo-1')).toBe(1);
    expect(keysOf(added(draft, block, 4)).indexOf('nuevo-1')).toBe(4);
  });

  it('drops one before or after another by the half the pointer is on', () => {
    // Its place once it's out of where it was.
    expect(dropOn(draft, 'bloque-1', 'bloque-3', 0.2)).toEqual({ index: 2, side: 'before' });
    expect(dropOn(draft, 'bloque-1', 'bloque-3', 0.8)).toEqual({ index: 3, side: 'after' });
    expect(dropOn(draft, 'bloque-3', 'bloque-1', 0.2)).toEqual({ index: 1, side: 'before' });
  });

  it('drops nothing before the title, on itself or on what isn’t there', () => {
    expect(dropOn(draft, 'bloque-3', 'bloque-0', 0.2)).toBeUndefined();
    expect(dropOn(draft, 'bloque-3', 'bloque-0', 0.8)).toEqual({ index: 1, side: 'after' });
    expect(dropOn(draft, 'bloque-3', 'bloque-3', 0.8)).toBeUndefined();
    expect(dropOn(draft, 'bloque-3', 'otro', 0.8)).toBeUndefined();
  });
});

describe('a new block', () => {
  const kinds = HOME_BLOCK_TYPES.filter(
    (type): type is Exclude<HomeBlockType, 'hero'> => type !== 'hero',
  );

  it.each(kinds)('is one the document takes, but for what is to be written: %s', (type) => {
    const draft = added(draftOf(HOME), newBlock(type, 'nuevo-1', FEEDS, WORDS), 1);
    const kindsOf = homeProblems(documentOf(draft)).map(({ kind }) => kind);
    expect(kindsOf.filter((kind) => kind !== 'required' && kind !== 'target')).toEqual([]);
  });

  it('shows from the start all the feeds of its kind', () => {
    expect(newBlock('news', 'uno', FEEDS, WORDS)).toMatchObject({ feeds: [id(5), id(7)] });
    expect(newBlock('events', 'uno', FEEDS, WORDS)).toMatchObject({ feeds: [id(6)] });
  });

  it('invites to the newsletter there is', () => {
    expect(textAt(newBlock('letter', 'uno', FEEDS, WORDS), 'link.url')).toBe(
      'https://boletin.example.org/subscribe',
    );
    expect(textAt(newBlock('letter', 'uno', [], WORDS), 'link.url')).toBe('');
  });
});

describe('the things of a block', () => {
  const block = blockAt(draftOf(HOME), 1);
  const titles = (one: BlockDraft) => itemsOf(one, 'cards').map((card) => textAt(card, 'title'));

  it('are added at the end, taken out and moved', () => {
    expect(titles(withItems(block, 'cards', { add: true }))).toEqual([
      'La propuesta',
      'Sin enlace',
      '',
    ]);
    expect(titles(withItems(block, 'cards', { remove: 0 }))).toEqual(['Sin enlace']);
    expect(titles(withItems(block, 'cards', { move: 0, to: 1 }))).toEqual([
      'Sin enlace',
      'La propuesta',
    ]);
  });

  it('have the room the document gives them', () => {
    expect(roomFor('buttons')).toBe(HOME_LIMITS.buttons);
    expect(roomFor('outlets')).toBe(HOME_LIMITS.outlets);
    expect(roomFor('cards')).toBe(HOME_LIMITS.items);
  });
});

describe('where a link leads', () => {
  const link = (target: string, url = '') => ({ label: 'Más', target, url });

  it('tells a page the site shows from one it doesn’t, and from nowhere', () => {
    expect(linkState(link(id(1)), PAGES)).toBe('ready');
    expect(linkState(link(id(2)), PAGES)).toBe('unpublished');
    expect(linkState(link(id(9)), PAGES)).toBe('nowhere');
    expect(linkState(link(''), PAGES)).toBe('nowhere');
    expect(linkState(link('url', ' https://example.org '), PAGES)).toBe('ready');
    expect(linkState(link('url', 'http://example.org'), PAGES)).toBe('nowhere');
  });
});

describe('what is drawn', () => {
  it('in the editor, every link with words: unpublished pages’ and those that lead nowhere yet too', () => {
    const draft = changed(draftOf(HOME), 'bloque-1', 'cards.1.link.label', 'Más');
    expect(asShown(blockAt(draft, 1), PAGES)).toMatchObject({
      cards: [
        { link: { label: 'Léela', href: '/propuesta' } },
        { link: { label: 'Más', href: null } },
      ],
    });
  });

  it('for a visitor, only what the site would show', () => {
    const blocks = asVisited(draftOf(HOME), PAGES);
    expect(blocks.map(({ type }) => type)).toEqual(['hero', 'cards', 'stats']);
    expect(valueAt(blocks, '1.cards.0.link')).toBeNull();
    expect(valueAt(blocks, '0.buttons.0.href')).toBe('/unete');
  });

  it('for a visitor, no block that couldn’t be saved, but always the title', () => {
    const unfinished = changed(
      changed(draftOf(HOME), 'bloque-0', 'title', ''),
      'bloque-1',
      'cards.0.title',
      '',
    );
    expect(asVisited(unfinished, PAGES).map(({ type }) => type)).toEqual(['hero', 'stats']);
  });
});

describe('what a block is told by', () => {
  it('its title, or what it holds', () => {
    const { blocks } = draftOf(HOME);
    expect(blocks.map(summaryOf)).toEqual([
      'Una portada',
      'La propuesta, Sin enlace',
      '86 %',
      'Oculto',
    ]);
  });
});

describe('the feeds as the site gets them', () => {
  it('go without what is kept off it', () => {
    const item = (n: number, hidden: boolean) => ({
      id: id(n),
      title: `Entrega ${n}`,
      url: 'https://boletin.example.org/p/uno',
      summary: null,
      at: '2026-12-01T10:00:00Z',
      endsAt: null,
      place: null,
      image: null,
      hidden,
    });
    const [feed] = siteFeeds([
      {
        id: id(5),
        kind: 'substack',
        name: 'Boletín',
        url: 'https://boletin.example.org',
        items: [item(1, false), item(2, true)],
        readAt: null,
        succeededAt: null,
        problem: null,
      },
    ]);
    expect(feed?.items.map(({ title }) => title)).toEqual(['Entrega 1']);
  });
});
