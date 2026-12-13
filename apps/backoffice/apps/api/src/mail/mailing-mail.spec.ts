import { describe, expect, it } from 'vitest';

import { mailingFrom, mailingMessage } from './mailing-mail.js';

// Fictional names only (CLAUDE.md).
const letter = {
  to: 'ana@ejemplo.test',
  subject: 'Reunión de bienvenida',
  body: 'Hola, {nombre}: os esperamos.',
  bodyNameless: null,
  name: 'Ana Ejemplo',
  replyTo: null,
  token: 'un-token-de-ejemplo',
  community: 'Asociación de Ejemplo',
  sender: 'Berta Ejemplo',
  formsOrigin: 'https://unete.ejemplo.test',
};

describe('who an email to members comes from (PLAN R103)', () => {
  it('is whoever pressed send, through the association', () => {
    expect(mailingFrom('Berta Ejemplo', 'Asociación de Ejemplo')).toBe(
      'Berta Ejemplo vía Asociación de Ejemplo',
    );
    expect(mailingFrom(' Berta Ejemplo ', 'Asociación de Ejemplo')).toBe(
      'Berta Ejemplo vía Asociación de Ejemplo',
    );
  });

  it('is the association alone when nobody is named', () => {
    expect(mailingFrom(null, 'Asociación de Ejemplo')).toBe('Asociación de Ejemplo');
    expect(mailingFrom(' ', 'Asociación de Ejemplo')).toBe('Asociación de Ejemplo');
  });

  it('names the association, never the person, in the end', () => {
    const message = mailingMessage(letter);
    expect(message.fromName).toBe('Berta Ejemplo vía Asociación de Ejemplo');
    expect(message.text).toContain('formas parte de la comunidad de Asociación de Ejemplo.');
    expect(message.text).not.toContain('comunidad de Berta Ejemplo');
  });
});
