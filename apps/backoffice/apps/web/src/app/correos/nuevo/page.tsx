import type { Metadata } from 'next';

import { getTranslator } from '@backoffice/i18n/messages';
import Link from 'next/link';

import { isUnavailable } from '@/data';
import { getArrivalChannels, getSettings } from '@/onboarding/data';
import { filtersFromPage, mailingCriteria, pageQuery } from '@/onboarding/filters';
import { criteriaWords } from '@/onboarding/mailings/criteria';
import { MailingEditor } from '@/onboarding/mailings/MailingEditor';
import { mailingText } from '@/onboarding/mailings/text';
import * as onboarding from '@/onboarding/styles';
import { isAdmin } from '@/onboarding/text';
import { productName } from '@/product';
import { requireStaff } from '@/session';
import { AppShell } from '@/shell/AppShell';
import { getTeam } from '@/team/data';
import { Announcer } from '@/ui/Announcer';
import * as styles from '@/ui/styles';

const t = getTranslator();

export const metadata: Metadata = { title: t('mailings.new') };

/**
 * A new email to members (member emails spec §9), for whom Personas' filters in the address find: "Escribir un correo
 * a estas personas" opens it with the list's own; "Nuevo correo" in Correos with none. Its page opens once saved.
 */
const NewMailingPage = async ({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) => {
  const me = await requireStaff();
  if (!isAdmin(me)) {
    return (
      <AppShell me={me}>
        <h1 className={styles.h1}>{t('mailings.new')}</h1>
        <p className={styles.notice}>{t('mailings.adminOnly')}</p>
      </AppShell>
    );
  }
  const filters = filtersFromPage(await searchParams);
  const criteria = mailingCriteria(filters, me.user.id);
  const [settings, team, channels] = await Promise.all([
    getSettings(),
    getTeam(),
    getArrivalChannels(),
  ]);
  const fromName = (isUnavailable(settings) ? null : settings.mailingFromName) ?? productName();
  const words = criteriaWords(criteria, {
    t,
    team: isUnavailable(team) ? [] : team.staff,
    channels: isUnavailable(channels) ? [] : channels,
  });
  return (
    <AppShell me={me}>
      <Announcer>
        <p className={styles.text}>
          <Link href="/correos" className={styles.link}>
            {t('mailings.title')}
          </Link>
        </p>
        <h1 className={styles.h1}>{t('mailings.new')}</h1>
        <section className={onboarding.section} aria-labelledby="quien">
          <h2 id="quien" className={styles.h3}>
            {t('mailings.who')}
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
          <p>
            <Link href={`/personas${pageQuery(filters)}`} className={styles.link}>
              {t('mailings.whoChoose')}
            </Link>
          </p>
        </section>
        <MailingEditor
          mailing={null}
          criteria={criteria}
          defaultReplyTo={isUnavailable(settings) ? null : settings.mailingReplyTo}
          end={t('email.mailing.end', {
            sender: fromName,
            unsubscribe: t('mailings.previewLink'),
            privacy: t('mailings.previewPrivacy'),
          })}
          text={mailingText(t)}
        />
      </Announcer>
    </AppShell>
  );
};

export default NewMailingPage;
