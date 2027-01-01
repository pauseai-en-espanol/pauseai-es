import type { Authorship, TranslatedBy, WrittenBy } from '@backoffice/domain/authorship';
import type { PageCover } from '@backoffice/domain/images';
import type { PageTexts, UnderTheme } from '@backoffice/domain/section-pages';
import type { BodyNode } from '@pauseai-es/site-ui/Body';

import { NOT_SAID } from '@backoffice/domain/authorship';
import { parseContent } from '@backoffice/domain/content';

/**
 * What changes from one version of a page to another (content spec §4), as the editor lists it: its title, its
 * description, what it answers, and each paragraph or block of its body that isn't the same, word by word. What is compared is the text
 * as it's written, so a link that leads elsewhere is a change too.
 */

/** The theme, by its name, and the other texts of a page's. */
type SaidField = 'theme' | keyof PageTexts;

export interface Change {
  /** What changes: a field, one of the body's headings, or a paragraph or block of it. */
  what:
    | 'title'
    | 'description'
    | 'descriptionShown'
    | 'findable'
    | 'cover'
    | 'written'
    | 'translated'
    | 'heading'
    | 'text'
    | SaidField;
  /** The heading a paragraph or block is under; null before the first. */
  under: string | null;
  parts: Part[];
  /** What happens to it, for what isn't words: it's said where it's listed (Changes.tsx). */
  said?: Said;
  /** What it was and what it is, for how the text was made: each way has its words (Changes.tsx). */
  made?: { before: TranslatedBy | WrittenBy | null; after: TranslatedBy | WrittenBy | null };
}
export interface Part {
  kind: 'same' | 'added' | 'removed';
  text: string;
}
/** A page as a version has it; what it says nothing of (content spec §3d), it hasn't. */
export interface Written extends Partial<PageTexts & UnderTheme> {
  title: string;
  description: string | null;
  /** Under its title, unless it says not. */
  descriptionShown?: boolean;
  /** To be found, unless it says not. */
  findable?: boolean;
  cover?: PageCover | null;
  /** How it was made; not said, unless it says it. */
  authorship?: Authorship;
  body: string;
}
type Said =
  | 'foundYes'
  | 'foundNo'
  | 'underTitleYes'
  | 'underTitleNo'
  | 'coverNew'
  | 'coverGone'
  | 'coverOther'
  | 'coverMoved';

interface Step<T> {
  kind: Part['kind'];
  item: T;
}

/** Past this many comparisons, a text is taken as written anew: nobody could follow it word by word. */
const MOST = 4_000_000;

/** From `before` to `after` with as much of it kept as can be (the longest common subsequence), in their order. */
const steps = <T>(before: readonly T[], after: readonly T[]): Step<T>[] => {
  let start = 0;
  while (start < before.length && start < after.length && before[start] === after[start]) {
    start += 1;
  }
  let end = 0;
  while (
    end < before.length - start &&
    end < after.length - start &&
    before[before.length - 1 - end] === after[after.length - 1 - end]
  ) {
    end += 1;
  }
  const old = before.slice(start, before.length - end);
  const now = after.slice(start, after.length - end);
  const same = (item: T): Step<T> => ({ kind: 'same', item });
  const middle: Step<T>[] = [];
  let [i, j] = [0, 0];
  if (old.length * now.length <= MOST) {
    // How much is kept from each place on, in rows of one array.
    const width = now.length + 1;
    const kept = new Uint32Array((old.length + 1) * width);
    const at = (row: number, column: number) => kept[row * width + column] ?? 0;
    for (let row = old.length - 1; row >= 0; row -= 1) {
      for (let column = now.length - 1; column >= 0; column -= 1) {
        kept[row * width + column] =
          old[row] === now[column]
            ? at(row + 1, column + 1) + 1
            : Math.max(at(row + 1, column), at(row, column + 1));
      }
    }
    while (i < old.length && j < now.length) {
      if (old[i] === now[j]) {
        middle.push(same(old[i] as T));
        i += 1;
        j += 1;
      } else if (at(i + 1, j) >= at(i, j + 1)) {
        middle.push({ kind: 'removed', item: old[i] as T });
        i += 1;
      } else {
        middle.push({ kind: 'added', item: now[j] as T });
        j += 1;
      }
    }
  }
  return [
    ...before.slice(0, start).map(same),
    ...middle,
    ...old.slice(i).map((item) => ({ kind: 'removed' as const, item })),
    ...now.slice(j).map((item) => ({ kind: 'added' as const, item })),
    ...before.slice(before.length - end).map(same),
  ];
};

