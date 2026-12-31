import { describe, expect, it } from 'vitest';

import type { TextUnit } from './types';

import {
  type Edits,
  stillEdited,
  textGroups,
  textsDone,
  textsToSend,
  valueOf,
  withEdit,
  withTranslations,
} from './short-texts';

const unit = (texts: string[], more: Partial<TextUnit> = {}): TextUnit => ({
  place: 'menu',
  block: null,
  image: null,
  onSite: true,
  texts,
  ...more,
});
const said = (spanish: string, draft: string | null, shown: string | null = null) => ({
  spanish,
  draft,
  shown,
});
const row = (spanish: string, draft: string | null, shown: string | null = null) => ({
  ...said(spanish, draft, shown),
  earlier: undefined,
});
const none: Edits = new Map();

describe('what there is to translate', () => {
  it('is every text with its translation, and for one that changed, what it was', () => {
    const before = 'Conoce los riesgos de la IA';
    const groups = textGroups({
      units: [unit(['Dona', 'Conoce todos los riesgos de la IA', 'Actúa'])],
      translations: [said('Dona', 'Fes una donació'), said(before, 'Coneix els riscos', 'Coneix')],
    });
    expect(groups.map(({ rows }) => rows)).toEqual([
      [
        row('Dona', 'Fes una donació'),
        {
          ...row('Conoce todos los riesgos de la IA', null),
          earlier: { spanish: before, text: 'Coneix els riscos' },
        },
        row('Actúa', null),
      ],
    ]);
  });

  it('is counted by what the site has now and says already', () => {
    const units = [unit(['Dona', 'Actúa', 'Riesgos']), unit(['Por venir'], { onSite: false })];
    const translations = [
      said('Dona', 'Fes una donació', 'Dona'),
      said('Actúa', 'Actua'),
      said('Por venir', 'Per venir', 'Per venir'),
      said('Otra cosa', 'Una altra', 'Una altra'),
    ];
    expect(textsDone({ units, translations })).toEqual({ done: 1, total: 3 });
  });
});

describe('what is written in it', () => {
  const [dona, actua] = [row('Dona', 'Dona'), row('Actúa', null)];

  it('is what was saved until something else is written, with what it was when that began', () => {
    const edits = withEdit(withEdit(none, dona, 'Fes'), dona, 'Fes una donació');
    expect([valueOf(dona, none), valueOf(actua, none)]).toEqual(['Dona', '']);
    expect(valueOf(dona, edits)).toBe('Fes una donació');
    // Someone else's was read meanwhile: it's told what it had begun from.
    expect(textsToSend([{ ...dona, draft: 'Una altra' }], edits, false)).toEqual([
      { spanish: 'Dona', text: 'Fes una donació', was: 'Dona' },
    ]);
  });

  it('is sent without the space around it, and only what has changed', () => {
    const edits = withEdit(withEdit(none, actua, ' Actua '), dona, 'Dona ');
    expect(textsToSend([dona, actua], edits, false)).toEqual([
      { spanish: 'Actúa', text: 'Actua', was: '' },
    ]);
    // Once it's saved and read again, there's nothing left to save.
    expect([...stillEdited(edits, [dona, row('Actúa', 'Actua')])]).toEqual([]);
    expect([...stillEdited(edits, [dona, actua]).keys()]).toEqual(['Actúa']);
  });

  it('takes what «Traducir con IA» gives only where it’s still empty', () => {
    const edits = withEdit(none, actua, 'Fes alguna cosa');
    const riesgos = row('Riesgos', null);
    const given = new Map([
      ['Dona', 'Fes un donatiu'],
      ['Actúa', 'Actua'],
      ['Riesgos', 'Riscos'],
      ['Otra', 'Altra'],
    ]);
    const after = withTranslations(edits, [dona, actua, riesgos], given);
    expect([dona, actua, riesgos].map((one) => valueOf(one, after))).toEqual([
      'Dona',
      'Fes alguna cosa',
      'Riscos',
    ]);
    expect(after.has('Otra')).toBe(false);
  });

  it('is published with all that was only saved, and taken off where it’s empty', () => {
    const rows = [
      row('Dona', 'Dona', 'Dona'),
      row('Actúa', 'Actua'),
      row('Riesgos', null, 'Riscos'),
    ];
    expect(textsToSend(rows, none, true)).toEqual([
      { spanish: 'Actúa', text: 'Actua', was: 'Actua' },
      { spanish: 'Riesgos', text: '', was: '' },
    ]);
  });
});
