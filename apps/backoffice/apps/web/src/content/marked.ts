import type { BodyMark, BodyNode } from '@pauseai-es/site-ui/Body';

import { parseContent } from '@backoffice/domain/content';
import { picturesOf } from '@pauseai-es/site-ui/images';

import {
  type Block,
  blocksIn,
  compareBlocks,
  comparePhrases,
  coverChange,
  isSpace,
  madeChanges,
  type Phrase,
  wordsOf,
  type Written,
} from './compare';

/**
 * A body with what changes from another marked in its place (content spec §4), for the site's own drawing to show it
 * (@pauseai-es/site-ui, `BodyDraw.mark`): what is new and what goes, words or whole blocks, and what is now of another
 * kind, with how it was written.
 */

const mark = (
  kind: BodyMark['kind'],
  isBlock: boolean,
  children: BodyNode[],
  was: string | null = null,
): BodyNode => ({ type: 'mark', mark: { kind, isBlock, was }, children });

/** Printed as they were written (Body.tsx), which only the body they are in can say. */
const AS_WRITTEN = new Set(['imageReference', 'linkReference', 'textDirective']);
const settled = (node: BodyNode, body: string): BodyNode => {
  if (AS_WRITTEN.has(node.type)) {
    const value = body.slice(node.position?.start.offset, node.position?.end.offset);
    return { type: 'text', value };
  }
  return node.children
    ? { ...node, children: node.children.map((child) => settled(child, body)) }
    : node;
};

/** A word, a space, or what is drawn whole within a line, with what it is in: a link, bold. */
interface Word {
  leaf: BodyNode;
  within: BodyNode[];
}
const formOf = (node: BodyNode | undefined): string =>
  node ? `${node.type} ${node.url ?? ''}` : '';
const isBlank = ({ leaf }: Word): boolean => leaf.type === 'text' && isSpace(leaf.value ?? '');
const keyOf = (word: Word): string => {
  const { type, value, url, alt, title, identifier } = word.leaf;
  // A line that breaks elsewhere reads the same.
  const said = isBlank(word) ? [' '] : [type, value, url, alt, title, identifier];
  return JSON.stringify([word.within.map(formOf), said]);
};

const wordsIn = (nodes: readonly BodyNode[], within: BodyNode[] = []): Word[] =>
  nodes.flatMap((node) => {
    if (node.children) {
      return wordsIn(node.children, [...within, node]);
    }
    return node.type === 'text'
      ? wordsOf(node.value ?? '').map((value) => ({ leaf: { type: 'text', value }, within }))
      : [{ leaf: node, within }];
  });

const linkOf = (word: Word | undefined): string | undefined =>
  word?.within.find(({ type }) => type === 'link')?.url;
const saidBy = (words: readonly Word[]): string =>
  words.map(({ leaf }) => leaf.value ?? '').join('');

/** The words with each link's address after it. */
const withAddresses = (words: readonly Word[]): Word[] =>
  words.flatMap((word, index) => {
    const address = linkOf(word);
    return address === undefined || address === linkOf(words[index + 1])
      ? [word]
      : [word, { ...word, leaf: { type: 'text', value: ` (${address})` } }];
  });

/** Where a phrase takes another's place and the difference is where it leads, it's said: the words don't. */
const saidWhere = (phrases: readonly Phrase<Word>[]): Phrase<Word>[] => {
  const said = [...phrases];
  for (const [index, now] of phrases.entries()) {
    const old = phrases[index - 1];
    if (now.kind !== 'added' || old?.kind !== 'removed') {
      continue;
    }
    const addresses = [old, now].map(({ words }) => [...new Set(words.map(linkOf))].join(' '));
    const areLinks = [old, now].every(({ words }) => words.some(linkOf));
    if (addresses[0] !== addresses[1] && (areLinks || saidBy(old.words) === saidBy(now.words))) {
      said[index - 1] = { ...old, words: withAddresses(old.words) };
      said[index] = { ...now, words: withAddresses(now.words) };
    }
  }
  return said;
};

/** Things one after another that are the same by their `key`, together. */
const runs = <T>(items: readonly T[], key: (item: T) => string): T[][] => {
  const together: T[][] = [];
  let last: string | undefined;
  for (const item of items) {
    const now = key(item);
    if (now === last) {
      together.at(-1)?.push(item);
    } else {
      together.push([item]);
    }
    last = now;
  }
  return together;
};

