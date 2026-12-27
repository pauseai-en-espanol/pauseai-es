import type { Metadata } from 'next';

import { getTranslator } from '@backoffice/i18n/messages';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { ContentOnly, ContentUnavailable } from '@/content/ContentOnly';
import { getContentList, getNavigation, getNavigationRevision, pageOptions } from '@/content/data';
import { navigationText } from '@/content/navigation-text';
import { NavigationPreview } from '@/content/NavigationPreview';
import { PublishNavigation } from '@/content/PublishNavigation';
import { canPublish, canWriteContent } from '@/content/roles';
import { isUnavailable } from '@/data';
import { fill } from '@/fill';
import { formatInstant } from '@/onboarding/format';
import { requireStaff } from '@/session';
import { AppShell } from '@/shell/AppShell';
import { Announcer } from '@/ui/Announcer';
import * as styles from '@/ui/styles';

const t = getTranslator();

export const metadata: Metadata = { title: t('content.navigation.title') };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/u;

/** A version of the menu, the footer and the channels: to read and, for Publicación, to publish again. */
const NavigationRevisionPage = async ({ params }: { params: Promise<{ revisionId: string }> }) => {
  const me = await requireStaff();
  if (!canWriteContent(me)) {
    return (
      <AppShell me={me}>
        <ContentOnly admin={me.staff.roles.includes('admin')} />
      </AppShell>
    );
  }
  const { revisionId } = await params;
  if (!UUID.test(revisionId)) {
    notFound();
  }
  const [revision, navigation, items] = await Promise.all([
    getNavigationRevision(revisionId),
    getNavigation(),
    getContentList(),
  ]);
  if (isUnavailable(revision) || isUnavailable(navigation) || isUnavailable(items)) {
    return (
      <AppShell me={me}>
        <ContentUnavailable />
      </AppShell>
    );
  }
  const text = navigationText(t);
  const shown = navigation.revisions.some((one) => one.id === revision.id && one.shown);
  return (
    <AppShell me={me}>
      <Announcer>
        <p>
          <Link href="/contenido/menu" className={styles.link}>
            {t('content.navigation.back')}
          </Link>
        </p>
        <h1 className={styles.h1}>
          {fill(String(t.raw('content.navigation.of')), { date: formatInstant(revision.savedAt) })}
        </h1>
        <p className={styles.text}>
          {revision.savedBy}
          {shown ? ` · ${t('content.revisions.shown')}` : null}
        </p>
        {canPublish(me) && !shown ? (
          <PublishNavigation
            revisionId={revision.id}
            label={t('content.navigation.publishThis')}
            text={text}
          />
        ) : null}
        <section aria-labelledby="vista-previa">
          <h2 id="vista-previa" className={styles.h2}>
            {t('content.navigation.preview')}
          </h2>
          <NavigationPreview document={revision.document} pages={pageOptions(items)} text={text} />
        </section>
      </Announcer>
    </AppShell>
  );
};

export default NavigationRevisionPage;
