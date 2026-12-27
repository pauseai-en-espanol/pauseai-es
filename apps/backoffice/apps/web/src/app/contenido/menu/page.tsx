import type { Metadata } from 'next';

import { DEFAULT_NAVIGATION } from '@backoffice/domain/navigation';
import { getTranslator } from '@backoffice/i18n/messages';
import Link from 'next/link';

import { ContentOnly, ContentUnavailable } from '@/content/ContentOnly';
import { getContentList, getNavigation, pageOptions } from '@/content/data';
import { navigationText } from '@/content/navigation-text';
import { NavigationEditor } from '@/content/NavigationEditor';
import { PublishNavigation } from '@/content/PublishNavigation';
import { canPublish, canWriteContent } from '@/content/roles';
import * as content from '@/content/styles';
import { isUnavailable } from '@/data';
import { fill } from '@/fill';
import { formatInstant } from '@/onboarding/format';
import { requireStaff } from '@/session';
import { AppShell } from '@/shell/AppShell';
import { Announcer } from '@/ui/Announcer';
import * as styles from '@/ui/styles';

const t = getTranslator();
const raw = (key: Parameters<typeof t.raw>[0]) => String(t.raw(key));

export const metadata: Metadata = { title: t('content.navigation.title') };

/**
 * Menú y pie (content spec §3b): what the site shows of them and, for Publicación, publishing the draft; the editor,
 * whose save is a new version; and every version, the latest first, to read and publish again.
 */
const NavigationPage = async () => {
  const me = await requireStaff();
  if (!canWriteContent(me)) {
    return (
      <AppShell me={me}>
        <ContentOnly admin={me.staff.roles.includes('admin')} />
      </AppShell>
    );
  }
  const [navigation, items] = await Promise.all([getNavigation(), getContentList()]);
  if (isUnavailable(navigation) || isUnavailable(items)) {
    return (
      <AppShell me={me}>
        <ContentUnavailable />
      </AppShell>
    );
  }
  const { draft, publishedAt, revisions } = navigation;
  const text = navigationText(t);
  const draftShown = revisions[0]?.shown === true;
  return (
    <AppShell me={me}>
      <Announcer>
        <h1 className={styles.h1}>{t('content.navigation.title')}</h1>
        <p className={styles.text}>{t('content.navigation.intro')}</p>

        <section aria-labelledby="en-la-web">
          <h2 id="en-la-web" className={styles.h2}>
            {t('content.publish.title')}
          </h2>
          <p className={styles.text}>
            {publishedAt === null
              ? t('content.navigation.state.never')
              : fill(
                  raw(
                    draftShown
                      ? 'content.navigation.state.draftShown'
                      : 'content.navigation.state.earlierShown',
                  ),
                  { date: formatInstant(publishedAt) },
                )}
          </p>
          {!canPublish(me) ? (
            <p className={styles.hint}>{t('content.navigation.onlyPublishers')}</p>
          ) : draft === null || draftShown ? null : (
            <PublishNavigation
              revisionId={draft.id}
              label={t('content.navigation.publishDraft')}
              text={text}
            />
          )}
        </section>

        <section aria-labelledby="editar">
          <h2 id="editar" className={styles.h2}>
            {t('content.navigation.edit')}
          </h2>
          {draft === null ? (
            <p className={styles.text}>{t('content.navigation.firstDraft')}</p>
          ) : null}
          <NavigationEditor
            start={draft?.document ?? DEFAULT_NAVIGATION}
            pages={pageOptions(items)}
            text={text}
          />
        </section>

        {revisions.length === 0 ? null : (
          <section aria-labelledby="versiones">
            <h2 id="versiones" className={styles.h2}>
              {t('content.navigation.revisions')}
            </h2>
            <ol className={content.revisions}>
              {revisions.map((revision, index) => (
                <li key={revision.id}>
                  <Link href={`/contenido/menu/versiones/${revision.id}`} className={styles.link}>
                    {fill(raw('content.navigation.of'), { date: formatInstant(revision.savedAt) })}
                  </Link>
                  {revision.savedBy === null ? null : ` · ${revision.savedBy}`}
                  {index === 0 ? ` · ${t('content.revisions.draft')}` : null}
                  {revision.shown ? ` · ${t('content.revisions.shown')}` : null}
                </li>
              ))}
            </ol>
          </section>
        )}
      </Announcer>
    </AppShell>
  );
};

export default NavigationPage;
