'use client';

import { fill } from '@/fill';

import type { Against } from './against';
import type { Change, Written } from './compare';
import type { SiteAround } from './data';
import type { NavigationText } from './navigation-text';
import type { ContentText } from './text';

import { ComparedChanges } from './ComparedChanges';
import * as navigation from './navigation-styles';
import { PageOnSite } from './PageOnSite';
import { SiteSize } from './SiteFrame';
import { useSiteSize } from './use-site-size';
import { useAgainst, useView, type View } from './use-view';

const VIEWS: readonly View[] = ['previa', 'cambios'];

export const ViewSwitch = ({
  views,
  view,
  onView,
  changes,
  text,
}: {
  views: readonly View[];
  view: View;
  onView: (view: View) => void;
  changes: readonly Change[] | undefined;
  text: ContentText['views'];
}) => (
  <div role="group" aria-label={text.label} className={navigation.segments}>
    {views.map((one) => (
      <button key={one} type="button" aria-pressed={view === one} onClick={() => onView(one)}>
        {one !== 'cambios'
          ? text[one]
          : changes === undefined
            ? text.unread
            : fill(text.cambios, { count: String(changes.length) })}
      </button>
    ))}
  </div>
);

/** A version already saved: as the site would show it, and what changes in it from another. */
export const PageVersion = ({
  path,
  page,
  against,
  around,
  text,
  siteText,
}: {
  path: string;
  page: Written;
  against: Against;
  around: SiteAround;
  text: ContentText;
  siteText: NavigationText;
}) => {
  const [view, setView] = useView(VIEWS);
  const compared = useAgainst(against, page);
  const { narrow, setNarrow } = useSiteSize();
  return (
    <>
      <div className={navigation.toolbar}>
        <ViewSwitch
          views={VIEWS}
          view={view}
          onView={setView}
          changes={compared.changes}
          text={text.views}
        />
        {view === 'previa' ? (
          <SiteSize narrow={narrow} onChange={setNarrow} text={siteText} />
        ) : null}
      </div>
      {view === 'cambios' ? (
        <ComparedChanges
          {...{ against, compared, path, page, around, narrow, text, siteText }}
          onNarrow={setNarrow}
        />
      ) : (
        <PageOnSite {...{ path, page, around, narrow, text, siteText }} />
      )}
    </>
  );
};
