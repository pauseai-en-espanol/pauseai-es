import type { PageCover } from '@backoffice/domain/images';

/**
 * The card's size: what WhatsApp, X, LinkedIn, Facebook, Telegram, Discord and Mastodon show whole.
 */
export const SOCIAL_CARD = { width: 1200, height: 630 } as const;

/** The room a title has, by where the card puts it, in pixels. */
export const ROOMS = {
  /** Beside the mark. */
  wide: { width: 680, height: 336, largest: 132 },
  /** Beside an illustration. */
  column: { width: 524, height: 370, largest: 108 },
  /** Under an illustration. */
  strip: { width: 800, height: 176, largest: 96 },
} as const;

export const LINE_HEIGHT = 1.02;
/** The orange line over it all. */
export const SOCIAL_TOP = 14;
const ABOVE = { width: SOCIAL_CARD.width, height: 350 };
const BESIDE = { width: 580, height: SOCIAL_CARD.height };
const GAP = 6;
/** How many of its pages' covers a section's card has side by side: with more, none is seen well on a phone. */
export const MOST_COVERS = 4;

const SMALLEST = 46;
/** A letter's width in Saira Condensed Bold, in ems: a little over the average, measured on the cards. */
const LETTER = 0.42;

/** How many lines the words take at this many letters a line; none when a word alone is longer. */
const linesOf = (title: string, letters: number): number => {
  let lines = 1;
  let used = 0;
  for (const word of title.split(' ')) {
    if (word.length > letters) {
      return Number.POSITIVE_INFINITY;
    }
    if (used > 0 && used + 1 + word.length > letters) {
      lines += 1;
      used = word.length;
    } else {
      used += (used > 0 ? 1 : 0) + word.length;
    }
  }
  return lines;
};

/**
 * The largest size at which the whole title fits its room, and how many lines the room has at that size. A title too
 * long for the smallest is cut there, at a word, with an ellipsis.
 */
export const fit = (title: string, room: keyof typeof ROOMS): { size: number; lines: number } => {
  const { width, height, largest } = ROOMS[room];
  const roomFor = (size: number) => Math.floor(height / (size * LINE_HEIGHT));
  for (let size: number = largest; size > SMALLEST; size -= 2) {
    if (linesOf(title, Math.floor(width / (size * LETTER))) <= roomFor(size)) {
      return { size, lines: roomFor(size) };
    }
  }
  return { size: SMALLEST, lines: roomFor(SMALLEST) };
};

interface Size {
  width: number;
  height: number;
}

/** A picture a card has, and its own size. */
export interface SocialCover extends Size, Omit<PageCover, 'id'> {
  src: string;
}

/** How much of a picture is seen where it fills a box, from 0 to 1. */
const seen = (picture: Size, box: Size): number => {
  const ratio = (picture.width * box.height) / (picture.height * box.width);
  return Math.min(ratio, 1 / ratio);
};

/**
 * Where a card has its pictures and the box each one fills: several side by side over the title; one alone, over it or
 * beside it, where more of it is seen.
 */
export const placeOf = (
  covers: readonly Size[],
): (Size & { place: 'above' | 'beside' }) | undefined => {
  const [first] = covers;
  if (first === undefined) {
    return undefined;
  }
  const count = Math.min(covers.length, MOST_COVERS);
  return count === 1 && seen(first, BESIDE) > seen(first, ABOVE)
    ? { place: 'beside', ...BESIDE }
    : {
        place: 'above',
        width: Math.floor((ABOVE.width - GAP * (count - 1)) / count),
        height: ABOVE.height,
      };
};
