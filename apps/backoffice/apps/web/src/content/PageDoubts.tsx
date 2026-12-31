import type { DoubtPage } from '@backoffice/domain/doubts';

import { getTranslator } from '@backoffice/i18n/messages';
import Link from 'next/link';

import * as styles from '@/ui/styles';

import type { ContentSummary } from './types';

import { DoubtThemes } from './DoubtThemes';
import { ItemCells } from './ItemCells';
import { themesText } from './themes-text';

const t = getTranslator();

const DoubtTable = ({ doubts }: { doubts: readonly ContentSummary[] }) => (
  <div className={styles.tableWrap}>
    <table className={styles.table}>
      <thead>
        <tr>
          <th scope="col">{t('content.doubts.question')}</th>
          <th scope="col">{t('content.made.label')}</th>
          <th scope="col">{t('content.columns.state')}</th>
          <th scope="col">{t('content.columns.saved')}</th>
        </tr>
      </thead>
      <tbody>
        {doubts.map((item) => (
          <tr key={item.id}>
            <th scope="row">
              <Link href={`/contenido/${item.id}`} className={styles.link}>
                {item.title}
              </Link>
            </th>
            <ItemCells item={item} />
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

/** The doubts a page shows (content spec §3d), by its themes, with what the site shows of each. */
export const PageDoubts = ({
  page,
  items,
  canChange,
}: {
  page: DoubtPage;
  /** Everything there is, the doubts among it. */
  items: readonly ContentSummary[];
  /** Publicación. */
  canChange: boolean;
}) => {
  const doubts = items
    .filter(({ doubtPageId }) => doubtPageId === page.id)
    .toSorted((a, b) => a.title.localeCompare(b.title, 'es', { ignorePunctuation: true }));
  const themes = page.themes.map((theme) => {
    const own = doubts.filter((doubt) => doubt.theme === theme.name);
    return { ...theme, count: own.length, list: <DoubtTable doubts={own} /> };
  });
  return (
    <section aria-labelledby="dudas">
      <h2 id="dudas" className={styles.h2}>
        {t('content.themes.title')}
      </h2>
      <p className={styles.text}>
        {t('content.themes.intro')}
        {canChange ? null : ` ${t('content.themes.onlyPublishers')}`}
      </p>
      {themes.length === 0 ? null : (
        <p className={styles.rowActions}>
          <Link
            href={`/contenido/nuevo?tipo=duda&pagina=${page.id}`}
            className={styles.secondaryButton}
          >
            {t('content.themes.newDoubt')}
          </Link>
        </p>
      )}
      <DoubtThemes pageId={page.id} themes={themes} canChange={canChange} text={themesText(t)} />
    </section>
  );
};