/** The same, of things told apart by their `key`; what is kept is as it is in `after`. */
export const align = <T>(
  before: readonly T[],
  after: readonly T[],
  key: (item: T) => string,
): Step<T>[] => {
  let [i, j] = [0, 0];
  return steps(before.map(key), after.map(key)).map(({ kind }) => {
    const item = (kind === 'removed' ? before[i] : after[j]) as T;
    i += kind === 'added' ? 0 : 1;
    j += kind === 'removed' ? 0 : 1;
    return { kind, item };
  });
};

const WORDS = /\s+|[\p{L}\p{N}]+|[^\s\p{L}\p{N}]/gu;
export const wordsOf = (text: string): string[] => text.match(WORDS) ?? [];
export const isSpace = (word: string): boolean => /^\s+$/u.test(word);

export interface Phrase<T> {
  kind: Part['kind'];
  words: T[];
}

/** Two texts word by word: what was removed before what was added in its place, a phrase whole and not word by word. */
export const comparePhrases = <T>(
  before: readonly T[],
  after: readonly T[],
  key: (word: T) => string,
  isBlank: (word: T) => boolean,
): Phrase<T>[] => {
  const phrases: Phrase<T>[] = [];
  let [removed, added, space]: [T[], T[], T[]] = [[], [], []];
  const flush = () => {
    for (const phrase of [
      { kind: 'removed' as const, words: removed },
      { kind: 'added' as const, words: added },
      { kind: 'same' as const, words: space },
    ]) {
      if (phrase.words.length > 0) {
        phrases.push(phrase);
      }
    }
    [removed, added, space] = [[], [], []];
  };
  for (const { kind, item } of align(before, after, key)) {
    if (kind === 'same') {
      if (isBlank(item) && (removed.length > 0 || added.length > 0)) {
        // Between two words that change, the space is part of the phrase; before one that doesn't, it isn't.
        space.push(item);
        continue;
      }
      flush();
      const last = phrases.at(-1);
      if (last?.kind === 'same') {
        last.words.push(item);
      } else {
        phrases.push({ kind: 'same', words: [item] });
      }
      continue;
    }
    if (space.length > 0) {
      removed.push(...space);
      added.push(...space);
      space = [];
    }
    (kind === 'removed' ? removed : added).push(item);
  }
  flush();
  return phrases;
};

export const compareWords = (before: string, after: string, words = wordsOf): Part[] =>
  comparePhrases(words(before), words(after), (word) => word, isSpace).map(({ kind, words }) => ({
    kind,
    text: words.join(''),
  }));

/** How many words of what stays the same are kept beside what changes. */
const BESIDE = 12;
const GAP = '…';

/** The parts with only the words beside each change, for one word in a long paragraph to be found at once. */
export const aroundChanges = (parts: readonly Part[]): Part[] =>
  parts.map((part, index) => {
    if (part.kind !== 'same') {
      return part;
    }
    const pieces = part.text.match(/\s*\S+(?:\s+$)?/gu) ?? [part.text];
    const first = index === 0;
    const last = index === parts.length - 1;
    if (pieces.length <= (first || last ? BESIDE : 2 * BESIDE)) {
      return part;
    }
    return {
      kind: 'same',
      text: [
        first ? '' : pieces.slice(0, BESIDE).join(''),
        last ? ` ${GAP}` : `${first ? '' : ' '}${GAP}${pieces.slice(-BESIDE).join('')}`,
      ].join(''),
    };
  });

/** A block of a body, or of one of its blocks. */
export interface Block {
  node: BodyNode;
  source: string;
  /** A heading's own words. */
  heading: string | null;
  under: string | null;
}

const wordsIn = (node: BodyNode): string =>
  node.value ?? (node.children ?? []).map((child) => wordsIn(child)).join('');

