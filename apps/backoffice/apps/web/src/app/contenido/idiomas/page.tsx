import type { Metadata } from 'next';

import { TRANSLATION_LANGUAGES } from '@backoffice/domain/languages';
import { getTranslator } from '@backoffice/i18n/messages';
import Link from 'next/link';

import { ContentOnly, ContentUnavailable } from '@/content/ContentOnly';
import {
  getContentList,
  getOfferedLanguages,
  getShortTexts,
  getTranslations,
} from '@/content/data';
import { LanguageSwitch } from '@/content/LanguageSwitch';
import { canPublish, canWriteContent } from '@/content/roles';
import { textsDone } from '@/content/short-texts';
import * as content from '@/content/styles';
import { languageName, siteLanguageText } from '@/content/translation-text';
import { isUnavailable } from '@/data';
import { requireStaff } from '@/session';
import { AppShell } from '@/shell/AppShell';
import { Announcer } from '@/ui/Announcer';
import * as styles from '@/ui/styles';

const t = getTranslator();

export const metadata: Metadata = { title: t('content.languages.site.title') };

/**
 * Idiomas de la web (ADR-0005 of the repository): each language there can be translations to, how much of the site is
 * in it, and whether the site is offered in it, which Publicación decides. Redacción reads it.
 */
const LanguagesPage = async () => {
  const me = await requireStaff();
  if (!canWriteContent(me)) {
    return (
      <AppShell me={me}>
        <ContentOnly admin={me.staff.roles.includes('admin')} />
      </AppShell>
    );
  }
  const [offered, originals, translations, ...shortTexts] = await Promise.all([
    getOfferedLanguages(),
    getContentList(),
    getTranslations(),
    ...TRANSLATION_LANGUAGES.map(getShortTexts),
  ]);
  if (isUnavailable(offered) || isUnavailable(originals)) {
    return (
      <AppShell me={me}>
        <ContentUnavailable />
      </AppShell>
    );
  }
  const text = siteLanguageText(t);
  const publisher = canPublish(me);
  // What a visitor could read in each: a translation of what isn't on the site isn't either.
  const total = originals.filter(({ published }) => published);
  const theirs = total.flatMap(({ id }) => translations.get(id) ?? []);
  return (
    <AppShell me={me}>
      <Announcer>
        <p>
          <Link href="/contenido" className={styles.link}>
            {t('content.languages.site.back')}
          </Link>
        </p>
        <h1 className={styles.h1}>{t('content.languages.site.title')}</h1>
        <p className={styles.text}>{t('content.languages.site.intro')}</p>
        <p className={styles.text}>{t('content.languages.site.partly')}</p>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">{t('content.languages.site.language')}</th>
                <th scope="col">{t('content.languages.site.state')}</th>
                <th scope="col" className={styles.wideColumn}>
                  {t('content.languages.site.published')}
                </th>
                <th scope="col" className={styles.wideColumn}>
                  {t('content.languages.site.behind')}
                </th>
                <th scope="col" className={styles.wideColumn}>
                  {t('content.languages.site.texts')}
                </th>
                {publisher ? (
                  <th scope="col">
                    <span className={styles.srOnly}>{t('content.languages.site.change')}</span>
                  </th>
                ) : null}
              </tr>
            </thead>
            <tbody>
              {offered.map(({ language, shown }) => {
                const name = languageName(t, language);
                const texts = shortTexts[TRANSLATION_LANGUAGES.indexOf(language)];
                const said = texts && !isUnavailable(texts) ? textsDone(texts) : undefined;
                const count = said && { count: said.done, total: said.total };
                const published = theirs.filter(
                  (one) => one.language === language && one.published,
                );
                const pages = {
                  published: t('content.languages.site.publishedOf', {
                    count: published.length,
                    total: total.length,
                  }),
                  behind: published.filter(({ isBehind }) => isBehind).length,
                };
                const toTexts = count ? (
                  <Link
                    href={`/contenido/idiomas/${language}`}
                    className={styles.link}
                    aria-label={t('content.languages.site.textsLabel', {
                      language: name,
                      ...count,
                    })}
                  >
                    {t('content.languages.site.textsLink', count)}
                  </Link>
                ) : null;
                return (
                  <tr key={language}>
                    <th scope="row">
                      <span className={content.languageName}>{name}</span>
                      <span className={styles.narrowOnly}>
                        {t('content.languages.site.published')}: {pages.published}
                      </span>
                      {pages.behind === 0 ? null : (
                        <span className={styles.narrowOnly}>
                          {t('content.languages.site.behind')}: {pages.behind}
                        </span>
                      )}
                      {toTexts ? (
                        <span className={styles.narrowOnly}>
                          {t('content.languages.site.texts')}: {toTexts}
                        </span>
                      ) : null}
                    </th>
                    <td>
                      {t(
                        shown ? 'content.languages.site.shown' : 'content.languages.site.notShown',
                      )}
                    </td>
                    <td className={styles.wideColumn}>{pages.published}</td>
                    <td className={styles.wideColumn}>{pages.behind}</td>
                    <td className={styles.wideColumn}>{toTexts}</td>
                    {publisher ? (
                      <td>
                        <LanguageSwitch language={language} name={name} shown={shown} text={text} />
                      </td>
                    ) : null}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {publisher ? null : (
          <p className={styles.hint}>{t('content.languages.site.onlyPublishers')}</p>
        )}
      </Announcer>
    </AppShell>
  );
};

export default LanguagesPage;
