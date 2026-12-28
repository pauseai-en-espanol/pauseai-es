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
  coverable,
  covering,
  documentOf,
  draftOf,
  dropOn,
  type HomeDraft,
  isMovable,
  isOnPhotos,
  itemsOf,
  linkState,
  moved,
  newBlock,
  problemsIn,
  removed,
  roomFor,
  siteFeeds,
  stepOf,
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

const off = (index: number) => ({ index, onPhotos: false });
const on = (index: number) => ({ index, onPhotos: true });

describe('the order of the blocks', () => {
  const draft = draftOf(HOME);

  it('moves a block, never before the page’s title, nor past the end', () => {
    expect(keysOf(moved(draft, 'bloque-3', off(1)))).toEqual([
      'bloque-0',
      'bloque-3',
      'bloque-1',
      'bloque-2',
    ]);
    expect(keysOf(moved(draft, 'bloque-3', off(0)))[0]).toBe('bloque-0');
    expect(keysOf(moved(draft, 'bloque-1', off(99))).at(-1)).toBe('bloque-1');
  });

  it('leaves the page’s title where it is, and in it', () => {
    expect(moved(draft, 'bloque-0', off(2))).toBe(draft);
    expect(keysOf(removed(draft, 'bloque-0'))).toEqual(keysOf(draft));
    expect(keysOf(removed(draft, 'bloque-1'))).not.toContain('bloque-1');
  });

  it('adds one after the title at the soonest', () => {
    const block = newBlock('text', 'nuevo-1', [], WORDS);
    expect(keysOf(added(draft, block, off(0))).indexOf('nuevo-1')).toBe(1);
    expect(keysOf(added(draft, block, off(4))).indexOf('nuevo-1')).toBe(4);
  });

  it('steps up and down as far as there is where to', () => {
    expect(stepOf(draft, 'bloque-1', -1)).toBeUndefined();
    expect(stepOf(draft, 'bloque-1', 1)).toEqual(off(2));
    expect(stepOf(draft, 'bloque-3', -1)).toEqual(off(2));
    expect(stepOf(draft, 'bloque-3', 1)).toBeUndefined();
    expect(stepOf(draft, 'bloque-0', 1)).toBeUndefined();
    expect(stepOf(draft, 'otro', 1)).toBeUndefined();
  });

  it('drops one before or after another by the half the pointer is on', () => {
    // Its place once it's out of where it was.
    expect(dropOn(draft, 'bloque-1', 'bloque-3', 0.2)).toEqual({ ...off(2), side: 'before' });
    expect(dropOn(draft, 'bloque-1', 'bloque-3', 0.8)).toEqual({ ...off(3), side: 'after' });
    expect(dropOn(draft, 'bloque-3', 'bloque-1', 0.2)).toEqual({ ...off(1), side: 'before' });
  });

  it('drops nothing before the title, on itself or on what isn’t there', () => {
    expect(dropOn(draft, 'bloque-3', 'bloque-0', 0.2)).toBeUndefined();
    expect(dropOn(draft, 'bloque-3', 'bloque-0', 0.8)).toEqual({ ...off(1), side: 'after' });
    expect(dropOn(draft, 'bloque-3', 'bloque-3', 0.8)).toBeUndefined();
    expect(dropOn(draft, 'bloque-3', 'otro', 0.8)).toBeUndefined();
    expect(dropOn(draft, 'bloque-0', 'bloque-3', 0.8)).toBeUndefined();
  });
});

/** A draft with a block for each letter: capitals are photos, `h` the title, and those in brackets are over them. */
const sketch = (letters: string): HomeDraft => {
  let isOver = false;
  const blocks: BlockDraft[] = [];
  for (const letter of letters.replaceAll(' ', '')) {
    if (letter === '(' || letter === ')') {
      isOver = letter === '(';
    } else if (letter === letter.toUpperCase()) {
      blocks.push(newBlock('photos', letter, [], WORDS));
    } else {
      blocks.push({
        ...(letter === 'h'
          ? { type: 'hero', kicker: '', title: 'Una portada', lead: '', buttons: [] }
          : { type: 'text', title: '', body: 'Texto.' }),
        key: letter,
        ...(isOver ? { onPhotos: true } : {}),
      });
    }
  }
  return { blocks };
};
/** The same, back in letters. */
const drawn = ({ blocks }: HomeDraft): string =>
  blocks
    .map(
      (block, index) =>
        (isOnPhotos(block) && !isOnPhotos(blocks[index - 1]) ? '(' : '') +
        block.key +
        (isOnPhotos(block) && !isOnPhotos(blocks[index + 1]) ? ')' : ''),
    )
    .join('');

