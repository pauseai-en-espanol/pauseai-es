import type { Authorship } from '@backoffice/domain/authorship';
import type { PageCover } from '@backoffice/domain/images';

import { describe, expect, it } from 'vitest';

import { aroundChanges, type Change, compareWords, contentChanges, type Written } from './compare';

const page = (body: string, more: Partial<Written> = {}): Written => ({
  title: 'Una página',
  description: null,
  body,
  ...more,
});
/** A change as it reads: [-what goes-]{+what comes+}. */
const read = ({ parts }: Pick<Change, 'parts'>): string =>
  parts
    .map(({ kind, text }) =>
      kind === 'same' ? text : kind === 'removed' ? `[-${text}-]` : `{+${text}+}`,
    )
    .join('');
const words = (before: string, after: string) => read({ parts: compareWords(before, after) });
const changes = (before: string, after: string) =>
  contentChanges(page(before), page(after)).map((change) => [
    change.what,
    change.under,
    read(change),
  ]);

describe('two texts, word by word', () => {
  it('marks the word that changes, and a sign on its own', () => {
    expect(words('La estafa fué detectada.', 'La estafa fue detectada.')).toBe(
      'La estafa [-fué-]{+fue+} detectada.',
    );
    expect(words('Fake deepfakes?', '¿Fake deepfakes?')).toBe('{+¿+}Fake deepfakes?');
    expect(words('Igual.', 'Igual.')).toBe('Igual.');
  });

  it('keeps a phrase that changes whole', () => {
    expect(words('Los social demócratas de Smer', 'Los socialdemócratas de Smer')).toBe(
      'Los [-social demócratas-]{+socialdemócratas+} de Smer',
    );
    expect(words('uno dos tres cuatro', 'uno segundo tercero cuatro')).toBe(
      'uno [-dos tres-]{+segundo tercero+} cuatro',
    );
  });

  it('says where a link leads now, though its words are the same', () => {
    expect(words('Lee [la propuesta](/proposal).', 'Lee [la propuesta](/propuesta).')).toBe(
      'Lee [la propuesta](/[-proposal-]{+propuesta+}).',
    );
  });

  it('gives back both texts, whatever changes', () => {
    const before = 'Uno, dos  y tres.\nCuatro (cinco) seis';
    const after = 'Uno dos y, tres.\n\nCinco cuatro (seis) siete';
    const parts = compareWords(before, after);
    const without = (kind: string) =>
      parts
        .filter((part) => part.kind !== kind)
        .map(({ text }) => text)
        .join('');
    expect(without('added')).toBe(before);
    expect(without('removed')).toBe(after);
  });

  it('keeps only the words beside a change in a long text', () => {
    const many = (name: string) => Array.from({ length: 40 }, (_, at) => `${name}${at}`).join(' ');
    const shown = read({
      parts: aroundChanges(
        compareWords(`${many('a')} x ${many('b')}`, `${many('a')} y ${many('b')}`),
      ),
    });
    expect(shown).toMatch(/^… a28 .* a39 \[-x-\]\{\+y\+\} b0 .* b11 …$/u);
    const between = read({
      parts: aroundChanges(compareWords(`x ${many('a')} x`, `y ${many('a')} y`)),
    });
    expect(between).toMatch(/^\[-x-\]\{\+y\+\} a0 .* a11 … a28 .* a39 \[-x-\]\{\+y\+\}$/u);
  });
});

describe('what a version changes (content spec §4)', () => {
  it('is nothing between two texts that read the same', () => {
    expect(changes('Uno.\n\nDos.', 'Uno.\n\n\nDos.\n')).toEqual([]);
  });

  it('lists each paragraph that changes under its heading, and nothing else', () => {
    expect(
      changes(
        'Entrada con fallo.\n\n# Uno\n\nIgual.\n\n# Dos\n\nEsto queda igual aquí.\n\nLa estafa fué ayer.',
        'Entrada sin fallo.\n\n# Uno\n\nIgual.\n\n# Dos\n\nEsto queda igual aquí.\n\nLa estafa fue ayer.',
      ),
    ).toEqual([
      ['text', null, 'Entrada [-con-]{+sin+} fallo.'],
      ['text', 'Dos', 'La estafa [-fué-]{+fue+} ayer.'],
    ]);
  });

  it('tells a heading that changes from the text under it', () => {
    expect(
      changes('# Uno\n\nIgual.\n\n# Y ahora qué?', '# Uno\n\nIgual.\n\n# ¿Y ahora qué?'),
    ).toEqual([['heading', null, '# {+¿+}Y ahora qué?']]);
  });

  it('takes a heading for the one it replaces, whatever its words', () => {
    expect(changes('Uno.\n\n# Riesgos\n\nDos.', 'Uno.\n\n# Peligros\n\nDos.')).toEqual([
      ['heading', null, '# [-Riesgos-]{+Peligros+}'],
    ]);
  });

  it('takes a paragraph for a new one when it shares little with the one it replaces', () => {
    expect(
      changes(
        'Uno.\n\nEl perro ladra en casa.\n\nTres.',
        'Uno.\n\nMañana lloverá en Vigo.\n\nTres.',
      ),
    ).toEqual([
      ['text', null, '[-El perro ladra en casa.-]'],
      ['text', null, '{+Mañana lloverá en Vigo.+}'],
    ]);
  });

  it('takes a heading for the one with its words, past a new one', () => {
    expect(
      changes('Uno.\n\n# Fuentes\n\nDos.', 'Uno.\n\n# Apoyos\n\nTres.\n\n## Fuentes\n\nDos.'),
    ).toEqual([
      ['heading', null, '{+# Apoyos+}'],
      ['text', 'Apoyos', '{+Tres.+}'],
      ['heading', null, '#{+#+} Fuentes'],
    ]);
  });

  it('pairs each paragraph with the one it rewrites, past those added and removed', () => {
    expect(
      changes(
        'Primero sale el sol.\n\nLuego comemos pan duro.\n\nPor fin dormimos la siesta.',
        'Primero sale la luna.\n\nPor fin dormimos una siesta.\n\nY nada más que contar.',
      ),
    ).toEqual([
      ['text', null, 'Primero sale [-el sol-]{+la luna+}.'],
      ['text', null, '[-Luego comemos pan duro.-]'],
      ['text', null, 'Por fin dormimos [-la-]{+una+} siesta.'],
      ['text', null, '{+Y nada más que contar.+}'],
    ]);
  });

  it('has the title and the description, one added or removed too', () => {
    const before = page('Igual.', { title: 'Uno', description: null });
    const after = page('Igual.', { title: 'Dos', description: 'De qué va.' });
    expect(contentChanges(before, after).map((change) => [change.what, read(change)])).toEqual([
      ['title', '[-Uno-]{+Dos+}'],
      ['description', '{+De qué va.+}'],
    ]);
    expect(contentChanges(after, before).at(-1)?.parts).toEqual([
      { kind: 'removed', text: 'De qué va.' },
    ]);
  });

  it('compares a page written anew without stopping to think', () => {
    const long = (name: string) =>
      Array.from({ length: 300 }, (_, at) => `${name} ${at} con otras palabras.`).join('\n\n');
    const start = performance.now();
    expect(changes(long('Antes'), long('Ahora')).length).toBeGreaterThan(0);
    const wall = `${'palabra '.repeat(9000)}fin`;
    expect(changes(wall, wall.toUpperCase())).toHaveLength(1);
    expect(performance.now() - start).toBeLessThan(2000);
  });
});

