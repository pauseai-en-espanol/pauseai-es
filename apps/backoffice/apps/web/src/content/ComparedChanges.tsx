import { useId, useState } from 'react';

import { fill } from '@/fill';
import { formatInstant } from '@/onboarding/format';
import * as ui from '@/ui/styles';

import type { Against } from './against';
import type { Written } from './compare';
import type { SiteAround } from './data';
import type { NavigationText } from './navigation-text';
import type { ContentText } from './text';
import type { Compared } from './use-view';

import { Changes } from './Changes';
import { hasUnseenChanges } from './marked';
import * as navigation from './navigation-styles';
import { PageOnSite } from './PageOnSite';
import { SiteSize } from './SiteFrame';
import * as styles from './styles';

const nameOf = (
  { isShown, isLatest, savedAt }: Against['versions'][number],
  text: ContentText['changes'],
): string =>
  fill(isShown ? text.shownVersion : isLatest ? text.latestVersion : text.version, {
    date: formatInstant(savedAt),
  });

/**
 * What changes from another version (content spec §4): the one the site shows, or any other saved, chosen here. Over the
 * page as it would be, in its place, or one after another in a list, where what the page doesn't show is too.
 */
export const ComparedChanges = ({
  against,
  compared: { id, before, changes, choose, isReading },
  path,
  page,
  around,
  narrow,
  onNarrow,
  text,
  siteText,
}: {
  against: Against;
  compared: Compared;
  path: string;
  page: Written;
  around: SiteAround;
  narrow: boolean;
  onNarrow: (narrow: boolean) => void;
  text: ContentText;
  siteText: NavigationText;
}) => {
  const words = text.changes;
  const field = useId();
  const [isList, setList] = useState(false);
  if (id === null) {
    return <p className={ui.text}>{words.alone}</p>;
  }
  const isShown = against.versions.some((version) => version.id === id && version.isShown);
  const isFirst = against.isOnly && !isShown;

  const choice = (
    <div className={ui.field}>
      <label className={ui.label} htmlFor={field}>
        {words.against}
      </label>
      <select
        id={field}
        className={ui.input}
        value={id}
        onChange={(event) => void choose(event.target.value)}
      >
        {against.versions.map((version) => (
          <option key={version.id} value={version.id}>
            {nameOf(version, words)}
          </option>
        ))}
      </select>
    </div>
  );
  const ways = (
    <div role="group" aria-label={words.how} className={navigation.segments}>
      <button type="button" aria-pressed={!isList} onClick={() => setList(false)}>
        {words.onPage}
      </button>
      <button type="button" aria-pressed={isList} onClick={() => setList(true)}>
        {words.inList}
      </button>
    </div>
  );
  const isRead = before !== undefined && changes !== undefined;
  const hasChanges = isRead && changes.length > 0;
  return (
    <>
      {isFirst ? <p className={ui.text}>{words.only}</p> : null}
      <div className={styles.changesBar}>
        {against.isOnly ? null : choice}
        {hasChanges ? ways : null}
        {hasChanges && !isList ? (
          <SiteSize narrow={narrow} onChange={onNarrow} text={siteText} />
        ) : null}
      </div>
      <div aria-live="polite">
        {isRead ? (
          hasChanges ? (
            <p className={ui.text}>
              {isShown ? words.intro : words.introVersion}
              {!isList && hasUnseenChanges(before, page) ? ` ${words.unseen}` : null}
            </p>
          ) : isFirst ? null : (
            <p className={ui.text}>{isShown ? words.none : words.noneVersion}</p>
          )
        ) : isReading ? (
          <p className={ui.text}>{words.reading}</p>
        ) : (
          <p className={ui.text}>
            {words.unread}{' '}
            <button type="button" className={ui.textButton} onClick={() => void choose(id)}>
              {words.again}
            </button>
          </p>
        )}
      </div>
      {!hasChanges ? null : isList ? (
        <Changes changes={changes} text={words} />
      ) : (
        <PageOnSite {...{ path, page, before, around, narrow, text, siteText }} />
      )}
    </>
  );
};
