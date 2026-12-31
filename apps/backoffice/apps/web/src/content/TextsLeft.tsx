import { getTranslator } from '@backoffice/i18n/messages';
import Link from 'next/link';
import { Fragment } from 'react';

import { isUnavailable } from '@/data';
import * as styles from '@/ui/styles';

import { getOfferedLanguages, getShortTexts } from './data';
import { textsDone } from './short-texts';
import { languageName } from './translation-text';

const t = getTranslator();

/**
 * What the site says in Spanish to who reads it in another of its languages, besides its pages, and where to translate
 * it: beside what changes the Spanish, since a text that changes has no translation (ADR-0005 of the repository). None
 * of a language the site isn't offered in, nor where nothing is left.
 */
export const TextsLeft = async () => {
  const offered = await getOfferedLanguages();
  const languages = isUnavailable(offered) ? [] : offered.filter(({ shown }) => shown);
  const all = await Promise.all(
    languages.map(async ({ language }) => {
      const texts = await getShortTexts(language);
      const { done, total } = isUnavailable(texts) ? { done: 0, total: 0 } : textsDone(texts);
      return { language, left: total - done };
    }),
  );
  const some = all.filter(({ left }) => left > 0);
  return some.length === 0 ? null : (
    <p className={styles.text}>
      {t('content.languages.texts.left')}{' '}
      {some.map(({ language, left }, index) => (
        <Fragment key={language}>
          {index === 0 ? null : ', '}
          <Link href={`/contenido/idiomas/${language}`} className={styles.link}>
            {languageName(t, language)}
          </Link>
          {` (${left})`}
        </Fragment>
      ))}
    </p>
  );
};
