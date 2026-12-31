import type { Metadata } from 'next';

import { emptyHome } from '@backoffice/domain/home';
import { getTranslator } from '@backoffice/i18n/messages';
import Link from 'next/link';

import { ContentOnly, ContentUnavailable } from '@/content/ContentOnly';
import { getFeeds, getHome, getShownHome, getSiteAround } from '@/content/data';
import { homeChanges } from '@/content/document-changes';
import { documentChangesText } from '@/content/document-changes-text';
import { DocumentChanges, SeeChanges } from '@/content/DocumentChanges';
import { homeText } from '@/content/home-text';
import { HomeEditor } from '@/content/HomeEditor';
import { navigationText } from '@/content/navigation-text';
import { canPublish, canWriteContent } from '@/content/roles';
import * as content from '@/content/styles';
import { TextsLeft } from '@/content/TextsLeft';
import { isUnavailable } from '@/data';
import { fill } from '@/fill';
import { formatInstant } from '@/onboarding/format';
import { requireStaff } from '@/session';
import { AppShell } from '@/shell/AppShell';
import { Announcer } from '@/ui/Announcer';
import * as styles from '@/ui/styles';

const t = getTranslator();
const raw = (key: Parameters<typeof t.raw>[0]) => String(t.raw(key));

export const metadata: Metadata = { title: t('content.home.title') };

/**
 * Portada (content spec §3c): the site's home page, edited where it is, with what the site shows of it and, for
 * Publicación, publishing the latest version; and every version, to read and publish again.
 */
const HomePage = async () => {
  const me = await requireStaff();
  if (!canWriteContent(me)) {
    return (
      <AppShell me={me}>
        <ContentOnly admin={me.staff.roles.includes('admin')} />
      </AppShell>
    );
  }
  const [home, feeds, around] = await Promise.all([getHome(), getFeeds(), getSiteAround()]);
  if (isUnavailable(home) || isUnavailable(feeds)) {
    return (
      <AppShell me={me}>
        <ContentUnavailable />
      </AppShell>
    );
  }
  const { draft, publishedAt, revisions } = home;
  const isShown = revisions[0]?.shown === true;
  // What the site would change with the latest version: nothing to say while it shows that one, or none.
  const shown = isShown ? undefined : await getShownHome(home);
  const changesText = documentChangesText(t);
  const state =
    publishedAt === null
      ? t(draft === null ? 'content.home.state.never' : 'content.home.state.waiting')
      : fill(raw(isShown ? 'content.home.state.shown' : 'content.home.state.earlier'), {
          date: formatInstant(publishedAt),
        });
  return (
    <AppShell me={me} wide>
      <Announcer>
        <h1 className={styles.h1}>{t('content.home.title')}</h1>
        <p className={styles.text}>{t('content.home.intro')}</p>
        <TextsLeft />
        {draft && shown ? <SeeChanges draft={draft} text={changesText} /> : null}
        <HomeEditor
          start={draft?.document ?? emptyHome(t('content.home.name'))}
          feeds={feeds}
          around={around}
          now={new Date().toISOString()}
          savedState={
            canPublish(me) || isShown ? state : `${state} ${t('content.home.state.onlyPublishers')}`
          }
          publish={
            canPublish(me)
              ? {
                  label: t('content.home.publish'),
                  revisionId: isShown ? undefined : draft?.id,
                }
              : undefined
          }
          text={homeText(t)}
          siteText={navigationText(t)}
        >
          {draft && shown ? (
            <DocumentChanges
              changes={homeChanges(
                shown,
                draft.document,
                { pages: around.pages, feeds, images: around.library.images },
                changesText,
              )}
              isSame={JSON.stringify(shown) === JSON.stringify(draft.document)}
              text={changesText}
            />
          ) : null}
          {revisions.length === 0 ? null : (
            <section aria-labelledby="versiones">
              <h2 id="versiones" className={styles.h2}>
                {t('content.home.revisions')}
              </h2>
              <ol className={content.revisions}>
                {revisions.map((revision, index) => (
                  <li key={revision.id}>
                    <Link
                      href={`/contenido/portada/versiones/${revision.id}`}
                      className={styles.link}
                    >
                      {fill(raw('content.home.of'), { date: formatInstant(revision.savedAt) })}
                    </Link>
                    {revision.savedBy === null ? null : ` · ${revision.savedBy}`}
                    {revision.byAssistant ? ` ${t('content.revisions.byAssistant')}` : null}
                    {index === 0 ? ` · ${t('content.revisions.draft')}` : null}
                    {revision.shown ? ` · ${t('content.revisions.shown')}` : null}
                  </li>
                ))}
              </ol>
            </section>
          )}
        </HomeEditor>
      </Announcer>
    </AppShell>
  );
};

export default HomePage;
