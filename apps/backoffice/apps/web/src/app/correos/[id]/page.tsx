import type { Metadata } from 'next';

import { getTranslator } from '@backoffice/i18n/messages';
import Link from 'next/link';

import type { Mailing, Recipient } from '@/onboarding/mailings/types';

import { isUnavailable } from '@/data';
import { getArrivalChannels, getSettings } from '@/onboarding/data';
import { filtersOfCriteria, pageQuery } from '@/onboarding/filters';
import { formatInstant } from '@/onboarding/format';
import { criteriaWords, progressOf } from '@/onboarding/mailings/criteria';
import { getAudience, getMailing, getMailingFrom, getRecipients } from '@/onboarding/mailings/data';
import { DraftActions, StopSending } from '@/onboarding/mailings/MailingActions';
import { MailingEditor } from '@/onboarding/mailings/MailingEditor';
import { mailingText } from '@/onboarding/mailings/text';
import * as messages from '@/onboarding/messages/styles';
import { personName } from '@/onboarding/names';
import * as onboarding from '@/onboarding/styles';
import { isAdmin } from '@/onboarding/text';
import { productName } from '@/product';
import { requireStaff } from '@/session';
import { AppShell } from '@/shell/AppShell';
import { getTeam } from '@/team/data';
import { Announcer } from '@/ui/Announcer';
import * as styles from '@/ui/styles';

const t = getTranslator();

export const metadata: Metadata = { title: t('mailings.title') };

/** A page's query with one more parameter. */
const withParam = (query: string, name: string, value: string): string =>
  `${query}${query ? '&' : '?'}${name}=${encodeURIComponent(value)}`;

/** A recipient's state in words; one still queued of a stopped email "No enviado: se detuvo". */
const recipientState = (recipient: Recipient, mailing: Mailing): string => {
  switch (recipient.status) {
    case 'sent':
      return t('mailings.recipient.sent', {
        date: recipient.sentAt ? formatInstant(recipient.sentAt) : '—',
      });
    case 'skipped':
      return t('mailings.recipient.skipped', {
        reason: recipient.reason ? t(`mailings.reason.${recipient.reason}`) : '—',
      });
    case 'queued':
      return mailing.status === 'stopped'
        ? t('mailings.recipient.stopped')
        : t('mailings.recipient.queued');
    default:
      return t(`mailings.recipient.${recipient.status}`);
  }
};

/**
 * One email to members (member emails spec §9). A draft: what it says, who it would reach now and who not and why,
 * a test, the press, and deleting it; who it's for is chosen in Personas. Sent: what went, by whom and when, how far
 * it got, to whom by name, and "Detener" while it's going. Admins alone (D27).
 */
