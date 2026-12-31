import { describe, expect, it, vi } from 'vitest';

import type { Ask, Question } from './ask.js';

import {
  type ShortText,
  type Texts,
  translateShort,
  translateWhole,
  updateTranslation,
} from './translate.js';

/** Claude, answering these one after another. */
const answering = (...answers: unknown[]) => {
  const asked: Question[] = [];
  const ask: Ask = vi.fn(async (question: Question) => {
    asked.push(question);
    return answers[asked.length - 1];
  });
  return { ask, asked };
};

const SPANISH: Texts = {
  title: 'La propuesta',
  description: '',
  body: '# Un tratado\n\nPedimos [una pausa](/pausa).',
};
const CATALAN: Texts = {
  title: 'La proposta',
  body: '# Un tractat\n\nDemanem [una pausa](/pausa).',
};
const WHOLE = { language: 'ca', original: SPANISH, known: [] } as const;

describe('translateWhole (ADR-0009)', () => {
  it('asks for what there is in Spanish and nothing else, with how the site says things already', async () => {
    const { ask, asked } = answering(CATALAN);
    const known = [['La pausa', 'La pausa per a la IA']] as const;
    expect(await translateWhole(ask, { ...WHOLE, known })).toEqual({
      texts: CATALAN,
      differs: false,
    });
    expect(asked).toHaveLength(1);
    expect(asked[0]?.schema).toMatchObject({ required: ['title', 'body'] });
    expect(asked[0]?.system).toContain('into Catalan');
    expect(asked[0]?.prompt).toContain('La pausa → La pausa per a la IA');
    expect(asked[0]?.prompt).not.toContain('<description>');
  });

  it('asks once more, saying what is wrong, when a link, a picture or a block isn’t there', async () => {
    const wrong = { ...CATALAN, body: '# Un tractat\n\nDemanem [una pausa](/ca/pausa).' };
    const { ask, asked } = answering(wrong, CATALAN);
    expect(await translateWhole(ask, WHOLE)).toEqual({ texts: CATALAN, differs: false });
    expect(asked[1]?.prompt).toContain('body: this is missing: /pausa');
    expect(asked[1]?.prompt).toContain('body: this was not in the Spanish: /ca/pausa');
  });

  it('gives it all the same when it’s wrong twice, saying so', async () => {
    const wrong = { ...CATALAN, body: 'Demanem una pausa.' };
    const { ask } = answering(wrong, wrong, CATALAN);
    expect(await translateWhole(ask, WHOLE)).toEqual({ texts: wrong, differs: true });
    expect(ask).toHaveBeenCalledTimes(2);
  });

  it('takes no title longer than there’s room for, nor what the site refuses', async () => {
    const { ask, asked } = answering(
      { title: 'a'.repeat(201), body: `${CATALAN.body}\n\n<b>Ara</b>` },
      CATALAN,
    );
    await translateWhole(ask, WHOLE);
    expect(asked[1]?.prompt).toContain(
      'title: it is 201 characters long, and there is room for 200',
    );
    expect(asked[1]?.prompt).toContain('body: line 5 is not valid (html)');
  });

  it('refuses an answer that isn’t what was asked for', async () => {
    const { ask } = answering(['La proposta']);
    await expect(translateWhole(ask, WHOLE)).rejects.toMatchObject({ key: 'unfit' });
  });
});

const NOW: Texts = {
  ...SPANISH,
  body: '# Un tratado\n\nPedimos [una pausa](/pausa).\n\nY [pronto](/urgencia).',
};
const PEOPLES: Texts = {
  title: 'La nostra proposta, dita a la nostra manera',
  body: '# Un tractat\n\nDemanem, i molt, [una pausa](/pausa).',
};
const CHANGED = {
  language: 'ca',
  before: SPANISH,
  now: NOW,
  translation: PEOPLES,
  known: [],
} as const;
const edit = (find: string, replace: string, field = 'body') => ({
  edits: [{ find, replace, field }],
});

describe('updateTranslation (ADR-0009)', () => {
  it('changes what it’s told to and leaves every other word as people wrote it', async () => {
    const { ask, asked } = answering(
      edit('[una pausa](/pausa).', '[una pausa](/pausa).\n\nI [aviat](/urgencia).'),
    );
    expect(await updateTranslation(ask, CHANGED)).toEqual({
      texts: {
        title: PEOPLES.title,
        body: `${PEOPLES.body}\n\nI [aviat](/urgencia).`,
      },
      differs: false,
    });
    expect(asked[0]?.prompt).toContain('<spanish_before>');
    expect(asked[0]?.prompt).toContain('dita a la nostra manera');
  });

  it('puts a replacement in as it is, whatever signs it has', async () => {
    const { ask } = answering(edit('Demanem', "Demanem $& $1 $'"));
    const { texts } = await updateTranslation(ask, { ...CHANGED, now: SPANISH });
    expect(texts.body).toContain("Demanem $& $1 $', i molt,");
  });

  it('fills in what was empty', async () => {
    const { ask } = answering(edit('', 'Què demanem.', 'description'));
    const { texts } = await updateTranslation(ask, {
      ...CHANGED,
      now: { ...SPANISH, description: 'Qué pedimos.' },
    });
    expect(texts.description).toBe('Què demanem.');
  });

  it('asks once more for a replacement that isn’t there, or is there twice, and then gives up', async () => {
    const lost = edit('Pedimos', 'Demanem');
    const twice = edit('a', 'e');
    const { ask, asked } = answering(lost, twice);
    await expect(updateTranslation(ask, CHANGED)).rejects.toMatchObject({ key: 'unfit' });
    expect(asked[1]?.prompt).toContain('body: "Pedimos" is there 0 times, not once');
    expect(asked).toHaveLength(2);
  });

  it('says when the links aren’t the Spanish’s, unless whoever translated it had left one out already', async () => {
    const without = edit('[una pausa](/pausa).', 'una pausa. I aviat.');
    const { ask } = answering(without, without);
    expect(await updateTranslation(ask, CHANGED)).toMatchObject({ differs: true });
    const theirs = { ...PEOPLES, body: '# Un tractat\n\nDemanem una pausa.' };
    const once = answering(edit('una pausa.', 'una pausa. I [aviat](/urgencia).'));
    expect(await updateTranslation(once.ask, { ...CHANGED, translation: theirs })).toMatchObject({
      differs: false,
    });
    expect(once.asked).toHaveLength(1);
  });
});

describe('translateShort (ADR-0009)', () => {
  const text = (spanish: string, isMarkdown = false): ShortText => ({
    spanish,
    where: 'the menu',
    isMarkdown,
  });

  it('gives each text its own by its number, and none for one that is missing, made up or lost its link', async () => {
    const { ask, asked } = answering({
      translations: [
        { text: ' Riscos ', number: 1 },
        { text: '', number: 2 },
        { text: 'Llegeix-ho', number: 3 },
        { text: 'Això no hi era', number: 9 },
      ],
    });
    const texts = [text('Riesgos'), text('Únete'), text('[Léelo](/propuesta)', true)];
    expect(await translateShort(ask, { language: 'ca', texts, known: [] })).toEqual(
      new Map([['Riesgos', 'Riscos']]),
    );
    expect(asked[0]?.prompt).toContain('<text number="1" where="the menu">\nRiesgos\n</text>');
  });
});
