import { css } from '@styled-system/css';
import Link from 'next/link';
import { lang } from 'next/root-params';

import { shownLanguage } from '@/content/shown-language';
import { wordsIn } from '@/i18n';
import { homeIn } from '@/languages';
import { primaryButton } from '@/ui/styles';

const text = css({ mt: '5', mb: '6', fontSize: '1.15rem' });

/** Any address the site doesn't have, dropped pages among them: they answer 404 (PLAN D10). */
const NotFound = async () => {
  const language = await shownLanguage((await lang()) ?? '');
  const t = wordsIn(language);
  return (
    <>
      <h1>{t('notFound.title')}</h1>
      <p className={text}>{t('notFound.text')}</p>
      <Link href={homeIn(language)} className={primaryButton}>
        {t('notFound.home')}
      </Link>
    </>
  );
};

export default NotFound;