describe('photos and the blocks over them', () => {
  const step = (letters: string, key: string, by: -1 | 1) => {
    const draft = sketch(letters);
    const spot = stepOf(draft, key, by);
    return spot === undefined ? undefined : drawn(moved(draft, key, spot));
  };

  it('are saved as they are, only what is over them saying so', () => {
    const draft = sketch('F(ha)b');
    expect(documentOf(draft).blocks.map((block) => 'onPhotos' in block)).toEqual([
      false,
      true,
      true,
      false,
    ]);
    expect(drawn(draftOf(documentOf(draft)))).toBe('bloque-0(bloque-1bloque-2)bloque-3');
  });

  it('take in a block that steps onto them, and leave it past their ends', () => {
    expect(step('ha F(bc) d', 'd', -1)).toBe('haF(bcd)');
    expect(step('ha F(bc) d', 'a', 1)).toBe('hF(abc)d');
    expect(step('ha F(bc) d', 'c', 1)).toBe('haF(b)cd');
    expect(step('ha F(bc) d', 'b', -1)).toBe('habF(c)d');
    expect(step('ha F(bc) d', 'c', -1)).toBe('haF(cb)d');
    expect(step('ha F(bc)', 'c', 1)).toBe('haF(b)c');
  });

  it('stay behind the page’s title when they are, with nothing before it', () => {
    expect(step('F(ha)b', 'F', 1)).toBeUndefined();
    expect(step('F(ha)b', 'h', 1)).toBeUndefined();
    expect(step('F(ha)b', 'a', -1)).toBeUndefined();
    expect(step('F(h)b', 'b', -1)).toBe('F(hb)');
    expect(isMovable(sketch('F(h)b'), 'F')).toBe(false);
    expect(isMovable(sketch('hF(b)'), 'F')).toBe(true);
  });

  it('move with all that is over them, never among what is over others', () => {
    expect(step('ha F(bc) d', 'F', 1)).toBe('hadF(bc)');
    expect(step('ha F(bc) d', 'F', -1)).toBe('hF(bc)ad');
    expect(step('h F(bc) d', 'F', -1)).toBeUndefined();
    expect(step('h F(a) G(bc)', 'G', -1)).toBe('hG(bc)F(a)');
    expect(step('h F(a) G(bc)', 'F', 1)).toBe('hG(bc)F(a)');
    expect(step('F(h) G(a)', 'G', -1)).toBeUndefined();
    expect(drawn(moved(sketch('h F(ab) G(c)'), 'G', off(3)))).toBe('hF(ab)G(c)');
  });

  it('take what is dropped among them, or right after themselves', () => {
    const draft = sketch('ha F(bc) d');
    const drop = (key: string, over: string, ratio: number) => {
      const spot = dropOn(draft, key, over, ratio);
      return spot === undefined ? undefined : drawn(moved(draft, key, spot));
    };
    expect(drop('d', 'F', 0.2)).toBe('hadF(bc)');
    expect(drop('d', 'F', 0.8)).toBe('haF(dbc)');
    expect(drop('d', 'b', 0.8)).toBe('haF(bdc)');
    expect(drop('d', 'c', 0.8)).toBe('haF(bcd)');
    expect(drop('b', 'd', 0.8)).toBe('haF(c)db');
    expect(drop('F', 'a', 0.2)).toBe('hF(bc)ad');
    expect(drop('F', 'd', 0.8)).toBe('hadF(bc)');
    expect(drop('F', 'b', 0.8)).toBeUndefined();
    expect(dropOn(sketch('h F(ab) G'), 'G', 'F', 0.8)).toBeUndefined();
    expect(dropOn(sketch('h F(ab) G'), 'G', 'b', 0.8)).toEqual({ ...off(4), side: 'after' });
  });

  it('go behind the blocks from one to another, whichever they were behind', () => {
    const cover = (letters: string, key: string, from?: string, to = from) =>
      drawn(
        covering(sketch(letters), key, from === undefined ? undefined : { from, to: to ?? from }),
      );
    expect(cover('h F(a) bc', 'F', 'h', 'b')).toBe('F(hab)c');
    expect(cover('F(hab)c', 'F', 'b', 'c')).toBe('haF(bc)');
    expect(cover('F(hab)c', 'F', 'a')).toBe('hF(a)bc');
    // Up to one above where they begin: that one alone.
    expect(cover('F(hab)c', 'F', 'c', 'a')).toBe('habF(c)');
    // Behind none, they go after the title they were behind.
    expect(cover('F(hab)c', 'F')).toBe('hFabc');
    expect(cover('h F(a) b', 'a', 'h')).toBe('hF(a)b');
  });

  it('may be behind what is around them, up to other photos', () => {
    const those = (letters: string, key: string) =>
      coverable(sketch(letters), key).map((block) => block.key);
    expect(those('ha F(b) c', 'F')).toEqual(['h', 'a', 'b', 'c']);
    expect(those('h F(a) b G(c) d', 'G')).toEqual(['b', 'c', 'd']);
    expect(those('h F(a) b G(c) d', 'F')).toEqual(['h', 'a', 'b']);
  });

  it('are added behind the block above, or the one below when that has some', () => {
    const put = (letters: string, index: number) =>
      drawn(added(sketch(letters), newBlock('photos', 'N', [], WORDS), off(index)));
    expect(put('ha', 1)).toBe('N(h)a');
    expect(put('ha', 2)).toBe('hN(a)');
    expect(put('F(h)ab', 2)).toBe('F(h)N(a)b');
    expect(put('h F(a)', 3)).toBe('hF(a)N');
    // Asked for among what is over others, they go after it.
    expect(put('h F(ab) c', 3)).toBe('hF(ab)N(c)');
  });

  it('take in a block added among them, and leave what is over them when they go', () => {
    const add = (letters: string, spot: ReturnType<typeof on>) =>
      drawn(added(sketch(letters), newBlock('text', 'n', [], WORDS), spot));
    expect(add('h F(a) b', on(3))).toBe('hF(an)b');
    expect(add('h F(a) b', off(3))).toBe('hF(a)nb');
    expect(add('h F(a) b', on(2))).toBe('hF(na)b');
    expect(add('h F b', on(2))).toBe('hF(n)b');
    expect(add('ha', on(2))).toBe('han');
    expect(drawn(removed(sketch('F(ha)b'), 'F'))).toBe('hab');
    expect(drawn(removed(sketch('h F(a) G(b)'), 'G'))).toBe('hF(a)b');
    expect(drawn(removed(sketch('F(ha)b'), 'a'))).toBe('F(h)b');
  });

  it('that can’t be saved yet leave what is over them in sight, without them', () => {
    const draft = sketch('F(ha)');
    expect(asVisited(draft, PAGES).map(({ type }) => type)).toEqual(['hero', 'text']);
    const chosen = changed(draft, 'F', 'photos.0.image', `imagen:${id(8)}`);
    expect(problemsIn(chosen).size).toBe(0);
    expect(asVisited(chosen, PAGES).map(({ type }) => type)).toEqual(['photos', 'hero', 'text']);
    // Nor over the photos before those.
    const two = changed(sketch('h F(a) G(b)'), 'F', 'photos.0.image', `imagen:${id(8)}`);
    expect(asVisited(two, PAGES).map((block) => [block.type, 'onPhotos' in block])).toEqual([
      ['hero', false],
      ['photos', false],
      ['text', true],
      ['text', false],
    ]);
  });
});

describe('a new block', () => {
  const kinds = HOME_BLOCK_TYPES.filter(
    (type): type is Exclude<HomeBlockType, 'hero'> => type !== 'hero',
  );

  it.each(kinds)('is one the document takes, but for what is to be written: %s', (type) => {
    const draft = added(draftOf(HOME), newBlock(type, 'nuevo-1', FEEDS, WORDS), off(1));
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
    expect(roomFor('photos')).toBe(HOME_LIMITS.photos);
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
