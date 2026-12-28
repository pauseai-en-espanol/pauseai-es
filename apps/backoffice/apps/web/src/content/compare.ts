import type { Doubt } from '@backoffice/domain/doubts';

import { parseContent } from '@backoffice/domain/content';

/**
 * What changes from one version of a page to another (content spec §4), as the editor lists it: its title, its
 * description, a doubt's own fields, and each paragraph or block of its body that isn't the same, word by word. What is compared is the text
 * as it's written, so a link that leads elsewhere is a change too.
 */

export interface Change {
  /** What changes: a field, one of the body's headings, or a paragraph or block of it. */
  what: 'title' | 'description' | 'heading' | 'text' | keyof Doubt;
  /** The heading a paragraph or block is under; null before the first. */
  under: string | null;
  parts: Part[];
}
export interface Part {
  kind: 'same' | 'added' | 'removed';
  text: string;
}
export interface Written {
  title: string;
  description: string | null;
  body: string;
  /** A doubt's own fields (content spec §3d); none for what isn't one. */
  doubt?: Doubt | null;
}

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

const WORDS = /\s+|[\p{L}\p{N}]+|[^\s\p{L}\p{N}]/gu;
const wordsOf = (text: string): string[] => text.match(WORDS) ?? [];

/** Two texts word by word: what was removed before what was added in its place, a phrase whole and not word by word. */
export const compareWords = (before: string, after: string): Part[] => {
  const parts: Part[] = [];
  let [removed, added, space] = ['', '', ''];
  const flush = () => {
    if (removed !== '') {
      parts.push({ kind: 'removed', text: removed });
    }
    if (added !== '') {
      parts.push({ kind: 'added', text: added });
    }
    if (space !== '') {
      parts.push({ kind: 'same', text: space });
    }
    [removed, added, space] = ['', '', ''];
  };
  for (const { kind, item } of steps(wordsOf(before), wordsOf(after))) {
    if (kind === 'same') {
      if (/^\s+$/u.test(item) && (removed !== '' || added !== '')) {
        // Between two words that change, the space is part of the phrase; before one that doesn't, it isn't.
        space += item;
        continue;
      }
      flush();
      const last = parts.at(-1);
      if (last?.kind === 'same') {
        last.text += item;
      } else {
        parts.push({ kind: 'same', text: item });
      }
      continue;
    }
    if (space !== '') {
      removed += space;
      added += space;
      space = '';
    }
    if (kind === 'removed') {
      removed += item;
    } else {
      added += item;
    }
  }
  flush();
  return parts;
};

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

interface Block {
  source: string;
  /** A heading's own words. */
  heading: string | null;
  under: string | null;
}

interface Node {
  type: string;
  value?: string;
  children?: Node[];
  position?: { start: { offset?: number }; end: { offset?: number } };
}
const wordsIn = (node: Node): string =>
  node.value ?? (node.children ?? []).map((child) => wordsIn(child)).join('');

const blocksOf = (body: string): Block[] => {
  let under: string | null = null;
  return (parseContent(body).children as Node[]).map((node) => {
    const heading = node.type === 'heading' ? wordsIn(node) : null;
    const block = {
      source: body.slice(node.position?.start.offset, node.position?.end.offset),
      heading,
      under,
    };
    under = heading ?? under;
    return block;
  });
};

/** How alike two blocks are, by the words they share: 1 with the same ones, 0 with none. */
const likeness = (a: string, b: string): number => {
  const words = (text: string) => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  const [ours, theirs] = [words(a), words(b)];
  if (ours.length + theirs.length === 0) {
    return 0;
  }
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
  return (2 * shared) / (ours.length + theirs.length);
};
/** From here on, a block is another one rewritten. */
const ALIKE = 0.4;

const change = (block: Block, parts: Part[]): Change => ({
  what: block.heading === null ? 'text' : 'heading',
  under: block.heading === null ? block.under : null,
  parts,
});

/** Blocks removed and added in the same place: each one added is the first alike of those removed, or a new one. */
const rewritten = (removed: readonly Block[], added: readonly Block[]): Change[] => {
  const changes: Change[] = [];
  let next = 0;
  const gone = (until: number) => {
    for (const block of removed.slice(next, until)) {
      changes.push(change(block, [{ kind: 'removed', text: block.source }]));
    }
    next = until;
  };
  for (const block of added) {
    const alike = removed.findIndex(
      (old, index) => index >= next && likeness(old.source, block.source) >= ALIKE,
    );
    // A heading may be a word or two, all of them others now.
    const found =
      alike === -1 && block.heading !== null
        ? removed.findIndex((old, index) => index >= next && old.heading !== null)
        : alike;
    if (found === -1) {
      changes.push(change(block, [{ kind: 'added', text: block.source }]));
      continue;
    }
    gone(found);
    next = found + 1;
    changes.push(
      change(block, aroundChanges(compareWords(removed[found]?.source ?? '', block.source))),
    );
  }
  gone(removed.length);
  return changes;
};

const bodyChanges = (before: string, after: string): Change[] => {
  const [old, now] = [blocksOf(before), blocksOf(after)];
  const changes: Change[] = [];
  let [removed, added]: [Block[], Block[]] = [[], []];
  let [i, j] = [0, 0];
  const flush = () => {
    changes.push(...rewritten(removed, added));
    [removed, added] = [[], []];
  };
  for (const { kind } of steps(
    old.map(({ source }) => source),
    now.map(({ source }) => source),
  )) {
    if (kind === 'same') {
      flush();
    }
    if (kind !== 'added') {
      const block = old[i];
      i += 1;
      if (kind === 'removed' && block) {
        removed.push(block);
      }
    }
    if (kind !== 'removed') {
      const block = now[j];
      j += 1;
      if (kind === 'added' && block) {
        added.push(block);
      }
    }
  }
  flush();
  return changes;
};

/** Every change from one version to another, in the order of the page. */
export const contentChanges = (before: Written, after: Written): Change[] => {
  const field = (what: Change['what'], old: string, now: string): Change[] =>
    old === now ? [] : [{ what, under: null, parts: compareWords(old, now) }];
  const ofDoubt = (what: keyof Doubt): Change[] =>
    field(what, before.doubt?.[what] ?? '', after.doubt?.[what] ?? '').map(
      ({ parts, ...change }) => ({ ...change, parts: aroundChanges(parts) }),
    );
  return [
    ...field('title', before.title, after.title),
    ...field('description', before.description ?? '', after.description ?? ''),
    ...ofDoubt('claim'),
    ...ofDoubt('theme'),
    ...ofDoubt('answer'),
    ...bodyChanges(before.body, after.body),
    ...ofDoubt('sources'),
    ...ofDoubt('keywords'),
  ];
};
