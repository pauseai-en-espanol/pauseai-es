import Link from 'next/link';

import { t } from '@/i18n';

/** Any address the site doesn't have, dropped pages among them: they answer 404 (PLAN D10). */
const NotFound = () => (
  <>
    <h1>{t('notFound.title')}</h1>
    <p>{t('notFound.text')}</p>
    <p>
      <Link href="/">{t('notFound.home')}</Link>
    </p>
  </>
);

export default NotFound;
