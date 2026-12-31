import { describe, expect, it } from 'vitest';

import { DESIGNS, hasShort } from '../src/assets';
import { readRoute } from '../src/navigation';
import { type Settings, startingSettings, withChanges, withFamily } from '../src/settings';
import { readTeeLink, teePath } from '../src/share';

const open = (path: string) => {
  const url = new URL(path, 'https://example.org');
  return readTeeLink(url.pathname, url.search);
};

const start = startingSettings('hinton-tiger-cub', 'es');

describe('a tee and its address', () => {
  it('is short for a design as it starts', () => {
    expect(teePath(start, 'es')).toBe('/d/hinton-tiger-cub/es-orange/');
    expect(teePath(startingSettings('ask-me', 'en'), 'en')).toBe('/en/d/ask-me/en-orange/');
  });

  it('opens as the same tee, for every design, language, colour and version', () => {
    for (const design of DESIGNS) {
      for (const lang of design.langs) {
        for (const teeChoice of ['orange', 'white', 'black'] as const) {
          for (const short of hasShort(design, lang) ? [false, true] : [false]) {
            const tee: Settings = { ...startingSettings(design.slug, lang), short, teeChoice };
            for (const ui of ['es', 'en'] as const) expect(open(teePath(tee, ui))).toEqual(tee);
          }
        }
      }
    }
  });

  it('carries every change', () => {
    const tee: Settings = {
      ...withChanges(withFamily(start, 'global'), {
        url: 'https://example.org/grupo?a=1&b=2',
        wordmark: 'MI GRUPO',
        wordmarkEdited: true,
      }),
      customHex: '#1E8C3A',
      edits: { 0: '«HOLA *MUNDO*', 3: '', 10: 'A & B + C' },
      plain: true,
      portraitStyle: 'tone',
      teeChoice: 'custom',
      tracking: false,
    };
    expect(open(teePath(tee, 'es'))).toEqual(tee);
  });

  it("doesn't carry a half-typed website", () => {
    const tee = withChanges(start, { url: 'https://exam' });
    expect(open(teePath(tee, 'es'))).toEqual(start);
  });
});

describe('readTeeLink', () => {
  it("opens a design by itself, in the page's language", () => {
    expect(open('/d/ask-me/')).toEqual(startingSettings('ask-me', 'es'));
    expect(open('/en/d/ask-me/')).toEqual(startingSettings('ask-me', 'en'));
  });

  it('leaves what is not valid as the design starts', () => {
    expect(
      open('/d/hinton-tiger-cub/es-orange/?tee=zzz&finish=gold&logo=nope&url=javascript:alert(1)'),
    ).toEqual(start);
  });

  it('is null for anything else', () => {
    expect(open('/')).toBeNull();
    expect(open('/d/no-such-design/es-orange/')).toBeNull();
  });
});

describe('readRoute', () => {
  const route = (path: string) => readRoute(new URL(path, 'https://example.org')).page;

  it('has a page per address', () => {
    expect(route('/')).toBe('catalogue');
    expect(route('/en/')).toBe('catalogue');
    expect(route('/d/no-such-design/es-orange/')).toBe('catalogue');
    expect(route('/d/ask-me/es-black/')).toBe('tee');
    expect(route('/#logos')).toBe('logos');
    expect(route('/d/ask-me/es-black/#logos')).toBe('logos');
  });
});
