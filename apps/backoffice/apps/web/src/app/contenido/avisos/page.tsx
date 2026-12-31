import type { Status as Kind } from '@backoffice/ui/brand';
import type { Metadata } from 'next';

import { getTranslator } from '@backoffice/i18n/messages';

import type { Notice, NoticeState } from '@/content/types';

import { ContentOnly, ContentUnavailable } from '@/content/ContentOnly';
import { getContentList, getNotices, pageOptions } from '@/content/data';
import { noticeText } from '@/content/notice-text';
import { NoticeActions, NoticeForm } from '@/content/NoticeForm';
import { canPublish, canWriteContent } from '@/content/roles';
import * as content from '@/content/styles';
import { TextsLeft } from '@/content/TextsLeft';
import { isUnavailable } from '@/data';
import { fill } from '@/fill';
import { formatInstant } from '@/onboarding/format';
import { requireStaff } from '@/session';
import { AppShell } from '@/shell/AppShell';
import { Announcer } from '@/ui/Announcer';
import { Status } from '@/ui/Status';
import * as styles from '@/ui/styles';

const t = getTranslator();
const raw = (key: Parameters<typeof t.raw>[0]) => String(t.raw(key));

export const metadata: Metadata = { title: t('content.notices.title') };

const KINDS: Readonly<Record<NoticeState, Kind>> = {
  shown: 'positive',
  toCome: 'info',
  hidden: 'attention',
  ended: 'negative',
};

/**
 * Avisos (content spec §3b): the lines over the site's menu, the last to start first, each with what the site makes of
 * it now. Publicación adds, changes and ends them; Redacción reads them.
 */
const NoticesPage = async () => {
  const me = await requireStaff();
  if (!canWriteContent(me)) {
    return (
      <AppShell me={me}>
        <ContentOnly admin={me.staff.roles.includes('admin')} />
      </AppShell>
    );
  }
  const [notices, items] = await Promise.all([getNotices(), getContentList()]);
  if (isUnavailable(notices) || isUnavailable(items)) {
    return (
      <AppShell me={me}>
        <ContentUnavailable />
      </AppShell>
    );
  }
  const pages = pageOptions(items);
  const text = noticeText(t);
  const publisher = canPublish(me);
  const now = new Date().toISOString();
  const when = ({ startsAt, endsAt }: Notice) =>
    [
      fill(raw('content.notices.from'), { date: formatInstant(startsAt) }),
      ...(endsAt === null
        ? []
        : [fill(raw('content.notices.until'), { date: formatInstant(endsAt) })]),
    ].join(' ');
  const leads = ({ pageId, url }: Notice): string | undefined => {
    const page = pages.find(({ id }) => id === pageId);
    if (page && !page.published) {
      return fill(raw('content.notices.hiddenPage'), { path: page.path });
    }
    const to = page?.path ?? url;
    return to ? fill(raw('content.notices.leads'), { to }) : undefined;
  };
  return (
    <AppShell me={me}>
      <Announcer>
        <h1 className={styles.h1}>{t('content.notices.title')}</h1>
        <p className={styles.text}>{t('content.notices.intro')}</p>
        <TextsLeft />

        <section aria-labelledby="nuevo-aviso">
          <h2 id="nuevo-aviso" className={styles.h2}>
            {t('content.notices.new')}
          </h2>
          {publisher ? (
            <NoticeForm notice={null} now={now} pages={pages} text={text} />
          ) : (
            <p className={styles.hint}>{t('content.notices.onlyPublishers')}</p>
          )}
        </section>

        <section aria-labelledby="todos-los-avisos">
          <h2 id="todos-los-avisos" className={styles.h2}>
            {t('content.notices.list')}
          </h2>
          {notices.length === 0 ? (
            <p className={styles.text}>{t('content.notices.empty')}</p>
          ) : (
            <ul className={content.editList}>
              {notices.map((notice) => (
                <li key={notice.id} className={content.editItem}>
                  <p className={styles.breakAnywhere}>
                    <strong>{notice.text}</strong>
                  </p>
                  <p>
                    <Status
                      kind={KINDS[notice.state]}
                      label={t(`content.notices.state.${notice.state}`)}
                    />{' '}
                    {when(notice)}
                  </p>
                  {leads(notice) ? (
                    <p className={`${styles.hint} ${styles.breakAnywhere}`}>{leads(notice)}</p>
                  ) : null}
                  {publisher && notice.state !== 'ended' ? (
                    <NoticeActions notice={notice} now={now} pages={pages} text={text} />
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </section>
      </Announcer>
    </AppShell>
  );
};

export default NoticesPage;
