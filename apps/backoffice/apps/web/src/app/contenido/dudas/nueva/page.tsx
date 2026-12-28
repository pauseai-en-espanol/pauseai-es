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

export const metadata: Metadata = { title: t('content.doubts.newTitle') };

/** A new doubt (content spec §3d): its address, then its first revision. */
const NewDoubtPage = async () => {
  const me = await requireStaff();
  if (!canWriteContent(me)) {
    return (
      <AppShell me={me}>
        <ContentOnly admin={me.staff.roles.includes('admin')} />
      </AppShell>
    );
  }
  return (
    <AppShell me={me}>
      <Announcer>
        <p>
          <Link href="/contenido/dudas" className={styles.link}>
            {t('content.doubts.back')}
          </Link>
        </p>
        <h1 className={styles.h1}>{t('content.doubts.newTitle')}</h1>
        <ContentEditor
          kind="doubt"
          item={null}
          around={await getSiteAround()}
          text={contentText(t)}
          siteText={navigationText(t)}
        />
      </Announcer>
    </AppShell>
  );
};

export default NewDoubtPage;
