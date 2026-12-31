import type { Metadata } from 'next';

import { getTranslator } from '@backoffice/i18n/messages';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Fragment } from 'react';

import { ContentOnly, ContentUnavailable } from '@/content/ContentOnly';
import {
  getContentList,
  getNavigation,
  getNavigationRevision,
  getShownNavigation,
  pageOptions,
} from '@/content/data';
import { navigationChanges } from '@/content/document-changes';
import { documentChangesText } from '@/content/document-changes-text';
import { DocumentChanges } from '@/content/DocumentChanges';
import { drawingsOf } from '@/content/drawings';
import { navigationTargets } from '@/content/navigation-draft';
import { targets } from '@/content/navigation-styles';
import { navigationText } from '@/content/navigation-text';
import { NavigationVersion } from '@/content/NavigationPreview';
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

export const metadata: Metadata = { title: t('content.navigation.title') };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/u;

/** A version of the menu, the footer and its icons: to look at, with where each link leads, and, for Publicación, to publish again. */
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
  const pages = pageOptions(items);
  const links = navigationTargets(revision.document, pages);
  const isShown = navigation.revisions.some((one) => one.id === revision.id && one.shown);
  const shown = isShown ? undefined : await getShownNavigation(navigation);
  const changesText = documentChangesText(t);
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
          {revision.byAssistant ? ` ${t('content.revisions.byAssistant')}` : null}
          {isShown ? ` · ${t('content.revisions.shown')}` : null}
        </p>
        {canPublish(me) && !isShown ? (
          <PublishVersion
            of="navigation"
            revisionId={revision.id}
            label={t('content.navigation.publishThis')}
            text={text}
          />
        ) : null}
        <NavigationVersion
          document={revision.document}
          pages={pages}
          drawings={drawingsOf(revision.document)}
          text={text}
        />
        {shown ? (
          <DocumentChanges
            changes={navigationChanges(shown, revision.document, { pages }, changesText)}
            isSame={JSON.stringify(shown) === JSON.stringify(revision.document)}
            text={changesText}
          />
        ) : null}
        <section aria-labelledby="destinos">
          <h2 id="destinos" className={styles.h2}>
            {t('content.navigation.targets')}
          </h2>
          {links.length === 0 ? (
            <p>{t('content.navigation.empty')}</p>
          ) : (
            <dl className={targets}>
              {links.map(({ label, href }, index) => (
                <Fragment key={index}>
                  <dt>{label}</dt>
                  <dd>{href}</dd>
                </Fragment>
              ))}
            </dl>
          )}
        </section>
      </Announcer>
    </AppShell>
  );
};

export default NavigationRevisionPage;
