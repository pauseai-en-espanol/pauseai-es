import type { Section } from '@backoffice/domain/section-pages';

import { byLetters } from '@backoffice/domain/content';
import { getTranslator } from '@backoffice/i18n/messages';
import Link from 'next/link';

import * as styles from '@/ui/styles';

import type { ContentSummary } from './types';

import { ItemCells } from './ItemCells';
import { LanguagesCell } from './Languages';
import { SectionThemes } from './SectionThemes';
import { sectionPart } from './styles';
import { themesText } from './themes-text';

const t = getTranslator();

type Translations = ReadonlyMap<string | null, ContentSummary[]>;

const PagesTable = ({
  pages,
  translations,
}: {
  pages: readonly ContentSummary[];
  translations: Translations;
}) => (
  <div className={styles.tableWrap}>
    <table className={styles.table}>
      <thead>
        <tr>
          <th scope="col">{t('content.columns.title')}</th>
          <th scope="col">{t('content.made.label')}</th>
          <th scope="col">{t('content.columns.state')}</th>
          <th scope="col">{t('content.columns.saved')}</th>
          {translations.size === 0 ? null : <th scope="col">{t('content.languages.title')}</th>}
        </tr>
      </thead>
      <tbody>
        {pages.map((item) => (
          <tr key={item.id}>
            <th scope="row">
              <Link href={`/contenido/${item.id}`} className={styles.link}>
                {item.title}
              </Link>
            </th>
            <ItemCells item={item} />
            {translations.size === 0 ? null : (
              <LanguagesCell translations={translations.get(item.id)} />
            )}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

/** A section's pages (content spec §3d), by its themes where it has them, with what the site shows of each. */
export const SectionList = ({
  section,
  items,
  translations,
  canChange,
}: {
  section: Section;
  /** Every page there is. */
  items: readonly ContentSummary[];
  translations: Translations;
  /** Publicación. */
  canChange: boolean;
}) => {
  const pages = items
    .filter(({ path }) => path.slice(0, path.lastIndexOf('/')) === section.path)
    .toSorted((a, b) => byLetters(a.title, b.title));
  const themes = section.themes.map((theme) => {
    const own = pages.filter((page) => page.theme === theme.name);
    return {
      ...theme,
      count: own.length,
      list: <PagesTable pages={own} translations={translations} />,
    };
  });
  const rest = pages.filter(({ theme }) => !section.themes.some(({ name }) => name === theme));
  return (
    <section aria-labelledby="paginas">
      <h2 id="paginas" className={styles.h2}>
        {t('content.section.title')}
      </h2>
      <p className={styles.text}>
        {t(section.view === 'questions' ? 'content.section.questions' : 'content.section.cards')}
      </p>
      <p className={styles.rowActions}>
        <Link href={`/contenido/nuevo?en=${section.id}`} className={styles.secondaryButton}>
          {t('content.section.newPage')}
        </Link>
      </p>
      {rest.length === 0 ? null : (
        <div className={sectionPart}>
          {themes.length === 0 ? null : (
            <h3 className={styles.h3}>{t('content.section.noTheme')}</h3>
          )}
          <PagesTable pages={rest} translations={translations} />
        </div>
      )}
      <div className={sectionPart}>
        <h3 className={styles.h3}>{t('content.themes.title')}</h3>
        <p className={styles.text}>
          {t('content.themes.intro')}
          {canChange ? null : ` ${t('content.themes.onlyPublishers')}`}
        </p>
        <SectionThemes
          sectionId={section.id}
          themes={themes}
          canChange={canChange}
          text={themesText(t)}
        />
      </div>
    </section>
  );
};
