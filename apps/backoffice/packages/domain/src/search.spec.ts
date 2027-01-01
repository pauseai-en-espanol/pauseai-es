import { describe, expect, it } from 'vitest';

import { isSought, soughtIn, wordPieces, wordsAsWritten, wordsOf } from './search.js';

const starts = (...given: Parameters<typeof soughtIn>) =>
  soughtIn(...given).map(({ start }) => start);
const finds = (query: string, word: string) =>
  soughtIn(query).some((sought) => wordsOf(word).some((one) => isSought(one, sought)));

describe('the words of a text', () => {
  it('are compared without accents, marks or capitals', () => {
    expect(wordsOf('¿Qué es la REGULACIÓN de 2026? «Año»: l’acció.')).toEqual([
      'que',
      'es',
      'la',
      'regulacion',
      'de',
      '2026',
      'ano',
      'l',
      'accio',
    ]);
    expect(wordsAsWritten('La Accio\u0301n')).toEqual(['La', 'Acción']);
  });

  it('can be told from what is between them, and nothing of the text is lost', () => {
    const text = '«La Acción», ya.';
    expect(wordPieces(text)).toEqual([
      { text: '«', word: null },
      { text: 'La', word: 'la' },
      { text: ' ', word: null },
      { text: 'Acción', word: 'accion' },
      { text: '», ', word: null },
      { text: 'ya', word: 'ya' },
      { text: '.', word: null },
    ]);
    expect(wordPieces('')).toEqual([]);
  });

  it('have Catalan’s dotted ele however it’s typed', () => {
    for (const typed of ['intel·ligència', 'intel.ligencia', 'INTEL•LIGÈNCIA', 'intelligència']) {
      expect(wordsOf(typed), typed).toEqual(['intelligencia']);
    }
    expect(wordsOf('Fin.Luego')).toEqual(['fin', 'luego']);
  });
});

describe('a word looked for', () => {
  it('is found by how it starts, in singular and in plural', () => {
    expect(finds('empleos', 'empleo')).toBe(true);
    expect(finds('empleo', 'Empleos')).toBe(true);
    expect(finds('leyes', 'ley')).toBe(true);
    expect(finds('regula', 'Regulación')).toBe(true);
    expect(finds('REGULACION', 'regulación')).toBe(true);
    expect(finds('pausa', 'menopausia')).toBe(false);
  });

  it('is only itself or its plural while it’s short', () => {
    expect(finds('ley', 'leyes')).toBe(true);
    expect(finds('ley', 'leyendo')).toBe(false);
    expect(finds('ia', 'ias')).toBe(true);
    expect(finds('ia', 'iatrogenia')).toBe(false);
  });

  it('is found in Basque without its article, in singular and in plural', () => {
    const start = (word: string) => soughtIn(word, 'eu')[0]?.start;
    expect(['arriskua', 'arriskuak', 'arrisku'].map(start)).toEqual([
      'arrisku',
      'arrisku',
      'arrisku',
    ]);
    // Too little would be left.
    expect(['lana', 'lanak'].map(start)).toEqual(['lana', 'lanak']);
    // An end of other languages’ is nothing in it, nor its own in them.
    expect(start('berdintasunes')).toBe('berdintasunes');
    expect(soughtIn('pausa')[0]?.start).toBe('pausa');
  });

  it('is once, as it was first typed', () => {
    expect(soughtIn('Empleos empleo')).toEqual([{ typed: 'empleos', start: 'empleo' }]);
  });
});

describe('what says nothing of what is looked for', () => {
  it('is left out, in each language, unless there’s nothing else', () => {
    expect(starts('la pausa de la IA')).toEqual(['pausa', 'ia']);
    expect(starts('què és la pausa', 'ca')).toEqual(['pausa']);
    expect(starts('unha pausa na IA', 'gl')).toEqual(['pausa', 'ia']);
    expect(starts('zer da etenaldia', 'eu')).toEqual(['etenaldi']);
    expect(starts('no')).toEqual(['no']);
    expect(starts(' ¿? ')).toEqual([]);
  });

  it('may be more, where every text has it', () => {
    expect(starts('la IA y el empleo', 'es', ['ia'])).toEqual(['empleo']);
  });
});
