import type { Metadata } from 'next';

import { getTranslator } from '@backoffice/i18n/messages';
import Link from 'next/link';
import { connection } from 'next/server';

import { privacyNoticeUrl } from '@/config';
import * as styles from '@/ui/styles';

const t = getTranslator();

export const metadata: Metadata = { title: t('unsubscribe.title'), robots: { index: false } };

/** Said whatever the token was, so none can be tried for (member emails spec §7). */
const UnsubscribedPage = async () => {
  await connection();
  return (
    <main className={styles.narrow}>
      <h1 className={styles.h1}>{t('unsubscribe.title')}</h1>
      <p className={styles.done} role="status">
        {t('unsubscribe.done')}
      </p>
      <p className={styles.text}>{t('unsubscribe.after')}</p>
      <Link className={styles.link} href={privacyNoticeUrl()}>
        {t('unsubscribe.privacy')}
      </Link>
    </main>
  );
};

export default UnsubscribedPage;