interface Told {
  kind: Phrase<Word>['kind'];
  word: Word;
}
const textOf = (told: readonly Told[]): BodyNode[] =>
  runs(told, ({ word }) => String(word.leaf.type === 'text')).flatMap((run) =>
    run[0]?.word.leaf.type === 'text'
      ? [{ type: 'text', value: saidBy(run.map(({ word }) => word)) }]
      : run.map(({ word }) => word.leaf),
  );

/** The spaces around what is marked are left out of the mark. */
const markedWords = (kind: 'added' | 'removed', told: readonly Told[]): BodyNode[] => {
  const first = told.findIndex(({ word }) => !isBlank(word));
  const last = told.findLastIndex(({ word }) => !isBlank(word));
  return first === -1
    ? textOf(told)
    : [
        ...textOf(told.slice(0, first)),
        mark(kind, false, textOf(told.slice(first, last + 1))),
        ...textOf(told.slice(last + 1)),
      ];
};

/** The words back in what they were in, the marks innermost, so a link is one though some of its words change. */
const nested = (told: readonly Told[], depth = 0): BodyNode[] =>
  runs(told, ({ word }) => formOf(word.within[depth])).flatMap((run) => {
    const around = run[0]?.word.within[depth];
    if (around) {
      return [{ ...around, children: nested(run, depth + 1) }];
    }
    return runs(run, ({ kind }) => kind).flatMap((same) => {
      const kind = same[0]?.kind ?? 'same';
      return kind === 'same' ? textOf(same) : markedWords(kind, same);
    });
  });

const mergedWords = (old: BodyNode, now: BodyNode): BodyNode[] =>
  nested(
    saidWhere(
      comparePhrases(wordsIn(old.children ?? []), wordsIn(now.children ?? []), keyOf, isBlank),
    ).flatMap(({ kind, words }) => words.map((word) => ({ kind, word }))),
  );

/** All of a line's words, come or gone. */
const allWords = (kind: 'added' | 'removed', { children = [] }: BodyNode): BodyNode[] =>
  nested(wordsIn(children).map((word) => ({ kind, word })));

const hasMark = (node: BodyNode): boolean =>
  node.type === 'mark' || (node.children ?? []).some((child) => hasMark(child));

/** What makes a block another without changing its words: a heading's level, a list's numbers, a block's options. */
const kindOf = ({ type, name, depth, ordered, start, attributes, align }: BodyNode): string =>
  JSON.stringify([
    type,
    name,
    depth,
    ordered,
    start,
    Object.entries(attributes ?? {}).toSorted(([a], [b]) => (a < b ? -1 : 1)),
    align,
  ]);

/** Whether two paragraphs are the same picture, alone in each. */
const areOnePicture = ([old, ...olds]: BodyNode[], [now, ...others]: BodyNode[]): boolean =>
  old !== undefined && old.url === now?.url && olds.length + others.length === 0;

/** What is said of a picture that changes, before and after: what is seen in it, which nobody sees, or its caption. */
const pictureChange = ([old]: BodyNode[], [now]: BodyNode[]): string =>
  [
    [old?.alt, now?.alt],
    [old?.title, now?.title],
  ]
    .filter(([was, is]) => (was ?? '') !== (is ?? ''))
    .map((pair) => pair.map((said) => (said ? `«${said}»` : '—')).join(' → '))
    .join(' · ');

const LINES = new Set(['heading', 'paragraph']);
const HOLDERS = new Set(['blockquote', 'containerDirective', 'footnoteDefinition', 'list']);

export interface Marked {
  body: BodyNode;
  /** Whether something written another way looks the same, so it isn't marked. */
  hasUnseen: boolean;
}

