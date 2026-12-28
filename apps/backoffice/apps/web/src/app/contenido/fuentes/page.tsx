import type { Metadata } from 'next';

import { getTranslator } from '@backoffice/i18n/messages';

import { AddFeed } from '@/content/AddFeed';
import { ContentOnly, ContentUnavailable } from '@/content/ContentOnly';
import { getFeeds, getHome, getShownHome } from '@/content/data';
import { usesOf } from '@/content/feed-state';
import * as feedStyles from '@/content/feed-styles';
import { FeedCard } from '@/content/FeedCard';
import { feedsText } from '@/content/feeds-text';
import { homeText } from '@/content/home-text';
import { canPublish, canWriteContent } from '@/content/roles';
import { isUnavailable } from '@/data';
import { requireStaff } from '@/session';
import { AppShell } from '@/shell/AppShell';
import { Announcer } from '@/ui/Announcer';
import * as styles from '@/ui/styles';

const t = getTranslator();

export const metadata: Metadata = { title: t('content.feeds.title') };

/**
 * Fuentes (content spec §3c): what the home page's news and events come from, each with how reading it goes.
 * Publicación adds, renames and takes them off, and keeps things of theirs off the site, since what they bring is on it
 * as it comes; Redacción sees them.
 */
const FeedsPage = async () => {
  const me = await requireStaff();
  if (!canWriteContent(me)) {
    return (
      <AppShell me={me}>
        <ContentOnly admin={me.staff.roles.includes('admin')} />
      </AppShell>
    );
  }
  const [feeds, home] = await Promise.all([getFeeds(), getHome()]);
  if (isUnavailable(feeds) || isUnavailable(home)) {
    return (
      <AppShell me={me}>
        <ContentUnavailable />
      </AppShell>
    );
  }
  const shown = await getShownHome(home);
  const homes = [home.draft?.document, shown].filter((document) => document !== undefined);
  const { type } = homeText(t);
  const text = feedsText(t);
  const now = new Date().toISOString();
  return (
    <AppShell me={me}>
      <Announcer>
        <h1 className={styles.h1}>{t('content.feeds.title')}</h1>
        <p className={styles.text}>{t('content.feeds.intro')}</p>
        {canPublish(me) ? (
          <AddFeed text={text} />
        ) : (
          <p className={styles.text}>{t('content.feeds.readOnly')}</p>
        )}
        {feeds.length === 0 ? <p>{t('content.feeds.empty')}</p> : null}
        <div className={feedStyles.list}>
          {feeds.map((feed) => (
            <FeedCard
              key={feed.id}
              feed={feed}
              uses={usesOf(feed.id, homes, type)}
              canChange={canPublish(me)}
              now={now}
              text={text}
            />
          ))}
        </div>
      </Announcer>
    </AppShell>
  );
};

export default FeedsPage;
