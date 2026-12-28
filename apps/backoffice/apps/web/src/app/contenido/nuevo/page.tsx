import type { Metadata } from 'next';

import { getTranslator } from '@backoffice/i18n/messages';
import Link from 'next/link';

import { ContentEditor } from '@/content/ContentEditor';
import { ContentOnly } from '@/content/ContentOnly';
import { getSiteAround } from '@/content/data';
import { navigationText } from '@/content/navigation-text';
import { canWriteContent } from '@/content/roles';
import { contentText } from '@/content/text';
import { kinds } from '@/content/theme-styles';
import { requireStaff } from '@/session';
import { AppShell } from '@/shell/AppShell';
import { Announcer } from '@/ui/Announcer';
import * as styles from '@/ui/styles';

const t = getTranslator();

export const metadata: Metadata = { title: t('content.kinds.title') };

/**
 * Something new (content spec, step C2 and §3d): first whether it's a page or a doubt (`tipo`), then its address and its
 * first revision. A doubt may come with the page that will show it (`pagina`).
 */
const NewContentPage = async ({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) => {
  const me = await requireStaff();
  if (!canWriteContent(me)) {
    return (
      <AppShell me={me}>
        <ContentOnly admin={me.staff.roles.includes('admin')} />
      </AppShell>
    );
  }
  const { tipo, pagina } = await searchParams;
  const kind = tipo === 'duda' ? 'doubt' : tipo === 'pagina' ? 'page' : undefined;
  const around = kind === undefined ? undefined : await getSiteAround();
  const back = (
    <p>
      <Link href="/contenido" className={styles.link}>
        {t('content.editor.back')}
      </Link>
    </p>
  );
  if (kind === undefined || around === undefined) {
    return (
      <AppShell me={me}>
        {back}
        <h1 className={styles.h1}>{t('content.kinds.title')}</h1>
        <ul className={kinds}>
          <li>
            <Link href="?tipo=pagina">{t('content.kinds.page')}</Link>
            <p>{t('content.kinds.pageHint')}</p>
          </li>
          <li>
            <Link href="?tipo=duda">{t('content.kinds.doubt')}</Link>
            <p>{t('content.kinds.doubtHint')}</p>
          </li>
        </ul>
      </AppShell>
    );
  }
  const hasThemes = around.doubtPages.some(({ themes }) => themes.length > 0);
  return (
    <AppShell me={me}>
      <Announcer>
        {back}
        <h1 className={styles.h1}>
          {t(kind === 'doubt' ? 'content.doubts.newTitle' : 'content.editor.newTitle')}
        </h1>
        {kind === 'doubt' && !hasThemes ? (
          <p className={styles.text}>{t('content.doubts.noPage')}</p>
        ) : (
          <ContentEditor
            kind={kind}
            item={null}
            doubtPageId={typeof pagina === 'string' ? pagina : undefined}
            around={around}
            text={contentText(t)}
            siteText={navigationText(t)}
          />
        )}
      </Announcer>
    </AppShell>
  );
};

export default NewContentPage;
