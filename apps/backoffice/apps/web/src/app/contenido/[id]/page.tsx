import type { Metadata } from 'next';

import { getTranslator } from '@backoffice/i18n/messages';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { ContentEditor } from '@/content/ContentEditor';
import { ContentOnly, ContentUnavailable } from '@/content/ContentOnly';
import { getAgainst, getContentItem, getContentList, getSiteAround } from '@/content/data';
import { themeIn } from '@/content/doubt-draft';
import { MoveForm } from '@/content/MoveForm';
import { navigationText } from '@/content/navigation-text';
import { PageDoubts } from '@/content/PageDoubts';
import { PublishButtons } from '@/content/PublishButtons';
import { canPublish, canWriteContent } from '@/content/roles';
import * as content from '@/content/styles';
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
 * A page (content spec, step C2) or a doubt (§3d): what the site shows of it and, for Publicación and admins, publishing
 * and withdrawing, and moving it to another address (C3c); the editor, whose save is a new revision; and every
 * revision, the latest first, each to read and, for Publicación and admins, to publish again.
 */
const ContentItemPage = async ({ params }: { params: Promise<{ id: string }> }) => {
  const me = await requireStaff();
  if (!canWriteContent(me)) {
    return (
      <AppShell me={me}>
        <ContentOnly admin={me.staff.roles.includes('admin')} />
      </AppShell>
    );
  }
  const { id } = await params;
  if (!UUID.test(id)) {
    notFound();
  }
  const item = await getContentItem(id);
  if (isUnavailable(item)) {
    return (
      <AppShell me={me}>
        <ContentUnavailable />
      </AppShell>
    );
  }
  const [around, against, items] = await Promise.all([
    getSiteAround(),
    getAgainst(item, item.draft),
    getContentList(),
  ]);
  if (isUnavailable(items)) {
    return (
      <AppShell me={me}>
        <ContentUnavailable />
      </AppShell>
    );
  }
  // The page that shows it, a doubt's; and the doubts it shows, a page's.
  const showing = themeIn(around.doubtPages, item.draft.doubt?.themeId ?? null)?.page;
  const shows = around.doubtPages.find((page) => page.id === item.id);
  const text = contentText(t);
  const publisher = canPublish(me);
  const draftShown = item.publishedRevisionId === item.draft.id;
  const shownSince = item.publishedAt === null ? '' : formatInstant(item.publishedAt);
  const state =
    item.publishedRevisionId === null
      ? t('content.publish.notShown')
      : fill(raw(draftShown ? 'content.publish.draftShown' : 'content.publish.earlierShown'), {
          date: shownSince,
        });
  return (
    <AppShell me={me}>
      <Announcer>
        <p>
          {showing ? (
            <Link href={`/contenido/${showing.id}#dudas`} className={styles.link}>
              ← {showing.title}
            </Link>
          ) : (
            <Link href="/contenido" className={styles.link}>
              {t('content.editor.back')}
            </Link>
          )}
        </p>
        <h1 className={styles.h1}>{item.draft.title}</h1>
        <p className={styles.text}>
          <code>{item.path}</code>
        </p>

        <section aria-labelledby="en-la-web">
          <h2 id="en-la-web" className={styles.h2}>
            {t('content.publish.title')}
          </h2>
          <p className={styles.text}>{state}</p>
          {item.publishedRevisionId === null || draftShown ? null : (
            <p className={styles.text}>
              <Link href="?vista=cambios#editar" className={styles.link}>
                {t('content.changes.see')}
              </Link>
            </p>
          )}
          {publisher ? (
            <PublishButtons
              id={item.id}
              revisionId={draftShown ? null : item.draft.id}
              label={text.publish.publishDraft}
              canWithdraw={item.publishedRevisionId !== null}
              text={text}
            />
          ) : (
            <p className={styles.hint}>{t('content.publish.onlyPublishers')}</p>
          )}
        </section>

        {shows ? <PageDoubts page={shows} items={items} canChange={publisher} /> : null}

        <section aria-labelledby="editar">
          <h2 id="editar" className={styles.h2}>
            {fill(raw('content.editor.editTitle'), { title: item.draft.title })}
          </h2>
          <ContentEditor
            kind={item.kind}
            item={{ id: item.id, path: item.path, draft: item.draft }}
            against={against}
            around={around}
            text={text}
            siteText={navigationText(t)}
          />
        </section>

        <section aria-labelledby="direccion">
          <h2 id="direccion" className={styles.h2}>
            {text.move.title}
          </h2>
          <p className={styles.text}>
            <code>{item.path}</code>
          </p>
          {publisher ? (
            <MoveForm id={item.id} text={text} />
          ) : (
            <p className={styles.hint}>{t('content.move.onlyPublishers')}</p>
          )}
        </section>

        <section aria-labelledby="versiones">
          <h2 id="versiones" className={styles.h2}>
            {t('content.revisions.title')}
          </h2>
          <ol className={content.revisions}>
            {item.revisions.map((revision, index) => (
              <li key={revision.id}>
                <Link
                  href={`/contenido/${item.id}/versiones/${revision.id}`}
                  className={styles.link}
                >
                  {fill(raw('content.revisions.of'), { date: formatInstant(revision.savedAt) })}
                </Link>
                {revision.savedBy === null ? null : ` · ${revision.savedBy}`}
                {revision.byAssistant ? ` ${t('content.revisions.byAssistant')}` : null} ·{' '}
                {revision.title}
                {index === 0 ? ` · ${t('content.revisions.draft')}` : null}
                {revision.shown ? ` · ${t('content.revisions.shown')}` : null}
                {revision.scheduled ? ` · ${t('content.revisions.scheduled')}` : null}
              </li>
            ))}
          </ol>
        </section>
      </Announcer>
    </AppShell>
  );
};

export default ContentItemPage;
