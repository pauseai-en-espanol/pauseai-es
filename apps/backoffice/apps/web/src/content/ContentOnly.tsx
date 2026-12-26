import { getTranslator } from '@backoffice/i18n/messages';
import Link from 'next/link';

import * as styles from '@/ui/styles';

const t = getTranslator();

/**
 * What a content page shows a staff member who neither writes nor publishes the site: what the section is and whom to
 * ask, or, for an admin, where to give themselves the permission (PLAN R105). The API refuses them the data anyway
 * (403).
 */
export const ContentOnly = ({ admin }: { admin: boolean }) => (
  <>
    <h1 className={styles.h1}>{t('web.contentOnly.title')}</h1>
    <p className={styles.text}>{t('web.contentOnly.body')}</p>
    {admin ? (
      <p className={styles.text}>
        {t('web.contentOnly.admin')}{' '}
        <Link className={styles.link} href="/equipo">
          {t('web.contentOnly.toTeam')}
        </Link>
      </p>
    ) : (
      <p className={styles.text}>{t('web.contentOnly.ask')}</p>
    )}
  </>
);

/** A read the API couldn't answer. */
export const ContentUnavailable = () => (
  <>
    <h1 className={styles.h1}>{t('web.unavailable.title')}</h1>
    <p className={styles.notice}>{t('web.unavailable.body')}</p>
  </>
);
