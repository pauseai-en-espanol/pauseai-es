import { describe, expect, it } from 'vitest';

import {
  bySendOrder,
  checkProse,
  countWords,
  fieldsIn,
  type LetterContact,
  mailtoLink,
  merge,
  renderLetter,
  salutation,
} from './outreach.js';

describe('salutation', () => {
  it('greets a person neutrally, never guessing from their name', () => {
    expect(salutation({ org: 'Org', personName: 'Berta Ejemplo' })).toBe(
      'Estimado/a Berta Ejemplo:',
    );
    expect(salutation({ org: null, personName: ' Berta Ejemplo ' })).toBe(
      'Estimado/a Berta Ejemplo:',
    );
  });

  it('greets an inbox as its organisation, and nobody when there is neither', () => {
    expect(salutation({ org: 'Sindicato Ejemplo', personName: ' ' })).toBe(
      'Estimadas compañeras y compañeros de Sindicato Ejemplo:',
    );
    expect(salutation({ org: null, personName: null })).toBeNull();
    expect(salutation({ org: ' ', personName: ' ' })).toBeNull();
  });
});

describe('merge', () => {
  it('fills in fields and reports, rather than blanks, the unknown or empty ones', () => {
    expect(
      merge('{{saludo}} {{ org }} {{otro}} {{role}}', { saludo: 'Hola', org: 'Org', role: ' ' }),
    ).toEqual({
      output: 'Hola Org {{otro}} {{role}}',
      missing: ['otro', 'role'],
    });
    // Nothing from the object's prototype.
    expect(merge('{{constructor}}', {}).missing).toEqual(['constructor']);
    expect(fieldsIn('{{a}} {{b}} {{a}}')).toEqual(['a', 'b']);
    expect(countWords('  una  dos\ntres ')).toBe(3);
  });
});

describe('checkProse', () => {
  it('fails on a dash and warns on filler, with the words around it', () => {
    const issues = checkProse('Una frase — con raya. Cabe señalar algo; y otra – con guion.');
    expect(issues.map(({ rule, fatal }) => ({ rule, fatal }))).toEqual([
      { rule: 'emDash', fatal: true },
      { rule: 'enDash', fatal: true },
      { rule: 'phrase', fatal: false },
    ]);
    expect(issues[2]?.found).toBe('Cabe señalar');
    expect(checkProse('Un texto\n\nlimpio, con comas: y punto.')).toEqual([]);
  });
});

describe('bySendOrder', () => {
  it('puts priority first, unprioritised last, then id', () => {
    const targets = [
      { id: 'd' },
      { id: 'c', priority: 2 },
      { id: 'b' },
      { id: 'a', priority: 1 },
      { id: 'e', priority: null },
    ];
    expect([...targets].sort(bySendOrder).map((t) => t.id)).toEqual(['a', 'c', 'b', 'd', 'e']);
  });
});

const berta: LetterContact = {
  org: 'Asociación Ejemplo',
  personName: 'Berta Ejemplo',
  role: 'Presidencia',
};
const template = {
  subject: 'Para {{org}}',
  body: '{{saludo}}\n\nUn párrafo con una cifra de ejemplo.\n\n{{firma}}',
  maxWords: 12,
  sources: ['https://ejemplo.test/carta'],
};

describe('renderLetter', () => {
  it('writes the campaign’s one letter, with its sources and what to look at', () => {
    const letter = renderLetter({ template, contact: berta, signature: 'Firma' });
    expect(letter).toEqual({
      ok: true,
      subject: 'Para Asociación Ejemplo',
      body: 'Estimado/a Berta Ejemplo:\n\nUn párrafo con una cifra de ejemplo.\n\nFirma',
      words: 11,
      sources: ['https://ejemplo.test/carta'],
      warnings: [],
    });
    const long = renderLetter({
      template: { ...template, maxWords: 5 },
      contact: berta,
      signature: 'Firma',
    });
    expect(long.ok && long.warnings).toEqual([{ kind: 'long', words: 11, maxWords: 5 }]);
  });

  it('refuses, with every reason: a field it can’t fill, a dash', () => {
    const letter = renderLetter({
      template: { ...template, body: '{{saludo}} {{sector}} {{firma}}' },
      contact: berta,
      signature: 'Firma — Equipo',
    });
    expect(letter).toEqual({
      ok: false,
      problems: [
        { kind: 'unresolved', fields: ['sector'] },
        { kind: 'prose', issue: expect.objectContaining({ rule: 'emDash' }) },
      ],
    });
  });

  it('writes to someone at no organisation, unless the letter names one', () => {
    const alone = { ...berta, org: null };
    const letter = renderLetter({
      template: { ...template, subject: 'Una carta de ejemplo' },
      contact: alone,
      signature: 'Firma',
    });
    expect(letter.ok && letter.body).toBe(
      'Estimado/a Berta Ejemplo:\n\nUn párrafo con una cifra de ejemplo.\n\nFirma',
    );
    expect(renderLetter({ template, contact: alone, signature: 'Firma' })).toEqual({
      ok: false,
      problems: [{ kind: 'unresolved', fields: ['org'] }],
    });
    expect(
      renderLetter({
        template: { ...template, subject: 'Hola', body: '{{saludo}} {{firma}}' },
        contact: { ...alone, personName: null },
        signature: 'Firma',
      }),
    ).toEqual({ ok: false, problems: [{ kind: 'unresolved', fields: ['saludo'] }] });
  });

  it('says when the campaign has no letter yet', () => {
    expect(renderLetter({ template: undefined, contact: berta, signature: 'Firma' })).toEqual({
      ok: false,
      problems: [{ kind: 'noTemplate' }],
    });
  });
});

describe('mailtoLink', () => {
  it('escapes everything and writes line breaks as CRLF', () => {
    expect(
      mailtoLink({
        to: ['berta@ejemplo.test', 'a&b@ejemplo.test'],
        cc: ['info@ejemplo.test'],
        subject: 'Hola & adiós?',
        body: 'Línea uno\nLínea dos',
      }),
    ).toBe(
      'mailto:berta@ejemplo.test,a%26b@ejemplo.test?cc=info@ejemplo.test&subject=Hola%20%26%20adi%C3%B3s%3F' +
        '&body=L%C3%ADnea%20uno%0D%0AL%C3%ADnea%20dos',
    );
    expect(mailtoLink({ to: ['berta@ejemplo.test'], subject: 'S', body: 'B' })).toBe(
      'mailto:berta@ejemplo.test?subject=S&body=B',
    );
  });
});
