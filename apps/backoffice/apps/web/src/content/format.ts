import { placeBlock } from './place-block';

/**
 * What the buttons over a text do to its Markdown (content spec §4): each takes the text with what is selected in it, and
 * gives both as they are then.
 */
export interface Selected {
  text: string;
  start: number;
  end: number;
}

const within = ({ text, start, end }: Selected): string => text.slice(start, end);

const instead = ({ text, start, end }: Selected, next: string): string =>
  text.slice(0, start) + next + text.slice(end);

const MARK = '**';
/** What a line starts with that isn't its words: a list's mark, a heading's, a quotation's. */
const LINE = /^\s*(?:(?:[-*+>]|\d+[.)]|#{1,6})\s+)*/u;
/** A line's mark, its words, and the spaces after them. */
const partsOf = (line: string): [mark: string, words: string, rest: string] => {
  const [mark = ''] = LINE.exec(line) ?? [];
  const words = line.slice(mark.length).trimEnd();
  return [mark, words, line.slice(mark.length + words.length)];
};
const BOLD = /^\*\*(?=\S)((?:(?!\*\*).)+)(?<=\S)\*\*$/su;

/** In bold, each line by itself, as Markdown wants it; or no longer, where it all was. */
export const boldAt = (selected: Selected): Selected => {
  const { text, start, end } = selected;
  if (start === end) {
    return { text: instead(selected, MARK + MARK), start: start + 2, end: start + 2 };
  }
  if (text.slice(start - 2, start) === MARK && text.slice(end, end + 2) === MARK) {
    const around = { text, start: start - 2, end: end + 2 };
    return { text: instead(around, within(selected)), start: start - 2, end: end - 2 };
  }
  const lines = within(selected).split('\n').map(partsOf);
  const isAll = lines.every(([, words]) => words === '' || BOLD.test(words));
  const next = lines
    .map(([mark, words, rest]) => {
      if (words === '') {
        return mark + rest;
      }
      // What was already in bold within it is part of it now.
      return (
        mark + (isAll ? words.replace(BOLD, '$1') : MARK + words.replaceAll(MARK, '') + MARK) + rest
      );
    })
    .join('\n');
  return { text: instead(selected, next), start, end: start + next.length };
};

/** The line the selection starts in as a heading of that level; or a paragraph again, where it was one. */
export const headingAt = (selected: Selected, level: 1 | 2): Selected => {
  const { text, start } = selected;
  const from = text.lastIndexOf('\n', start - 1) + 1;
  const to = text.indexOf('\n', start);
  const line = { text, start: from, end: to === -1 ? text.length : to };
  const [mark = ''] = /^#{1,6}(?=\s|$)/u.exec(within(line)) ?? [];
  const words = within(line).slice(mark.length).trimStart();
  const next = mark.length === level ? words : `${'#'.repeat(level)} ${words}`;
  const cursor = from + next.length;
  return { text: instead(line, next), start: cursor, end: cursor };
};

/** The words of a link, and where it leads, where a selection was. */
export const linkAt = (
  selected: Selected,
  { words, href }: { words: string; href: string },
): Selected => {
  const said = words.replace(/\s+/gu, ' ').replace(/(?<!\\)[[\]]/gu, '\\$&');
  const link = `[${said}](${href.replace(/[()<>\s]/gu, (one) => `%${one.charCodeAt(0).toString(16).padStart(2, '0')}`)})`;
  const cursor = selected.start + link.length;
  return { text: instead(selected, link), start: cursor, end: cursor };
};

/** A block of its own, instead of what was selected, or where the cursor is. */
export const blockAt = (selected: Selected, block: string): Selected => {
  const { start, end } = selected;
  if (start === end) {
    const { text, cursor } = placeBlock(selected.text, start, block);
    return { text, start: cursor, end: cursor };
  }
  const above = selected.text.slice(0, start).trimEnd();
  const below = selected.text.slice(end).trimStart();
  const text = above === '' ? block : `${above}\n\n${block}`;
  return {
    text: below === '' ? text : `${text}\n\n${below}`,
    start: text.length,
    end: text.length,
  };
};

const attribute = (name: string, value: string): string =>
  value.trim() === ''
    ? ''
    : `{${name}="${value.trim().replaceAll('&', '&amp;').replaceAll('"', '&quot;')}"}`;

/** A block with a text in it, whose marks are longer than any in the text. */
const container = (name: string, head: string, body: string): string => {
  const longest = Math.max(
    2,
    ...(body.match(/^\s*:{3,}/gmu) ?? []).map((one) => one.trim().length),
  );
  const mark = ':'.repeat(longest + 1);
  return `${mark}${name}${head}\n${body.trim()}\n${mark}`;
};

export const boxMarkdown = (title: string, body: string): string =>
  container('recuadro', attribute('titulo', title), body);

export const quoteMarkdown = (source: string, body: string): string =>
  container('cita', attribute('fuente', source), body);

export const videoMarkdown = (id: string): string => `::video{youtube="${id}"}`;

const YOUTUBE = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'youtube-nocookie.com',
]);
const VIDEO_ID = /^[\w-]{11}$/u;

/** The video of an address of YouTube's, as it's copied from the browser or from "Compartir". */
export const videoIdOf = (address: string): string | undefined => {
  const url = URL.parse(address.trim()) ?? URL.parse(`https://${address.trim()}`);
  const [first = '', second = ''] = url?.pathname.split('/').slice(1) ?? [];
  const id =
    url?.hostname === 'youtu.be'
      ? first
      : YOUTUBE.has(url?.hostname ?? '')
        ? (url?.searchParams.get('v') ?? second)
        : address.trim();
  return VIDEO_ID.test(id) ? id : undefined;
};

/** Another site's address as it's written in a link, `https://` before it where only that is missing. */
export const hrefOf = (address: string): string | undefined => {
  const written = address.trim();
  const whole = /^[\w-]+(?:\.[\w-]+)+(?:[/?#]\S*)?$/u.test(written)
    ? `https://${written}`
    : written;
  return /^(?:https?:\/\/[^\s/.]+\.\S+|mailto:[^\s@]+@[^\s@]+)$/u.test(whole) ? whole : undefined;
};

/** What has to be typed, and over what, for a text to be another: the least of it, so undoing it is undoing that. */
export const difference = (
  before: string,
  after: string,
): { from: number; to: number; typed: string } => {
  const most = Math.min(before.length, after.length);
  let from = 0;
  while (from < most && before[from] === after[from]) {
    from += 1;
  }
  let same = 0;
  while (same < most - from && before.at(-1 - same) === after.at(-1 - same)) {
    same += 1;
  }
  return { from, to: before.length - same, typed: after.slice(from, after.length - same) };
};
