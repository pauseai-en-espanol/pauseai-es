import type { Metadata } from 'next';

import { isTranslationLanguage } from '@backoffice/domain/languages';
import { getTranslator } from '@backoffice/i18n/messages';
import Link from 'next/link';
import { Fragment } from 'react';

import type { ContentSummary } from '@/content/types';

import { ContentOnly, ContentUnavailable } from '@/content/ContentOnly';
import { getContentList, getGoneLinks, getTranslations } from '@/content/data';
import { ItemCells } from '@/content/ItemCells';
import { LanguagesCell } from '@/content/Languages';
import { pageTree } from '@/content/page-tree';
import { canWriteContent } from '@/content/roles';
import * as content from '@/content/styles';
import { TextsLeft } from '@/content/TextsLeft';
import { languageName } from '@/content/translation-text';
import { isUnavailable } from '@/data';
import { requireStaff } from '@/session';
import { AppShell } from '@/shell/AppShell';
import * as styles from '@/ui/styles';

const t = getTranslator();

export const metadata: Metadata = { title: t('content.title') };

/** How many doubts a page has, and how many of them the site doesn't show as they are now. */
const doubtsOf = (doubts: readonly ContentSummary[]): string => {
  const pending = doubts.filter((one) => !one.published || !one.publishedIsDraft).length;
  return [
    doubts.length === 1
      ? t('content.doubtsOne')
      : t('content.doubtsMany', { count: doubts.length }),
    ...(pending === 0 ? [] : [t('content.doubtsPending', { pending })]),
  ].join(', ');
};

/**
 * Páginas (content spec, step C2): every page by its address, each under the one it hangs from, with what the site
 * shows of it. A page's doubts are on its own screen (§3d); one that no page shows is here. Redacción and Publicación;
 * anyone else learns whom to ask.
 */
const ContentPage = async () => {
  const me = await requireStaff();
  if (!canWriteContent(me)) {
    return (
      <AppShell me={me}>
        <ContentOnly admin={me.staff.roles.includes('admin')} />
      </AppShell>
    );
  }
  const [items, gone, translations] = await Promise.all([
    getContentList(),
    getGoneLinks(),
    getTranslations(),
  ]);
  if (isUnavailable(items)) {
    return (
      <AppShell me={me}>
        <ContentUnavailable />
      </AppShell>
    );
  }
  const goneCount = isUnavailable(gone) ? 0 : gone.links.length;
  const pages = items.filter(({ doubtPageId }) => doubtPageId === null);
  const behind = [...translations.values()].flat().filter(({ isBehind }) => isBehind);
  const doubts = Map.groupBy(items, ({ doubtPageId }) => doubtPageId);
  return (
    <AppShell me={me}>
      <h1 className={styles.h1}>{t('content.title')}</h1>
      <p className={styles.text}>{t('content.intro')}</p>
      <p className={styles.rowActions}>
        <Link href="/contenido/nuevo" className={styles.button}>
          {t('content.new')}
        </Link>
        <Link href="/contenido/idiomas" className={styles.link}>
          {t('content.languages.site.title')}
        </Link>
        <Link href="/contenido/redirecciones" className={styles.link}>
          {t('content.redirects.title')}
        </Link>
        <Link href="/contenido/enlaces" className={styles.link}>
          {goneCount === 0
            ? t('content.goneLinks.title')
            : t('content.goneLinks.count', { count: goneCount })}
        </Link>
      </p>
      {behind.length === 0 ? null : (
        <p className={styles.text}>
          {t('content.languages.behindMany', { count: behind.length })}{' '}
          {behind.map((one, index) => (
            <Fragment key={one.id}>
              {index === 0 ? null : ', '}
              <Link href={`/contenido/${one.id}`} className={styles.link}>
                {one.title}
              </Link>
              {isTranslationLanguage(one.language) ? ` (${languageName(t, one.language)})` : null}
            </Fragment>
          ))}
        </p>
      )}
      <TextsLeft />
      {pages.length === 0 ? (
        <p className={styles.text}>{t('content.empty')}</p>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">{t('content.columns.title')}</th>
                <th scope="col">{t('content.columns.path')}</th>
                <th scope="col">{t('content.made.label')}</th>
                <th scope="col">{t('content.columns.state')}</th>
                <th scope="col">{t('content.columns.saved')}</th>
                {translations.size === 0 ? null : (
                  <th scope="col">{t('content.languages.title')}</th>
                )}
              </tr>
            </thead>
            <tbody>
              {pageTree(pages).map(({ page: item, depth }) => (
                <tr key={item.id}>
                  <th scope="row" className={content.treeTitle} data-depth={Math.min(depth, 3)}>
                    <Link href={`/contenido/${item.id}`} className={styles.link}>
                      {item.title}
                    </Link>
                    {doubts.has(item.id) ? (
                      <>
                        {' · '}
                        <Link href={`/contenido/${item.id}#dudas`} className={content.doubtsLink}>
                          {doubtsOf(doubts.get(item.id) ?? [])}
                        </Link>
                      </>
                    ) : null}
                  </th>
                  <td>
                    <code>{item.path}</code>
                  </td>
                  <ItemCells item={item} />
                  {translations.size === 0 ? null : (
                    <LanguagesCell translations={translations.get(item.id)} />
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AppShell>
  );
};

export default ContentPage;
