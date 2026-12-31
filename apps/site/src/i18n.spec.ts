import { describe, expect, it } from 'vitest';

import ca from '../messages/ca.json' with { type: 'json' };
import es from '../messages/es.json' with { type: 'json' };
import eu from '../messages/eu.json' with { type: 'json' };
import gl from '../messages/gl.json' with { type: 'json' };

/** Each text by its key, `header.skip`. */
const texts = (messages: object, at = ''): [string, string][] =>
  Object.entries(messages).flatMap(([key, value]: [string, unknown]) =>
    typeof value === 'object' && value !== null
      ? texts(value, `${at}${key}.`)
      : [[`${at}${key}`, String(value)]],
  );
const filled = (text: string) => (text.match(/\{\w+\}/gu) ?? []).sort();

describe('the site’s own words, in each of its languages', () => {
  it.each([
    ['ca', ca],
    ['gl', gl],
    ['eu', eu],
  ])('are all there in %s, each with what it’s to be filled in with', (_language, messages) => {
    const theirs = new Map(texts(messages));
    expect([...theirs.keys()].sort()).toEqual(
      texts(es)
        .map(([key]) => key)
        .sort(),
    );
    for (const [key, text] of texts(es)) {
      expect(filled(theirs.get(key) ?? ''), key).toEqual(filled(text));
      expect(theirs.get(key)?.trim(), key).not.toBe('');
    }
  });
});
