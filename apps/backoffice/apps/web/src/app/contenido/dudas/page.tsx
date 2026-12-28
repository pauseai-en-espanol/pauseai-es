import type { Metadata } from 'next';

import { byTheme } from '@backoffice/domain/doubts';
import { getTranslator } from '@backoffice/i18n/messages';
import Link from 'next/link';

import { ContentOnly, ContentUnavailable } from '@/content/ContentOnly';
import { getContentList } from '@/content/data';
import { ItemCells } from '@/content/ItemCells';
import { canWriteContent } from '@/content/roles';
import { isUnavailable } from '@/data';
import { requireStaff } from '@/session';
import { AppShell } from '@/shell/AppShell';
import * as styles from '@/ui/styles';

const t = getTranslator();

export const metadata: Metadata = { title: t('content.doubts.title') };

/** Dudas (content spec §3d): every one by its theme, with what the site shows of it. Redacción and Publicación. */
const DoubtsPage = async () => {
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
  const groups = byTheme(
    items.flatMap(({ theme, ...item }) => (theme === null ? [] : [{ ...item, theme }])),
    null,
  );
  return (
    <AppShell me={me}>
      <h1 className={styles.h1}>{t('content.doubts.title')}</h1>
      <p className={styles.text}>{t('content.doubts.intro')}</p>
      <p className={styles.rowActions}>
        <Link href="/contenido/dudas/nueva" className={styles.button}>
          {t('content.doubts.new')}
        </Link>
      </p>
      {groups.length === 0 ? (
        <p className={styles.text}>{t('content.doubts.empty')}</p>
      ) : (
        groups.map(({ theme, doubts }, index) => (
          <section key={theme} aria-labelledby={`tema-${index}`}>
            <h2 id={`tema-${index}`} className={styles.h2}>
              {theme}
            </h2>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th scope="col">{t('content.doubts.question')}</th>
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
          </section>
        ))
      )}
    </AppShell>
  );
};

export default DoubtsPage;
