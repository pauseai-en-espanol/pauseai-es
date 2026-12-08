import { getTranslator } from '@backoffice/i18n/messages';

import * as styles from '@/ui/styles';

const t = getTranslator();

/**
 * What a content page shows a staff member who neither writes nor publishes the site: what the section is and whom to
 * ask. The API refuses them the data anyway (403).
 */
export const ContentOnly = () => (
  <>
    <h1 className={styles.h1}>{t('web.contentOnly.title')}</h1>
    <p className={styles.text}>{t('web.contentOnly.body')}</p>
  </>
);

/** A read the API couldn't answer. */
export const ContentUnavailable = () => (
  <>
    <h1 className={styles.h1}>{t('web.unavailable.title')}</h1>
    <p className={styles.notice}>{t('web.unavailable.body')}</p>
  </>
);