describe('what two versions answer (content spec §3d)', () => {
  it('is compared too, in the order it’s written', () => {
    const said = {
      theme: 'Control',
      themeId: 'c',
      claim: null,
      answer: 'Una respuesta que no cambia salvo aquí: vieja.',
      sources: null,
      keywords: 'una',
    };
    const before = page('La larga.', said);
    expect(contentChanges(before, page('La larga.', { ...said }))).toEqual([]);
    const after = page('La otra.', {
      theme: 'Reglas',
      themeId: 'r',
      claim: 'Se dice.',
      answer: 'Una respuesta que no cambia salvo aquí: nueva.',
      sources: 'De ahí.',
      keywords: 'una dos',
    });
    expect(contentChanges(before, after).map(({ what }) => what)).toEqual([
      'claim',
      'theme',
      'answer',
      'text',
      'sources',
      'keywords',
    ]);
  });
});

/** What changes and what is said of it, for what isn't words. */
const what = (before: Written, after: Written) =>
  contentChanges(before, after).map((change) => [change.what, change.said]);

describe('whether a description is under the title', () => {
  it('is a change of its own, whichever way it goes, and one that doesn’t say has it', () => {
    const [shown, kept] = [page('Uno.'), page('Uno.', { descriptionShown: false })];
    expect(what(shown, kept)).toEqual([['descriptionShown', 'underTitleNo']]);
    expect(what(kept, shown)).toEqual([['descriptionShown', 'underTitleYes']]);
    expect(what(shown, { ...shown, descriptionShown: true })).toEqual([]);
  });
});

describe('whether a page is to be found', () => {
  it('is a change of its own, whichever way it goes, and one that doesn’t say is', () => {
    const [found, hidden] = [page('Uno.'), page('Uno.', { findable: false })];
    expect(what(found, hidden)).toEqual([['findable', 'foundNo']]);
    expect(what(hidden, found)).toEqual([['findable', 'foundYes']]);
    expect(what(found, { ...found, findable: true })).toEqual([]);
  });
});

describe('how a text was made', () => {
  it('is a change for its writing and one for its translation, each with what it was and is', () => {
    const by = (authorship: Authorship) => page('Uno.', { authorship });
    const people = { written: 'people', translated: null } as const;
    const made = (before: Written, after: Written) =>
      contentChanges(before, after).map((change) => [change.what, change.made]);
    expect(made(page('Uno.'), by({ written: null, translated: null }))).toEqual([]);
    expect(made(by(people), by({ ...people }))).toEqual([]);
    expect(made(page('Uno.'), by(people))).toEqual([
      ['written', { before: null, after: 'people' }],
    ]);
    expect(made(by(people), by({ written: 'ai', translated: 'ai_reviewed' }))).toEqual([
      ['written', { before: 'people', after: 'ai' }],
      ['translated', { before: null, after: 'ai_reviewed' }],
    ]);
  });
});

describe('a page’s cover', () => {
  it('is a change of its own: a new one, none, another or another part of it', () => {
    const at = (cover: PageCover | null) => page('Uno.', { cover });
    const cover = { id: 'a', x: 50, y: 50 };
    expect(what(page('Uno.'), at(null))).toEqual([]);
    expect(what(at(cover), at({ ...cover }))).toEqual([]);
    expect(what(at(null), at(cover))).toEqual([['cover', 'coverNew']]);
    expect(what(at(cover), at(null))).toEqual([['cover', 'coverGone']]);
    expect(what(at(cover), at({ ...cover, id: 'b' }))).toEqual([['cover', 'coverOther']]);
    expect(what(at(cover), at({ ...cover, x: 0 }))).toEqual([['cover', 'coverMoved']]);
    expect(what(at(cover), at({ ...cover, y: 0 }))).toEqual([['cover', 'coverMoved']]);
  });
});
