import type { SiteLanguage } from '@backoffice/domain/languages';

import { soughtIn } from '@backoffice/domain/search';
import { describe, expect, it } from 'vitest';

import { excerpt, find, type LookedFor, marked, type Part, partOf, type Thing } from './find';

const looked = (query: string, related: readonly string[] = []): LookedFor[] =>
  soughtIn(query).map((one) => ({ ...one, related: new Set(related) }));
const part = (text: string, section: Part['section'] = null): Part => partOf({ text, section });
const thing = (title: string, more: Partial<Thing<string>> = {}): Thing<string> => ({
  of: title,
  language: 'es',
  title,
  about: null,
  near: [],
  parts: [],
  ...more,
});
const found = (things: Thing<string>[], query: string, related?: readonly string[]) =>
  find(things, () => looked(query, related), 190);
const names = (things: Thing<string>[], query: string, related?: readonly string[]) =>
  found(things, query, related).map(({ of }) => of);
const written = (pieces: { text: string; isHit: boolean }[] | null) =>
  pieces?.map(({ text, isHit }) => (isHit ? `[${text}]` : text)).join('') ?? null;

describe('what is found, and in what order (content spec §6)', () => {
  it('puts a page about it before one that says it, and one that says it more before', () => {
    const title = thing('El empleo');
    const near = thing('El trabajo', { near: ['empleo'] });
    const often = thing('Urgencia', { parts: [part('Empleo, empleo y empleo.')] });
    const once = thing('La pausa', { parts: [part('También el empleo.')] });
    expect(names([once, often, near, title], 'empleo')).toEqual([
      'El empleo',
      'El trabajo',
      'Urgencia',
      'La pausa',
    ]);
  });

  it('takes a part’s heading for more than its text', () => {
    const under = thing('Uno', {
      parts: [part('Nada de eso.', { title: 'El empleo', anchor: 'el-empleo' })],
    });
    const said = thing('Dos', { parts: [part('Un empleo.')] });
    expect(names([said, under], 'empleo')).toEqual(['Uno', 'Dos']);
  });

  it('finds another word of the family, after the word itself', () => {
    const family = thing('La ley regula', { parts: [] });
    const itself = thing('La regulación');
    expect(names([family, itself], 'regulacion', ['regula'])).toEqual([
      'La regulación',
      'La ley regula',
    ]);
    expect(names([family], 'regulacion')).toEqual([]);
  });

  it('gives what has every word looked for; where nothing does, what has some', () => {
    const both = thing('Empleo y riesgo');
    const one = thing('Empleo');
    expect(names([one, both], 'empleo riesgo')).toEqual(['Empleo y riesgo']);
    expect(names([one, both], 'empleo tratado')).toEqual(['Empleo', 'Empleo y riesgo']);
    expect(names([one, both], 'tratado')).toEqual([]);
  });

  it('looks in each for the words of its language', () => {
    const things = [thing('La pausa'), thing('La feina', { language: 'ca' })];
    const inEach = (language: SiteLanguage) => looked(language === 'ca' ? 'feina' : 'pausa');
    expect(find(things, inEach, 190).map(({ of }) => of)).toEqual(['La feina', 'La pausa']);
  });

  it('orders by their letters those as close', () => {
    expect(names([thing('¿Una pausa?'), thing('La pausa')], 'pausa')).toEqual([
      'La pausa',
      '¿Una pausa?',
    ]);
  });
});

describe('what is shown of each', () => {
  const section = { title: 'Qué pedimos', anchor: 'que-pedimos' };

  it('is the part that says most of it, and which one that is', () => {
    const [hit] = found(
      [thing('Otra', { parts: [part('Un tratado.'), part('Un tratado sobre empleo.', section)] })],
      'tratado empleo',
    );
    expect(written(hit?.text ?? null)).toBe('Un [tratado] sobre [empleo].');
    expect(hit?.section).toEqual(section);
  });

  it('counts a part’s heading with it', () => {
    const [hit] = found(
      [thing('Otra', { parts: [part('Un tratado.'), part('Un tratado mundial.', section)] })],
      'tratado pedimos',
    );
    expect(hit?.section).toEqual(section);
  });

  it('is what it says in a line where only that has it, and nothing where only its title does', () => {
    const [line] = found([thing('Otra', { about: 'Sobre el empleo.' })], 'empleo');
    expect(written(line?.text ?? null)).toBe('Sobre el [empleo].');
    const [title] = found([thing('Empleo', { about: 'Del trabajo.' })], 'empleo');
    expect(title?.text).toBeNull();
    expect(written(title?.title ?? null)).toBe('[Empleo]');
  });

  it('marks the whole word, as it’s written, with what is between as it was', () => {
    expect(written(marked('¿Regulación? Sí: regúlalo, «ya».', looked('regula')))).toBe(
      '¿[Regulación]? Sí: [regúlalo], «ya».',
    );
    expect(written(marked('Se regula.', looked('regulacion', ['regula'])))).toBe('Se [regula].');
  });
});

describe('a long text, cut', () => {
  const long = `${'palabras '.repeat(30)}y el empleo, ${'y más '.repeat(40)}`.trim();

  it('is what is around the first word looked for, from a word to another', () => {
    const text = written(excerpt(long, looked('empleo'), 60)) ?? '';
    expect(text).toMatch(/^… (?:palabras )+y el \[empleo\],(?: y| más)+…$/u);
    expect(text.length).toBeLessThan(70);
  });

  it('starts where the text does, where the word is near', () => {
    expect(written(excerpt(`Empleo ${long}`, looked('empleo'), 40))).toMatch(
      /^\[Empleo\] palabras .*…$/u,
    );
  });

  it('is whole if it’s short', () => {
    expect(written(excerpt('Un empleo.', looked('empleo'), 40))).toBe('Un [empleo].');
  });

  it('keeps the word in one with no space before it', () => {
    for (const after of ['-', ' ']) {
      const text = `${'a'.repeat(50)}-empleo${after}${'b'.repeat(50)}`;
      expect(written(excerpt(text, looked('empleo'), 30)), after).toContain('[empleo]');
    }
  });
});