/** A block as it's written; an item without its number, which changes with those before it. */
const sourceOf = (node: BodyNode, body: string): string => {
  const [first, last] =
    node.type === 'listItem' ? [node.children?.[0], node.children?.at(-1)] : [node, node];
  return body.slice(first?.position?.start.offset ?? 0, last?.position?.end.offset ?? 0);
};

/** `nodes`, blocks of `body`, each as it's written there. */
export const blocksIn = (nodes: readonly BodyNode[], body: string): Block[] => {
  let under: string | null = null;
  return nodes.map((node) => {
    const heading = node.type === 'heading' ? wordsIn(node) : null;
    const block = {
      node,
      source: sourceOf(node, body),
      heading,
      under,
    };
    under = heading ?? under;
    return block;
  });
};
export const blocksOf = (body: string): Block[] =>
  blocksIn((parseContent(body) as BodyNode).children ?? [], body);

/** From here on, a block is another one rewritten: how many of their words they share, 1 with all of them. */
const ALIKE = 0.4;
/** A heading may be a word or two, all of them others now: still the one it replaces, if there's none more alike. */
const HEADINGS = 0.01;

const wordsKept = (text: string): string[] => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
const likeness = (ours: readonly string[], theirs: readonly string[]): number => {
  const left = new Map<string, number>();
  for (const word of ours) {
    left.set(word, (left.get(word) ?? 0) + 1);
  }
  let shared = 0;
  for (const word of theirs) {
    const count = left.get(word) ?? 0;
    if (count > 0) {
      shared += 1;
      left.set(word, count - 1);
    }
  }
  return shared === 0 ? 0 : (2 * shared) / (ours.length + theirs.length);
};

/** Past this many, blocks one after another are all taken as others: it would take too long to pair them. */
const MOST_PAIRS = 40_000;

/** Which of the blocks removed each one added rewrites, by its place: the most alike they can be, in their order. */
const rewrites = (removed: readonly Block[], added: readonly Block[]): Map<number, number> => {
  const pairs = new Map<number, number>();
  if (removed.length * added.length > MOST_PAIRS) {
    return pairs;
  }
  const [ours, theirs] = [removed, added].map((blocks) =>
    blocks.map(({ source }) => wordsKept(source)),
  ) as [string[][], string[][]];
  const width = added.length + 1;
  const alike = new Float64Array(removed.length * width);
  const best = new Float64Array((removed.length + 1) * width);
  const at = (values: Float64Array, row: number, column: number) =>
    values[row * width + column] ?? 0;
  for (let row = removed.length - 1; row >= 0; row -= 1) {
    for (let column = added.length - 1; column >= 0; column -= 1) {
      const much = likeness(ours[row] ?? [], theirs[column] ?? []);
      const areHeadings = removed[row]?.heading !== null && added[column]?.heading !== null;
      const worth = much >= ALIKE ? much : areHeadings ? HEADINGS : 0;
      alike[row * width + column] = worth;
      best[row * width + column] = Math.max(
        at(best, row + 1, column),
        at(best, row, column + 1),
        worth === 0 ? 0 : worth + at(best, row + 1, column + 1),
      );
    }
  }
  let [row, column] = [0, 0];
  while (row < removed.length && column < added.length) {
    const worth = at(alike, row, column);
    if (worth > 0 && at(best, row, column) === worth + at(best, row + 1, column + 1)) {
      pairs.set(column, row);
      row += 1;
      column += 1;
    } else if (at(best, row, column) === at(best, row + 1, column)) {
      row += 1;
    } else {
      column += 1;
    }
  }
  return pairs;
};

/** A block in both versions, or in one of them alone. */
export type Pair =
  | { kind: 'same'; block: Block }
  | { kind: 'added'; block: Block }
  | { kind: 'removed'; block: Block }
  | { kind: 'rewritten'; old: Block; block: Block };

/**
 * Blocks removed and added in the same place: each one added is another rewritten, or a new one. What goes comes before
 * what is new in its place.
 */