const MailingPage = async ({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) => {
  const me = await requireStaff();
  if (!isAdmin(me)) {
    return (
      <AppShell me={me}>
        <h1 className={styles.h1}>{t('mailings.title')}</h1>
        <p className={styles.notice}>{t('mailings.adminOnly')}</p>
      </AppShell>
    );
  }
  const { id } = await params;
  const query = await searchParams;
  const cursor = typeof query.mas === 'string' ? query.mas : undefined;
  const [mailing, team, channels, settings, from] = await Promise.all([
    getMailing(id),
    getTeam(),
    getArrivalChannels(),
    getSettings(),
    getMailingFrom(),
  ]);
  if (isUnavailable(mailing)) {
    return (
      <AppShell me={me}>
        <h1 className={styles.h1}>{t('mailings.title')}</h1>
        <p className={styles.notice}>{t('web.unavailable.body')}</p>
      </AppShell>
    );
  }
  const text = mailingText(t);
  const words = criteriaWords(mailing.criteria, {
    t,
    team: isUnavailable(team) ? [] : team.staff,
    channels: isUnavailable(channels) ? [] : channels,
  });
  const back = (
    <p className={styles.text}>
      <Link href="/correos" className={styles.link}>
        {t('mailings.title')}
      </Link>
    </p>
  );
  const who = (change: boolean) => (
    <section className={onboarding.section} aria-labelledby="quien">
      <h2 id="quien" className={styles.h3}>
        {change ? t('mailings.who') : t('mailings.criteria')}
      </h2>
      {words.length === 0 ? (
        <p className={styles.text}>{t('mailings.whoNone')}</p>
      ) : (
        <ul className={onboarding.personList}>
          {words.map((word) => (
            <li key={word}>{word}</li>
          ))}
        </ul>
      )}
      <p className={styles.hint}>{t('mailings.whoHint')}</p>
      {change ? (
        <p>
          <Link
            href={`/personas${withParam(pageQuery(filtersOfCriteria(mailing.criteria)), 'para-correo', mailing.id)}`}
            className={styles.link}
          >
            {t('mailings.whoChange')}
          </Link>
        </p>
      ) : null}
    </section>
  );

  if (mailing.status === 'draft') {
    const audience = await getAudience(mailing.id, cursor);
    // The end names the association; the page says who the email comes from (PLAN R103).
    const community = isUnavailable(from) ? productName() : from.community;
    const list = isUnavailable(audience) ? undefined : audience;
    const leftOut = list
      ? (
          [
            ['erased', list.leftOut.erased],
            ['left', list.leftOut.left],
            ['discarded', list.leftOut.discarded],
            ['refused', list.leftOut.refused],
            ['noEmail', list.leftOut.noEmail],
          ] as const
        ).filter(([, count]) => count > 0)
      : [];
    const noEmailHref = `/personas${pageQuery({
      ...filtersOfCriteria(mailing.criteria),
      email: 'none',
    })}`;
    return (
      <AppShell me={me}>
        <Announcer>
          {back}
          <h1 className={styles.h1}>{mailing.subject}</h1>
          <p className={styles.text}>{t('mailings.state.draft')}</p>
          {isUnavailable(from) ? null : (
            <p className={styles.hint}>
              {t('mailings.from', { from: from.from })} {t('mailings.fromHint')}
            </p>
          )}
          <MailingEditor
            mailing={mailing}
            criteria={mailing.criteria}
            defaultReplyTo={isUnavailable(settings) ? null : settings.mailingReplyTo}
            end={t('email.mailing.end', {
              sender: community,
              unsubscribe: t('mailings.previewLink'),
              privacy: t('mailings.previewPrivacy'),
            })}
            text={text}
          />
          {who(true)}
          <section className={onboarding.section} aria-labelledby="alcance">
            <h2 id="alcance" className={styles.h3}>
              {t('mailings.peopleLabel')}
            </h2>
            {list === undefined ? (
              <p className={styles.notice}>{t('web.unavailable.body')}</p>
            ) : (
              <>
                <p className={styles.text}>
                  {list.tooMany
                    ? t('mailings.tooMany')
                    : list.count === 0
                      ? t('mailings.nobody')
                      : t('mailings.count', { count: list.count })}
                </p>
                {list.days > 1 && list.count > 0 && list.dailyLimit !== null ? (
                  <p className={styles.hint}>
                    {t('mailings.days', { days: list.days, limit: list.dailyLimit })}
                  </p>
                ) : null}
                {leftOut.length > 0 || list.unknownArrival > 0 ? (
                  <div>
                    <p className={styles.label}>{t('mailings.leftOutTitle')}</p>
                    <ul className={onboarding.personList}>
                      {leftOut.map(([reason, count]) => (
                        <li key={reason}>
                          {t(`mailings.leftOut.${reason}`, { count })}
                          {reason === 'noEmail' ? (
                            <>
                              {' · '}
                              <Link href={noEmailHref} className={styles.link}>
                                {t('mailings.noEmailLink')}
                              </Link>
                            </>
                          ) : null}
                        </li>
                      ))}
                      {list.unknownArrival > 0 ? (
                        <li>{t('mailings.unknownArrival', { count: list.unknownArrival })}</li>
                      ) : null}
                    </ul>
                  </div>
                ) : null}
                {list.people.length > 0 ? (
                  <ul className={onboarding.personList} aria-label={t('mailings.peopleLabel')}>
                    {list.people.map((person) => (
                      <li key={person.id}>
                        <Link href={`/personas/${person.id}`} className={styles.link}>
                          {personName(person.name, t('people.noName'))}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
                {list.next ? (
                  <p>
                    <Link
                      href={`/correos/${mailing.id}?mas=${encodeURIComponent(list.next)}`}
                      className={styles.link}
                    >
                      {t('mailings.more')}
                    </Link>
                  </p>
                ) : null}
                <DraftActions
                  id={mailing.id}
                  count={list.tooMany ? 0 : list.count}
                  canSend={!list.tooMany && list.count > 0}
                  sendLabel={t('mailings.send', { count: list.count })}
                  sendQuestion={t('mailings.sendQuestion', {
                    subject: mailing.subject,
                    count: list.count,
                  })}
                  text={text}
                />
              </>
            )}
          </section>
        </Announcer>
      </AppShell>
    );
  }

  const recipients = await getRecipients(mailing.id, cursor);
  return (
    <AppShell me={me}>
      <Announcer>
        {back}
        <h1 className={styles.h1}>{mailing.subject}</h1>
        <p className={styles.text}>
          {t(`mailings.state.${mailing.status}`)} · {progressOf(t, mailing)}
        </p>
        {mailing.sentAt ? (
          <p className={styles.text}>
            {t('mailings.sentBy', {
              name: mailing.sentBy ?? t('timeline.someone'),
              date: formatInstant(mailing.sentAt),
            })}
          </p>
        ) : null}
        {mailing.stoppedAt ? (
          <p className={styles.text}>
            {mailing.stoppedBy
              ? t('mailings.stoppedBy', {
                  name: mailing.stoppedBy,
                  date: formatInstant(mailing.stoppedAt),
                })
              : t('mailings.stoppedByRules', { date: formatInstant(mailing.stoppedAt) })}
          </p>
        ) : null}
        {mailing.status === 'sending' ? <StopSending id={mailing.id} text={text} /> : null}
        <section className={onboarding.section} aria-labelledby="enviado">
          <h2 id="enviado" className={styles.h3}>
            {t('mailings.what')}
          </h2>
          <div className={messages.message}>
            {mailing.body}
            {mailing.bodyNameless
              ? `\n\n— ${t('mailings.bodyNameless')}:\n${mailing.bodyNameless}`
              : ''}
          </div>
          {mailing.replyTo ? (
            <p className={styles.hint}>
              {t('mailings.replyTo')}: {mailing.replyTo}
            </p>
          ) : null}
        </section>
        {who(false)}
        <section className={onboarding.section} aria-labelledby="a-quien">
          <h2 id="a-quien" className={styles.h3}>
            {t('mailings.recipients')}
          </h2>
          {isUnavailable(recipients) ? (
            <p className={styles.notice}>{t('web.unavailable.body')}</p>
          ) : (
            <>
              <ul className={onboarding.personList}>
                {recipients.recipients.map((recipient) => (
                  <li key={recipient.person.id}>
                    <Link href={`/personas/${recipient.person.id}`} className={styles.link}>
                      {personName(recipient.person.name, t('people.noName'))}
                    </Link>
                    {': '}
                    {recipientState(recipient, mailing)}
                  </li>
                ))}
              </ul>
              {recipients.next ? (
                <p>
                  <Link
                    href={`/correos/${mailing.id}?mas=${encodeURIComponent(recipients.next)}`}
                    className={styles.link}
                  >
                    {t('mailings.more')}
                  </Link>
                </p>
              ) : null}
            </>
          )}
        </section>
      </Announcer>
    </AppShell>
  );
};

export default MailingPage;
