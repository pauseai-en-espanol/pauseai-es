import type { Metadata } from 'next';

import { getTranslator } from '@backoffice/i18n/messages';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { ContentOnly, ContentUnavailable } from '@/content/ContentOnly';
import { getFeeds, getHome, getHomeRevision, getShownHome, getSiteAround } from '@/content/data';
import { homeChanges } from '@/content/document-changes';
import { documentChangesText } from '@/content/document-changes-text';
import { DocumentChanges } from '@/content/DocumentChanges';
import { homeText } from '@/content/home-text';
import { HomeVersion } from '@/content/HomePreview';
import { navigationText } from '@/content/navigation-text';
import { PublishVersion } from '@/content/PublishVersion';
import { canPublish, canWriteContent } from '@/content/roles';
import { isUnavailable } from '@/data';
import { fill } from '@/fill';
import { formatInstant } from '@/onboarding/format';
import { requireStaff } from '@/session';
import { AppShell } from '@/shell/AppShell';
import { Announcer } from '@/ui/Announcer';
import * as styles from '@/ui/styles';

const t = getTranslator();

export const metadata: Metadata = { title: t('content.home.title') };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/u;

/** A version of the home page: to look at as a visitor would have it now and, for Publicación, to publish again. */
const HomeRevisionPage = async ({ params }: { params: Promise<{ revisionId: string }> }) => {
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
  const [revision, home, feeds, around] = await Promise.all([
    getHomeRevision(revisionId),
    getHome(),
    getFeeds(),
    getSiteAround(),
  ]);
  if (isUnavailable(revision) || isUnavailable(home) || isUnavailable(feeds)) {
    return (
      <AppShell me={me}>
        <ContentUnavailable />
      </AppShell>
    );
  }
  const text = homeText(t);
  const isShown = home.revisions.some((one) => one.id === revision.id && one.shown);
  const shown = isShown ? undefined : await getShownHome(home);
  const changesText = documentChangesText(t);
  return (
    <AppShell me={me} wide>
      <Announcer>
        <p>
          <Link href="/contenido/portada" className={styles.link}>
            {t('content.home.back')}
          </Link>
        </p>
        <h1 className={styles.h1}>
          {fill(String(t.raw('content.home.of')), { date: formatInstant(revision.savedAt) })}
        </h1>
        <p className={styles.text}>
          {revision.savedBy}
          {revision.byAssistant ? ` ${t('content.revisions.byAssistant')}` : null}
          {isShown ? ` · ${t('content.revisions.shown')}` : null}
        </p>
        {canPublish(me) && !isShown ? (
          <PublishVersion
            of="home"
            revisionId={revision.id}
            label={t('content.home.publishThis')}
            text={text}
          />
        ) : null}
        <HomeVersion
          document={revision.document}
          feeds={feeds}
          around={around}
          now={new Date().toISOString()}
          text={text}
          siteText={navigationText(t)}
        />
        {shown ? (
          <DocumentChanges
            changes={homeChanges(
              shown,
              revision.document,
              { pages: around.pages, feeds, images: around.library.images },
              changesText,
            )}
            isSame={JSON.stringify(shown) === JSON.stringify(revision.document)}
            text={changesText}
          />
        ) : null}
      </Announcer>
    </AppShell>
  );
};

export default HomeRevisionPage;
