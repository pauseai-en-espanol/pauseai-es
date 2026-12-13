import { composeMailing, fillMailing, unsubscribeUrls } from '@backoffice/domain/member-emails';
import { getTranslator } from '@backoffice/i18n/messages';

import type { Mailer, MailMessage } from './mailer.js';

/** What sending an email to members needs (member emails spec §5, §11). */
export interface MailingSending {
  /** The member emails' sender: MAILING_SMTP_URL and MAILING_FROM, else the backoffice's one. */
  mailer: Mailer;
  /** The association's name, as emails say it (MAILING_FROM_NAME, else the product's; PLAN R103). */
  productName: string;
  /** The forms app's origin (CENSUS_URL): where the unsubscribe page and the privacy notice are. */
  formsOrigin: string;
  /** MAILING_DAILY_LIMIT: member emails in any 24 hours. */
  dailyLimit: number;
}

/** "Ana Ejemplo vía PauseAI España": who pressed send, through the association; the association alone without them. */
export const mailingFrom = (sender: string | null, community: string): string =>
  sender?.trim()
    ? getTranslator()('email.mailing.from', { sender: sender.trim(), community })
    : community;

export interface MailingLetter {
  to: string;
  subject: string;
  body: string;
  bodyNameless: string | null;
  /** The name to greet them by; none for someone saved without one. */
  name: string | null;
  replyTo: string | null;
  /** The row's unsubscribe token, whose hash the row keeps. */
  token: string;
  /** The association's name: the end says "la comunidad de {community}". */
  community: string;
  /** Who pressed send, by their display name: "{sender} vía {community}" (PLAN R103); none: the association alone. */
  sender: string | null;
  formsOrigin: string;
  /** The admin's test: its subject says so. */
  test?: boolean;
}

/**
 * One email as it goes out: the body filled in for its person, the end the app adds (why they get it, the link that
 * says no, the privacy notice), and RFC 8058's one-click unsubscribe headers. Plain text: nothing is tracked.
 */
export const mailingMessage = (letter: MailingLetter): MailMessage => {
  const t = getTranslator();
  const urls = unsubscribeUrls(letter.formsOrigin, letter.token);
  const end = t('email.mailing.end', {
    sender: letter.community,
    unsubscribe: urls.page,
    privacy: `${letter.formsOrigin}/privacidad`,
  });
  return {
    to: letter.to,
    subject: letter.test
      ? t('email.mailing.testSubject', { subject: letter.subject })
      : letter.subject,
    text: composeMailing(fillMailing(letter, letter.name), end),
    fromName: mailingFrom(letter.sender, letter.community),
    replyTo: letter.replyTo ?? undefined,
    unsubscribeUrl: urls.oneClick,
  };
};
