import { describe, expect, it } from 'vitest';

import { composeMailing, fillMailing, mailingProblems, unsubscribeUrls } from './member-emails.js';

describe('an email’s problems, as the database would refuse them', () => {
  it('takes {nombre} alone, and says what else is wrong', () => {
    expect(mailingProblems('Reunión', 'Hola, {nombre}: te esperamos.', null)).toEqual([]);
    expect(mailingProblems('Reunión', 'Hola, {name}. Y {otro}.', null)).toEqual([
      { kind: 'unknown', placeholder: '{name}' },
      { kind: 'unknown', placeholder: '{otro}' },
    ]);
    expect(mailingProblems('Reunión', 'Hola {', null)).toEqual([{ kind: 'brace' }]);
  });

  it('takes a version without a name only for an email that names someone, and never naming them', () => {
    expect(mailingProblems('R', 'Hola, {nombre}.', 'Hola.')).toEqual([]);
    expect(mailingProblems('R', 'Hola, {nombre}.', 'Hola, {nombre}.')).toEqual([
      { kind: 'namelessNames' },
    ]);
    expect(mailingProblems('R', 'Hola.', 'Hola.')).toEqual([{ kind: 'namelessUnneeded' }]);
    expect(mailingProblems('R', 'Hola.', '  ')).toEqual([]);
  });

  it('refuses a subject with a brace or a line break', () => {
    expect(mailingProblems('Hola, {nombre}', 'Hola.', null)).toEqual([{ kind: 'subject' }]);
    expect(mailingProblems('Dos\nlíneas', 'Hola.', null)).toEqual([{ kind: 'subject' }]);
  });
});

describe('an email as one person reads it', () => {
  const email = { body: 'Hola, {nombre}: te esperamos el jueves.', bodyNameless: null };

  it('greets them by name', () => {
    expect(fillMailing(email, ' Ana ')).toBe('Hola, Ana: te esperamos el jueves.');
  });

  it('without a name, reads the version written for them, or takes {nombre} out', () => {
    expect(fillMailing({ ...email, bodyNameless: 'Hola: te esperamos.' }, null)).toBe(
      'Hola: te esperamos.',
    );
    expect(fillMailing(email, '')).toBe('Hola: te esperamos el jueves.');
  });

  it('ends with the separator and the end the app adds', () => {
    expect(composeMailing('Hola.\n\n', '  Baja: https://unete.example.org/baja?t=abc\n')).toBe(
      'Hola.\n\n-- \nBaja: https://unete.example.org/baja?t=abc\n',
    );
  });

  it('points the link and the one-click post at the forms app, with the token escaped', () => {
    expect(unsubscribeUrls('https://unete.example.org', 'a-b_c')).toEqual({
      page: 'https://unete.example.org/baja?t=a-b_c',
      oneClick: 'https://unete.example.org/baja/confirmar?t=a-b_c',
    });
  });
});
