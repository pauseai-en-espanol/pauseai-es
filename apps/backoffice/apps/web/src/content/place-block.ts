const isBlank = (line: string): boolean => line.trim() === '';

/** Where a block goes for a cursor there: before the paragraph it starts, or else after the one it's in. */
const gapAt = (text: string, cursor: number): number => {
  const [head, tail] = [text.slice(0, cursor), text.slice(cursor)];
  const above = head.split('\n');
  const line = above.pop() ?? '';
  const isAtStart = isBlank(line) && isBlank(above.at(-1) ?? '');
  const isOnBlank = isBlank(line) && isBlank(tail.split('\n')[0] ?? '');
  if (isAtStart || isOnBlank) {
    return cursor;
  }
  const end = tail.search(/\n[^\S\n]*\n/u);
  return end === -1 ? text.length : cursor + end;
};

/**
 * A text with a block of its own put in it for a cursor at `cursor`, with a blank line around it, as Markdown wants
 * them, and never within a paragraph; and where the cursor is then, after the block.
 */
export const placeBlock = (
  text: string,
  cursor: number,
  block: string,
): { text: string; cursor: number } => {
  const gap = gapAt(text, cursor);
  const above = text.slice(0, gap).trimEnd();
  const below = text.slice(gap).replace(/^(?:[^\S\n]*\n)+/u, '');
  const start = above === '' ? block : `${above}\n\n${block}`;
  return { text: isBlank(below) ? start : `${start}\n\n${below}`, cursor: start.length };
};
