import type { Metadata } from 'next';

import { getTranslator } from '@backoffice/i18n/messages';
import Link from 'next/link';

import { ContentEditor } from '@/content/ContentEditor';
import { ContentOnly } from '@/content/ContentOnly';
import { getSiteAround } from '@/content/data';
import { navigationText } from '@/content/navigation-text';
import { canWriteContent } from '@/content/roles';
import { contentText } from '@/content/text';
import { requireStaff } from '@/session';
import { AppShell } from '@/shell/AppShell';
import { Announcer } from '@/ui/Announcer';
import * as styles from '@/ui/styles';

const t = getTranslator();

type Query = Promise<Record<string, string | string[] | undefined>>;

const titleOf = (tipo: unknown): string =>
  t(tipo === 'duda' ? 'content.doubts.newTitle' : 'content.editor.newTitle');

export const generateMetadata = async ({
  searchParams,
}: {
  searchParams: Query;
}): Promise<Metadata> => ({ title: titleOf((await searchParams).tipo) });

/**
 * Something new (content spec, step C2 and §3d), its address and its first revision: a page, or a doubt (`tipo=duda`)
 * from the page that will show it (`pagina`).
 */
const NewContentPage = async ({ searchParams }: { searchParams: Query }) => {
  const me = await requireStaff();
  if (!canWriteContent(me)) {
    return (
      <AppShell me={me}>
        <ContentOnly admin={me.staff.roles.includes('admin')} />
      </AppShell>
    );
  }
  const { tipo, pagina } = await searchParams;
  const kind = tipo === 'duda' ? 'doubt' : 'page';
  const around = await getSiteAround();
  const back = (
    <p>
      <Link href="/contenido" className={styles.link}>
        {t('content.editor.back')}
      </Link>
    </p>
  );
  const hasThemes = around.doubtPages.some(({ themes }) => themes.length > 0);
  return (
    <AppShell me={me}>
      <Announcer>
        {back}
        <h1 className={styles.h1}>{titleOf(tipo)}</h1>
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
