import type { Metadata } from 'next';

import { getTranslator } from '@backoffice/i18n/messages';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { ContentOnly, ContentUnavailable } from '@/content/ContentOnly';
import { getContentItem, getRevision, getShownRevision, getSiteAround } from '@/content/data';
import { navigationText } from '@/content/navigation-text';
import { PageVersion } from '@/content/PageViews';
import { PublishButtons } from '@/content/PublishButtons';
import { canPublish, canWriteContent } from '@/content/roles';
import { contentText } from '@/content/text';
import { isUnavailable } from '@/data';
import { fill } from '@/fill';
import { formatInstant } from '@/onboarding/format';
import { requireStaff } from '@/session';
import { AppShell } from '@/shell/AppShell';
import { Announcer } from '@/ui/Announcer';
import * as styles from '@/ui/styles';

const t = getTranslator();

export const metadata: Metadata = { title: t('content.title') };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/u;
const raw = (key: Parameters<typeof t.raw>[0]) => String(t.raw(key));

/**
 * One revision of a page or article (content spec §5): as it was saved, as the site would show it, and, for
 * Publicación and admins, published again, which is how a change is undone.
 */
const RevisionPage = async ({
  params,
}: {
  params: Promise<{ id: string; revisionId: string }>;
}) => {
  const me = await requireStaff();
  if (!canWriteContent(me)) {
    return (
      <AppShell me={me}>
        <ContentOnly admin={me.staff.roles.includes('admin')} />
      </AppShell>
    );
  }
  const { id, revisionId } = await params;
  if (!UUID.test(id) || !UUID.test(revisionId)) {
    notFound();
  }
  const [item, revision] = await Promise.all([getContentItem(id), getRevision(id, revisionId)]);
  if (isUnavailable(item) || isUnavailable(revision)) {
    return (
      <AppShell me={me}>
        <ContentUnavailable />
      </AppShell>
    );
  }
  const text = contentText(t);
  const shown = item.publishedRevisionId === revision.id;
  const [around, onSite] = await Promise.all([
    getSiteAround(),
    shown ? null : getShownRevision(item),
  ]);
  return (
    <AppShell me={me} section={item.kind === 'doubt' ? '/contenido/dudas' : undefined}>
      <Announcer>
        <p>
          <Link href={`/contenido/${item.id}`} className={styles.link}>
            {item.draft.title}
          </Link>
        </p>
        <h1 className={styles.h1}>
          {fill(raw('content.revisions.of'), { date: formatInstant(revision.savedAt) })}
        </h1>
        <p className={styles.text}>
          {revision.savedBy ?? ''}
          {revision.byAssistant ? ` ${t('content.revisions.byAssistant')}` : null} ·{' '}
          <code>{item.path}</code>
          {shown ? ` · ${t('content.revisions.shown')}` : null}
        </p>
        {canPublish(me) && !shown ? (
          <PublishButtons
            id={item.id}
            revisionId={revision.id}
            label={text.publish.publishThis}
            canWithdraw={false}
            text={text}
          />
        ) : null}
        <h2 className={styles.h2}>{revision.title}</h2>
        <PageVersion
          path={item.path}
          page={revision}
          shown={onSite}
          around={around}
          text={text}
          siteText={navigationText(t)}
        />
      </Announcer>
    </AppShell>
  );
};

export default RevisionPage;
