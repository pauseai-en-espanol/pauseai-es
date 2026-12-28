import { describe, expect, it } from 'vitest';

import { placeBlock } from './place-block';

/** The text with the block put where `|` is, and `|` where the cursor is then. */
const put = (written: string): string => {
  const { text, cursor } = placeBlock(written.replace('|', ''), written.indexOf('|'), '![]');
  return `${text.slice(0, cursor)}|${text.slice(cursor)}`;
};

describe('a block put in a text where its cursor is', () => {
  it('is alone in an empty text, and has a blank line on each side in another', () => {
    expect(put('|')).toBe('![]|');
    expect(put('Uno.\n\n|\n\nDos.')).toBe('Uno.\n\n![]|\n\nDos.');
    expect(put('Uno.\n|\nDos.')).toBe('Uno.\n\n![]|\n\nDos.');
  });

  it('goes before the paragraph whose start it’s at, and after the one it’s in or at the end of', () => {
    expect(put('Uno.\n\n|Dos.')).toBe('Uno.\n\n![]|\n\nDos.');
    expect(put('|Uno.')).toBe('![]|\n\nUno.');
    expect(put('Una fra|se\nlarga.\n\nDos.')).toBe('Una frase\nlarga.\n\n![]|\n\nDos.');
    expect(put('Una frase\n|larga.\n\nDos.')).toBe('Una frase\nlarga.\n\n![]|\n\nDos.');
    expect(put('Uno.|\n\nDos.')).toBe('Uno.\n\n![]|\n\nDos.');
    expect(put('Uno.|')).toBe('Uno.\n\n![]|');
  });

  it('keeps what a line starts with after it', () => {
    expect(put('Uno.\n|\n    código')).toBe('Uno.\n\n![]|\n\n    código');
  });
});
