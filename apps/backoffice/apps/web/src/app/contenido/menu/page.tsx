import type { Metadata } from 'next';

import { EMPTY_NAVIGATION } from '@backoffice/domain/navigation';
import { getTranslator } from '@backoffice/i18n/messages';
import Link from 'next/link';

import { ContentOnly, ContentUnavailable } from '@/content/ContentOnly';
import { getContentList, getNavigation, getShownNavigation, pageOptions } from '@/content/data';
import { navigationChanges } from '@/content/document-changes';
import { documentChangesText } from '@/content/document-changes-text';
import { DocumentChanges, SeeChanges } from '@/content/DocumentChanges';
import { drawingsOf } from '@/content/drawings';
import { NEW_ICON } from '@/content/navigation-draft';
import { navigationText } from '@/content/navigation-text';
import { NavigationEditor } from '@/content/NavigationEditor';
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

export const metadata: Metadata = { title: t('content.navigation.title') };

/**
 * Menú y pie (content spec §3b): the site's header and footer, edited where they are, with what the site shows of them
 * and, for Publicación, publishing the latest version; and every version, to read and publish again.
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
  const isShown = revisions[0]?.shown === true;
  const state =
    publishedAt === null
      ? t(draft === null ? 'content.navigation.state.never' : 'content.navigation.state.waiting')
      : fill(raw(isShown ? 'content.navigation.state.shown' : 'content.navigation.state.earlier'), {
          date: formatInstant(publishedAt),
        });
  const start = draft?.document ?? EMPTY_NAVIGATION;
  const pages = pageOptions(items);
  // What the site would change with the latest version: nothing to say while it shows that one, or none.
  const shown = isShown ? undefined : await getShownNavigation(navigation);
  const changesText = documentChangesText(t);
  return (
    <AppShell me={me}>
      <Announcer>
        <h1 className={styles.h1}>{t('content.navigation.title')}</h1>
        <p className={styles.text}>{t('content.navigation.intro')}</p>
        <TextsLeft />
        {draft && shown ? <SeeChanges draft={draft} text={changesText} /> : null}
        <NavigationEditor
          start={start}
          pages={pages}
          drawings={drawingsOf(start, NEW_ICON)}
          savedState={
            canPublish(me) || isShown
              ? state
              : `${state} ${t('content.navigation.state.onlyPublishers')}`
          }
          publish={
            canPublish(me)
              ? {
                  label: t('content.navigation.publish'),
                  revisionId: isShown ? undefined : draft?.id,
                }
              : undefined
          }
          text={navigationText(t)}
        />

        {draft && shown ? (
          <DocumentChanges
            changes={navigationChanges(shown, draft.document, { pages }, changesText)}
            isSame={JSON.stringify(shown) === JSON.stringify(draft.document)}
            text={changesText}
          />
        ) : null}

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
                  {revision.byAssistant ? ` ${t('content.revisions.byAssistant')}` : null}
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
