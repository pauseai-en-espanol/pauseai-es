import { decodeHTML } from 'entities';

/** Where a tag was there may have been two words: a space, unless it's one that goes within them. */
const TAG = /<(\/?[a-z][a-z\d-]*)\b[^>]*>/giu;
const INLINE = /^\/?(?:[abisu]|em|mark|small|span|strong|sub|sup)$/iu;

/** Up to `most` letters, whole words, with an ellipsis where something was left out. */
export const shortened = (text: string, most: number): string => {
  if (text.length <= most) {
    return text;
  }
  const cut = text.slice(0, most - 1);
  const end = text[most - 1] === ' ' ? cut.length : cut.lastIndexOf(' ');
  return `${(end > most / 2 ? cut.slice(0, end) : cut).replace(/[\s,;:.]+$/u, '')}…`;
};

/**
 * What a feed says, as plain words in one line: feeds write HTML in their titles and summaries, and none of it is
 * kept.
 */
export const plainText = (html: string, most: number): string =>
  shortened(
    decodeHTML(
      html
        .replaceAll(/<(script|style)\b[\s\S]*?<\/\1\s*>/giu, ' ')
        .replaceAll(TAG, (_tag, name: string) => (INLINE.test(name) ? '' : ' ')),
    )
      .replaceAll(/\s+/gu, ' ')
      .trim(),
    most,
  );
