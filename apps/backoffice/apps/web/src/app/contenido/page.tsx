import type { Metadata } from 'next';

import { getTranslator } from '@backoffice/i18n/messages';
import Link from 'next/link';

import type { ContentSummary } from '@/content/types';

import { ContentOnly, ContentUnavailable } from '@/content/ContentOnly';
import { getContentList } from '@/content/data';
import { pageTree } from '@/content/page-tree';
import { canWriteContent } from '@/content/roles';
import * as content from '@/content/styles';
import { isUnavailable } from '@/data';
import { fill } from '@/fill';
import { formatInstant } from '@/onboarding/format';
import { requireStaff } from '@/session';
import { AppShell } from '@/shell/AppShell';
import * as styles from '@/ui/styles';

const t = getTranslator();

export const metadata: Metadata = { title: t('content.title') };

const raw = (key: Parameters<typeof t.raw>[0]) => String(t.raw(key));

/** What the site shows of an item, in a few words: scheduled, not shown, the draft, or an earlier revision. */
const stateOf = (
  item: Pick<ContentSummary, 'published' | 'publishedIsDraft' | 'publishAt'>,
): string =>
  item.publishAt !== null
    ? fill(raw('content.state.scheduled'), { date: formatInstant(item.publishAt) })
    : !item.published
      ? t('content.state.notShown')
      : item.publishedIsDraft
        ? t('content.state.draftShown')
        : t('content.state.earlierShown');

/**
 * Páginas (content spec, step C2): every page by its address, each under the one it hangs from, with what the site
 * shows of it. Redacción and Publicación; anyone else learns whom to ask.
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
  const items = await getContentList();
  if (isUnavailable(items)) {
    return (
      <AppShell me={me}>
        <ContentUnavailable />
      </AppShell>
    );
  }
  const saved = (item: ContentSummary) =>
    item.savedBy === null
      ? fill(raw('content.savedByNobody'), { date: formatInstant(item.savedAt) })
      : fill(raw('content.savedBy'), { date: formatInstant(item.savedAt), name: item.savedBy });
  return (
    <AppShell me={me}>
      <h1 className={styles.h1}>{t('content.title')}</h1>
      <p className={styles.text}>{t('content.intro')}</p>
      <p className={styles.rowActions}>
        <Link href="/contenido/nuevo" className={styles.button}>
          {t('content.new')}
        </Link>
        <Link href="/contenido/redirecciones" className={styles.link}>
          {t('content.redirects.title')}
        </Link>
      </p>
      {items.length === 0 ? (
        <p className={styles.text}>{t('content.empty')}</p>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">{t('content.columns.title')}</th>
                <th scope="col">{t('content.columns.path')}</th>
                <th scope="col">{t('content.columns.state')}</th>
                <th scope="col">{t('content.columns.saved')}</th>
              </tr>
            </thead>
            <tbody>
              {pageTree(items).map(({ page: item, depth }) => (
                <tr key={item.id}>
                  <th scope="row" className={content.treeTitle} data-depth={Math.min(depth, 3)}>
                    <Link href={`/contenido/${item.id}`} className={styles.link}>
                      {item.title}
                    </Link>
                  </th>
                  <td>
                    <code>{item.path}</code>
                  </td>
                  <td>
                    {item.published && !item.publishedIsDraft ? (
                      <Link
                        href={`/contenido/${item.id}?vista=cambios#editar`}
                        className={styles.link}
                      >
                        {stateOf(item)}
                      </Link>
                    ) : (
                      stateOf(item)
                    )}
                  </td>
                  <td>{saved(item)}</td>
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
