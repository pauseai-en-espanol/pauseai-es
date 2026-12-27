import { css } from '@styled-system/css';
import Link from 'next/link';

import { t } from '@/i18n';
import { primaryButton } from '@/ui/styles';

const text = css({ mt: '5', mb: '6', fontSize: '1.15rem' });

/** Any address the site doesn't have, dropped pages among them: they answer 404 (PLAN D10). */
const NotFound = () => (
  <>
    <h1>{t('notFound.title')}</h1>
    <p className={text}>{t('notFound.text')}</p>
    <Link href="/" className={primaryButton}>
      {t('notFound.home')}
    </Link>
  </>
);

export default NotFound;
