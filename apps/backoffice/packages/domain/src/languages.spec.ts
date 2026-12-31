import { describe, expect, it } from 'vitest';

import { languageOf, stillInOriginal, translationPath } from './languages.js';

describe('the language of an address (ADR-0005 of the repository)', () => {
  it('is the one it starts with, or Spanish', () => {
    expect(languageOf('/ca/proposta')).toBe('ca');
    expect(languageOf('/gl')).toBe('gl');
    expect(languageOf('/eu/arriskuak/lana')).toBe('eu');
    for (const path of ['/', '/propuesta', '/calendario', '/riesgos/ca', '/en/proposal']) {
      expect(languageOf(path), path).toBe('es');
    }
  });
});

describe('an address for a translation', () => {
  it('has its title’s words, under its section’s or its language alone', () => {
    expect(translationPath('ca', undefined, 'Per què fer una pausa?')).toBe(
      '/ca/per-que-fer-una-pausa',
    );
    expect(translationPath('ca', '/ca/riscos', 'L’ocupació')).toBe('/ca/riscos/l-ocupacio');
    expect(translationPath('eu', undefined, 'Arrisku existentziala')).toBe(
      '/eu/arrisku-existentziala',
    );
    // Nothing to say yet: it's completed as the title is.
    expect(translationPath('gl', undefined, '')).toBe('/gl/');
  });
});

describe('what is still in Spanish in a translation', () => {
  const original = [
    '# Los riesgos de la IA más avanzada',
    '',
    'Una IA muy capaz puede hacer cosas que nadie le pidió.',
    '',
    ':::recuadro{titulo="Qué es la superinteligencia y qué no es"}',
    '- El primer punto es que nadie sabe controlarla.',
    ':::',
    '',
    '[AI 2027](https://ai-2027.com)',
  ].join('\n');

  it('is each piece nobody has changed, whatever its marks', () => {
    expect(stillInOriginal(original, original)).toEqual([
      'Los riesgos de la IA más avanzada',
      'Una IA muy capaz puede hacer cosas que nadie le pidió.',
      'El primer punto es que nadie sabe controlarla.',
    ]);
    expect(
      stillInOriginal(
        original,
        '## Els riscos\n\n* El primer punto es que nadie sabe controlarla.',
      ),
    ).toEqual(['El primer punto es que nadie sabe controlarla.']);
  });

  it('isn’t what is short enough to be a name, nor what was translated', () => {
    expect(
      stillInOriginal(original, 'Una IA molt capaç.\n\n[AI 2027](https://ai-2027.com)'),
    ).toEqual([]);
  });
});
