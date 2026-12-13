import type { Metadata } from 'next';

import { getTranslator } from '@backoffice/i18n/messages';
import { connection } from 'next/server';

import * as styles from '@/ui/styles';
import { isUnsubscribeToken } from '@/unsubscribe';

const t = getTranslator();

export const metadata: Metadata = { title: t('unsubscribe.title'), robots: { index: false } };

/**
 * The link at the end of an email to members (member emails spec §7): it asks, and only the button says no, since
 * mail scanners open links on their own. Neither page says who the person is.
 */
const UnsubscribePage = async ({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) => {
  await connection();
  const { t: token, error } = await searchParams;
  return (
    <main className={styles.narrow}>
      <h1 className={styles.h1}>{t('unsubscribe.title')}</h1>
      {typeof token === 'string' && isUnsubscribeToken(token) ? (
        <form method="post" action="/baja/confirmar" className={styles.form}>
          {error === undefined ? null : (
            <p className={styles.alert} role="alert">
              {t('unsubscribe.failed')}
            </p>
          )}
          <p className={styles.text}>{t('unsubscribe.question')}</p>
          <input type="hidden" name="t" value={token} />
          <p>
            <button type="submit" className={styles.button}>
              {t('unsubscribe.confirm')}
            </button>
          </p>
        </form>
      ) : (
        <p className={styles.notice}>{t('unsubscribe.incomplete')}</p>
      )}
    </main>
  );
};

export default UnsubscribePage;
