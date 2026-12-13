import { composeMailing, fillMailing, unsubscribeUrls } from '@backoffice/domain/member-emails';
import { getTranslator } from '@backoffice/i18n/messages';

import type { Mailer, MailMessage } from './mailer.js';

/** What sending an email to members needs (member emails spec §5, §11). */
export interface MailingSending {
  /** The member emails' sender: MAILING_SMTP_URL and MAILING_FROM, else the backoffice's one. */
  mailer: Mailer;
  /** The display name when Ajustes sets none: the product's. */
  productName: string;
  /** The forms app's origin (CENSUS_URL): where the unsubscribe page and the privacy notice are. */
  formsOrigin: string;
  /** MAILING_DAILY_LIMIT: member emails in any 24 hours. */
  dailyLimit: number;
}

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
  fromName: string;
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
    sender: letter.fromName,
    unsubscribe: urls.page,
    privacy: `${letter.formsOrigin}/privacidad`,
  });
  return {
    to: letter.to,
    subject: letter.test
      ? t('email.mailing.testSubject', { subject: letter.subject })
      : letter.subject,
    text: composeMailing(fillMailing(letter, letter.name), end),
    fromName: letter.fromName,
    replyTo: letter.replyTo ?? undefined,
    unsubscribeUrl: urls.oneClick,
  };
};
