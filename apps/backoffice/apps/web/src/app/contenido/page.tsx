import type { Metadata } from 'next';

import { getTranslator } from '@backoffice/i18n/messages';
import Link from 'next/link';

import { ContentOnly, ContentUnavailable } from '@/content/ContentOnly';
import { getContentList } from '@/content/data';
import { ItemCells } from '@/content/ItemCells';
import { pageTree } from '@/content/page-tree';
import { canWriteContent } from '@/content/roles';
import * as content from '@/content/styles';
import { isUnavailable } from '@/data';
import { requireStaff } from '@/session';
import { AppShell } from '@/shell/AppShell';
import * as styles from '@/ui/styles';

const t = getTranslator();

export const metadata: Metadata = { title: t('content.title') };

/**
 * Páginas (content spec, step C2): every page, the doubts apart (Dudas), by its address, each under the one it hangs from, with what the site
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
  const pages = items.filter(({ kind }) => kind !== 'doubt');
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
      {pages.length === 0 ? (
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
              {pageTree(pages).map(({ page: item, depth }) => (
                <tr key={item.id}>
                  <th scope="row" className={content.treeTitle} data-depth={Math.min(depth, 3)}>
                    <Link href={`/contenido/${item.id}`} className={styles.link}>
                      {item.title}
                    </Link>
                  </th>
                  <td>
                    <code>{item.path}</code>
                  </td>
                  <ItemCells item={item} />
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