const rewritten = (removed: readonly Block[], added: readonly Block[]): Pair[] => {
  const pairsOf = rewrites(removed, added);
  const pairs: Pair[] = [];
  let next = 0;
  let isNew: Block[] = [];
  const gone = (until: number) => {
    pairs.push(
      ...removed.slice(next, until).map((block) => ({ kind: 'removed' as const, block })),
      ...isNew.map((block) => ({ kind: 'added' as const, block })),
    );
    next = until;
    isNew = [];
  };
  for (const [index, block] of added.entries()) {
    const found = pairsOf.get(index);
    const old = found === undefined ? undefined : removed[found];
    if (found === undefined || old === undefined) {
      isNew.push(block);
      continue;
    }
    gone(found);
    next = found + 1;
    pairs.push({ kind: 'rewritten', old, block });
  }
  gone(removed.length);
  return pairs;
};

/** The blocks of both versions in the order of the page, each with the one it rewrites. */
export const compareBlocks = (before: readonly Block[], after: readonly Block[]): Pair[] => {
  const pairs: Pair[] = [];
  let [removed, added]: [Block[], Block[]] = [[], []];
  const flush = () => {
    pairs.push(...rewritten(removed, added));
    [removed, added] = [[], []];
  };
  for (const { kind, item } of align(before, after, ({ source }) => source)) {
    if (kind === 'same') {
      flush();
      pairs.push({ kind, block: item });
    } else {
      (kind === 'removed' ? removed : added).push(item);
    }
  }
  flush();
  return pairs;
};

const partsOf = (pair: Exclude<Pair, { kind: 'same' }>): Part[] =>
  pair.kind === 'rewritten'
    ? aroundChanges(compareWords(pair.old.source, pair.block.source))
    : [{ kind: pair.kind, text: pair.block.source }];

const bodyChanges = (before: string, after: string): Change[] =>
  compareBlocks(blocksOf(before), blocksOf(after)).flatMap((pair) =>
    pair.kind === 'same'
      ? []
      : [
          {
            what: pair.block.heading === null ? ('text' as const) : ('heading' as const),
            under: pair.block.heading === null ? pair.block.under : null,
            parts: partsOf(pair),
          },
        ],
  );

/** What happens to a page's cover, if anything. */
export const coverChange = (before: PageCover | null, after: PageCover | null): Said | undefined =>
  before === null || after === null
    ? before === after
      ? undefined
      : before === null
        ? 'coverNew'
        : 'coverGone'
    : before.id !== after.id
      ? 'coverOther'
      : before.x !== after.x || before.y !== after.y
        ? 'coverMoved'
        : undefined;

/** What changes in how a text was made, if anything. */
export const madeChanges = (
  before: Authorship = NOT_SAID,
  after: Authorship = NOT_SAID,
): Change[] =>
  (['written', 'translated'] as const).flatMap((what) =>
    before[what] === after[what]
      ? []
      : [{ what, under: null, parts: [], made: { before: before[what], after: after[what] } }],
  );

/** Every change from one version to another, in the order of the page. */
export const contentChanges = (before: Written, after: Written): Change[] => {
  const field = (what: Change['what'], old: string, now: string): Change[] =>
    old === now ? [] : [{ what, under: null, parts: compareWords(old, now) }];
  const ofSaid = (what: SaidField): Change[] =>
    field(what, before[what] ?? '', after[what] ?? '').map(({ parts, ...change }) => ({
      ...change,
      parts: aroundChanges(parts),
    }));
  const inWords = (what: Change['what'], said: Said | undefined): Change[] =>
    said === undefined ? [] : [{ what, under: null, parts: [], said }];
  /** What a box says once it's ticked, or no longer is: it was, unless its version says not. */
  const ticked = (what: 'descriptionShown' | 'findable', yes: Said, no: Said): Change[] => {
    const is = after[what] ?? true;
    return inWords(what, (before[what] ?? true) === is ? undefined : is ? yes : no);
  };
  return [
    ...field('title', before.title, after.title),
    ...field('description', before.description ?? '', after.description ?? ''),
    ...ticked('descriptionShown', 'underTitleYes', 'underTitleNo'),
    ...ticked('findable', 'foundYes', 'foundNo'),
    ...inWords('cover', coverChange(before.cover ?? null, after.cover ?? null)),
    ...madeChanges(before.authorship, after.authorship),
    ...ofSaid('claim'),
    ...ofSaid('theme'),
    ...ofSaid('answer'),
    ...bodyChanges(before.body, after.body),
    ...ofSaid('sources'),
    ...ofSaid('keywords'),
  ];
};
