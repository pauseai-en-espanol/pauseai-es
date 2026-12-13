'use client';

import { send } from '@/write';

/** Correos' calls to the API from the browser (member emails spec §8), through write.ts. */

export interface MailingFields {
  subject: string;
  body: string;
  bodyNameless: string | null;
  replyTo: string | null;
}

/** A new draft, for whom `criteria` finds. */
export const createMailing = (fields: MailingFields & { criteria: Record<string, unknown> }) =>
  send('POST', '/api/mailings', fields);

export const updateMailing = (
  id: string,
  change: Partial<MailingFields> & { criteria?: Record<string, unknown> },
) => send('PATCH', `/api/mailings/${encodeURIComponent(id)}`, change);

export const deleteMailing = (id: string) =>
  send('DELETE', `/api/mailings/${encodeURIComponent(id)}`);

/** To the admin's own address, marked as a test. */
export const testMailing = (id: string) =>
  send('POST', `/api/mailings/${encodeURIComponent(id)}/test`);

/** The press: the number the admin saw, which the API checks again. */
export const sendMailing = (id: string, expected: number) =>
  send('POST', `/api/mailings/${encodeURIComponent(id)}/send`, { expected });

export const stopMailing = (id: string) =>
  send('POST', `/api/mailings/${encodeURIComponent(id)}/stop`);

/** A person's answer to email, recorded at their request (member emails spec §7). */
export const setEmailAnswer = (personId: string, granted: boolean) =>
  send('POST', `/api/people/${encodeURIComponent(personId)}/email-answer`, { granted });

/** Ajustes' sender and Reply-To for these emails (member emails spec §5); blank is none. */
export const saveMailingSettings = (fields: {
  mailingFromName: string | null;
  mailingReplyTo: string | null;
}) => send('PATCH', '/api/settings', fields);