export const markedBody = (before: string, after: string): Marked => {
  let hasUnseen = false;
  const blocks = (node: BodyNode, body: string): Block[] => blocksIn(node.children ?? [], body);

  const mergedRows = (old: BodyNode, now: BodyNode): BodyNode[] => {
    const cells = (row: BodyNode, change: (cell: BodyNode, column: number) => BodyNode[]) => ({
      ...row,
      children: (row.children ?? []).map((cell, column) => ({
        ...cell,
        children: change(cell, column),
      })),
    });
    const rewritten = (was: BodyNode | undefined, row: BodyNode) =>
      cells(row, (cell, column) => mergedWords(was?.children?.[column] ?? { type: '' }, cell));
    const [oldHead, ...oldRows] = blocks(old, before);
    const [head, ...rows] = blocks(now, after);
    return [
      ...(head ? [rewritten(oldHead?.node, head.node)] : []),
      ...compareBlocks(oldRows, rows).map((pair) => {
        if (pair.kind === 'rewritten') {
          return rewritten(pair.old.node, pair.block.node);
        }
        const { kind } = pair;
        return kind === 'same'
          ? pair.block.node
          : cells(pair.block.node, (cell) => allWords(kind, cell));
      }),
    ];
  };

  /** Two blocks in one, or none where one can't be told within the other. */
  const merged = (old: BodyNode, now: BodyNode): BodyNode | undefined => {
    if (old.type !== now.type || old.name !== now.name) {
      return undefined;
    }
    if (LINES.has(now.type)) {
      return { ...now, children: mergedWords(old, now) };
    }
    if (HOLDERS.has(now.type)) {
      return { ...now, children: mergedBlocks(old, now, now.type === 'list') };
    }
    const columns = (table: BodyNode) => table.children?.[0]?.children?.length;
    if (now.type === 'table' && columns(old) === columns(now)) {
      return { ...now, children: mergedRows(old, now) };
    }
    return now.type === 'leafDirective' ? now : undefined;
  };

  const mergedBlocks = (
    old: BodyNode,
    now: BodyNode,
    isList = false,
    isTop = false,
  ): BodyNode[] => {
    /** A list has only its items: what is marked is what is in them. */
    const marked = (kind: 'added' | 'removed', node: BodyNode): BodyNode => {
      if (!isList) {
        return mark(kind, true, [node]);
      }
      const [line, ...others] = node.children ?? [];
      return line?.type === 'paragraph' && others.length === 0
        ? { ...node, children: [{ ...line, children: allWords(kind, line) }] }
        : { ...node, children: [mark(kind, true, node.children ?? [])] };
    };
    const nodes: BodyNode[] = [];
    for (const pair of compareBlocks(blocks(old, before), blocks(now, after))) {
      const { node } = pair.block;
      if (pair.kind === 'same') {
        nodes.push(node);
        continue;
      }
      if (pair.kind !== 'rewritten') {
        const last = nodes.at(-1);
        if (!isList && last?.mark?.kind === pair.kind) {
          last.children?.push(node);
        } else {
          nodes.push(marked(pair.kind, node));
        }
        continue;
      }
      if (isList) {
        nodes.push({ ...node, children: mergedBlocks(pair.old.node, node) });
        continue;
      }
      const [oldPictures, pictures] = [picturesOf(pair.old.node), picturesOf(node)];
      if (areOnePicture(oldPictures, pictures)) {
        nodes.push(mark('changed', true, [node], pictureChange(oldPictures, pictures)));
        continue;
      }
      // Another picture is drawn whole in its place, never within a line of the one there was.
      const both =
        oldPictures.length + pictures.length > 0 ? undefined : merged(pair.old.node, node);
      if (both === undefined) {
        nodes.push(marked('removed', pair.old.node), marked('added', node));
        continue;
      }
      const isOther = kindOf(pair.old.node) !== kindOf(node);
      if (isOther || (isTop && hasMark(both))) {
        const was = isOther ? (pair.old.source.split('\n')[0] ?? '') : null;
        nodes.push(mark('changed', true, [both], was));
        continue;
      }
      hasUnseen ||= !hasMark(both);
      nodes.push(both);
    }
    return nodes;
  };

  const parsed = (body: string) => settled(parseContent(body) as BodyNode, body);
  const children = mergedBlocks(parsed(before), parsed(after), false, true);
  return { body: { type: 'root', children }, hasUnseen };
};

/**
 * Whether something changes that the page doesn't mark: its cover, how it was made, what a doubt is found by, or words written another
 * way.
 */
export const hasUnseenChanges = (before: Written, after: Written): boolean =>
  coverChange(before.cover ?? null, after.cover ?? null) !== undefined ||
  madeChanges(before.authorship, after.authorship).length > 0 ||
  (before.doubt?.keywords ?? null) !== (after.doubt?.keywords ?? null) ||
  [
    [before.body, after.body],
    [before.doubt?.answer, after.doubt?.answer],
    [before.doubt?.sources, after.doubt?.sources],
  ].some(([old, now]) => markedBody(old ?? '', now ?? '').hasUnseen);
