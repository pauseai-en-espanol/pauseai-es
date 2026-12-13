import type { Metadata } from 'next';

import { getTranslator } from '@backoffice/i18n/messages';
import Link from 'next/link';

import { isUnavailable } from '@/data';
import { formatInstant } from '@/onboarding/format';
import { progressOf } from '@/onboarding/mailings/criteria';
import { getMailings } from '@/onboarding/mailings/data';
import { isAdmin } from '@/onboarding/text';
import { requireStaff } from '@/session';
import { AppShell } from '@/shell/AppShell';
import * as styles from '@/ui/styles';

const t = getTranslator();

export const metadata: Metadata = { title: t('mailings.title') };

/**
 * Correos (member emails spec §9): every email to members, newest first, with its state in words and how far it went.
 * Admins alone (D27); anyone else learns who writes them.
 */
const MailingsPage = async () => {
  const me = await requireStaff();
  if (!isAdmin(me)) {
    return (
      <AppShell me={me}>
        <h1 className={styles.h1}>{t('mailings.title')}</h1>
        <p className={styles.notice}>{t('mailings.adminOnly')}</p>
      </AppShell>
    );
  }
  const list = await getMailings();
  if (isUnavailable(list)) {
    return (
      <AppShell me={me}>
        <h1 className={styles.h1}>{t('mailings.title')}</h1>
        <p className={styles.notice}>{t('web.unavailable.body')}</p>
      </AppShell>
    );
  }
  return (
    <AppShell me={me}>
      <h1 className={styles.h1}>{t('mailings.title')}</h1>
      <p className={styles.text}>{t('mailings.intro')}</p>
      {list.sending === null ? (
        <p className={styles.notice}>{t('mailings.notConfigured')}</p>
      ) : null}
      <p className={styles.rowActions}>
        <Link href="/correos/nuevo" className={styles.button}>
          {t('mailings.new')}
        </Link>
      </p>
      {list.mailings.length === 0 ? (
        <p className={styles.text}>{t('mailings.empty')}</p>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">{t('mailings.columns.subject')}</th>
                <th scope="col">{t('mailings.columns.state')}</th>
                <th scope="col">{t('mailings.columns.who')}</th>
                <th scope="col">{t('mailings.columns.progress')}</th>
              </tr>
            </thead>
            <tbody>
              {list.mailings.map((mailing) => (
                <tr key={mailing.id}>
                  <td>
                    <Link href={`/correos/${mailing.id}`} className={styles.link}>
                      {mailing.subject}
                    </Link>
                  </td>
                  <td>
                    {t(`mailings.state.${mailing.status}`)}
                    {mailing.sentAt ? ` · ${formatInstant(mailing.sentAt)}` : ''}
                  </td>
                  <td>{mailing.createdBy ?? '—'}</td>
                  <td>{progressOf(t, mailing)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AppShell>
  );
};

export default MailingsPage;
