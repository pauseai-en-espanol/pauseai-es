import { TRANSLATION_LANGUAGES } from '@backoffice/domain/languages';
import { getTranslator } from '@backoffice/i18n/messages';
import { cx } from '@styled-system/css';
import Link from 'next/link';

import * as styles from '@/ui/styles';

import type { ContentSummary } from './types';

import * as content from './styles';
import { languageName } from './translation-text';

const t = getTranslator();

/** What there is to know of a translation, in a few words; nothing of one that is published and up to date. */
const stateOf = ({ published, publishedIsDraft, isBehind }: ContentSummary): string =>
  [
    ...(isBehind ? [t('content.languages.behind')] : []),
    ...(published
      ? publishedIsDraft
        ? []
        : [t('content.languages.earlierShown')]
      : [t('content.languages.notShown')]),
  ].join(', ');

const inOrder = (translations: readonly ContentSummary[]) =>
  TRANSLATION_LANGUAGES.map((language) => ({
    language,
    translation: translations.find((one) => one.language === language),
  }));

/** The languages a page or a doubt is in, in a list of them: each leads to its translation, and says what it needs. */
export const LanguagesCell = ({
  translations = [],
}: {
  translations: readonly ContentSummary[] | undefined;
}) => (
  <td>
    <ul className={content.languages}>
      {inOrder(translations).map(({ language, translation }) =>
        translation === undefined ? null : (
          <li key={language}>
            <Link
              href={`/contenido/${translation.id}`}
              className={cx(styles.link, content.languageName)}
            >
              {languageName(t, language)}
            </Link>
            {stateOf(translation) === '' ? null : `: ${stateOf(translation)}`}
          </li>
        ),
      )}
    </ul>
  </td>
);

/** The languages of a page or a doubt (ADR-0005 of the repository): its translation to each, or where to start it. */
export const Languages = ({
  id,
  translations,
}: {
  id: string;
  translations: readonly ContentSummary[];
}) => (
  <section aria-labelledby="idiomas">
    <h2 id="idiomas" className={styles.h2}>
      {t('content.languages.title')}
    </h2>
    <p className={styles.text}>{t('content.languages.intro')}</p>
    <ul className={content.revisions}>
      {inOrder(translations).map(({ language, translation }) => {
        const name = languageName(t, language);
        return (
          <li key={language}>
            <span className={content.languageName}>{name}:</span>{' '}
            {translation === undefined ? (
              <Link
                href={`/contenido/nuevo?traduce=${id}&idioma=${language}`}
                className={styles.link}
                aria-label={t('content.languages.translateTo', { language: name })}
              >
                {t('content.languages.translate')}
              </Link>
            ) : (
              <>
                <Link href={`/contenido/${translation.id}`} className={styles.link}>
                  {translation.title}
                </Link>
                {` · ${stateOf(translation) || t('content.languages.shown')}`}
              </>
            )}
          </li>
        );
      })}
    </ul>
  </section>
);
