/**
 * Emails to members (ADR-0007; member emails spec §5): the database's rules (migration mailings) said again for the
 * staff app, which shows a problem as it's typed; how one reads for a person, {nombre} filled in; and the end the app
 * adds to each, which the admin doesn't write. Shared by the staff app (the preview) and the API (what is sent).
 * Nothing here sends anything.
 */

import { namelessDraft } from './message-templates.js';

export const SUBJECT_MAX = 150;
export const BODY_MAX = 20_000;

/** The only placeholder an email takes, without its braces. */
export const MAILING_PLACEHOLDERS = ['nombre'] as const;

export type MailingProblem =
  /** A placeholder emails don't have, as written ("{name}"). */
  | { kind: 'unknown'; placeholder: string }
  /** A brace that opens or closes no placeholder. */
  | { kind: 'brace' }
  /** The version without a name names someone. */
  | { kind: 'namelessNames' }
  /** A version without a name for an email that names nobody. */
  | { kind: 'namelessUnneeded' }
  /** The subject has a brace or a line break. */
  | { kind: 'subject' };

const TOKEN = /\{[^{}\n]*\}/gu;

const blank = (text: string | null | undefined): boolean => (text ?? '').trim() === '';

/** What the database would refuse in an email, first to last; none when it may be saved. */
export const mailingProblems = (
  subject: string,
  body: string,
  bodyNameless: string | null | undefined,
): MailingProblem[] => {
  const problems: MailingProblem[] = [];
  if (/[{}\p{Cc}]/u.test(subject)) {
    problems.push({ kind: 'subject' });
  }
  const texts = blank(bodyNameless) ? [body] : [body, bodyNameless ?? ''];
  const unknown = new Set<string>();
  let stray = false;
  for (const text of texts) {
    for (const token of text.match(TOKEN) ?? []) {
      if (!(MAILING_PLACEHOLDERS as readonly string[]).includes(token.slice(1, -1))) {
        unknown.add(token);
      }
    }
    stray ||= /[{}]/u.test(text.replace(TOKEN, ''));
  }
  problems.push(...[...unknown].map((placeholder) => ({ kind: 'unknown' as const, placeholder })));
  if (stray) {
    problems.push({ kind: 'brace' });
  }
  if (body.includes('{nombre}')) {
    if (bodyNameless?.includes('{nombre}')) {
      problems.push({ kind: 'namelessNames' });
    }
  } else if (!blank(bodyNameless)) {
    problems.push({ kind: 'namelessUnneeded' });
  }
  return problems;
};

/**
 * The body as one person reads it: with a name, {nombre} filled in; without one, the version written for them, or
 * else the body with {nombre} taken out ("Hola, {nombre}:" reads "Hola:"), as Mensajes does (PLAN R76).
 */
export const fillMailing = (
  email: { body: string; bodyNameless: string | null },
  name: string | null | undefined,
): string => {
  const named = !blank(name);
  const text = named ? email.body : (email.bodyNameless ?? namelessDraft(email.body));
  return text.replaceAll('{nombre}', named ? (name ?? '').trim() : '');
};

/**
 * The email as it goes out: the body, then the signature separator and the end the app adds, which the admin doesn't
 * write (its words are packages/i18n's `email.mailing.end`, with the sender and the links filled in).
 */
export const composeMailing = (body: string, end: string): string =>
  `${body.trimEnd()}\n\n-- \n${end.trim()}\n`;

/** The forms app's addresses for one token: the page that asks, and the one-click post's target (RFC 8058). */
export const unsubscribeUrls = (
  formsOrigin: string,
  token: string,
): { page: string; oneClick: string } => {
  const t = encodeURIComponent(token);
  return { page: `${formsOrigin}/baja?t=${t}`, oneClick: `${formsOrigin}/baja/confirmar?t=${t}` };
};
