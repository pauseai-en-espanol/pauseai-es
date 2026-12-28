'use client';

import { fill } from '@/fill';

import type { Change, Written } from './compare';
import type { SiteAround } from './data';
import type { NavigationText } from './navigation-text';
import type { ContentText } from './text';

import { Changes } from './Changes';
import * as navigation from './navigation-styles';
import { NavigationPreview } from './NavigationPreview';
import { PagePreview } from './PagePreview';
import { SiteSize } from './SiteFrame';
import { useSiteSize } from './use-site-size';
import { useChanges, useView, type View } from './use-view';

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
        {one === 'cambios'
          ? fill(text.cambios, { count: String(changes?.length ?? 0) })
          : text[one]}
      </button>
    ))}
  </div>
);

/** A page within the site, its menu and footer around it, in either size; what's beside the size's buttons is `bar`. */
export const PageOnSite = ({
  path,
  page,
  around,
  narrow,
  text,
  siteText,
}: {
  path: string;
  page: Written;
  around: SiteAround;
  narrow: boolean;
  text: ContentText;
  siteText: NavigationText;
}) => (
  <NavigationPreview
    // A size of its own: a phone's menu starts closed in each.
    key={String(narrow)}
    document={around.navigation}
    pages={around.pages}
    drawings={around.drawings}
    narrow={narrow}
    text={siteText}
  >
    <PagePreview
      path={path}
      page={page}
      pages={around.pages}
      doubts={around.doubts}
      narrow={narrow}
      text={text.blocks}
    />
  </NavigationPreview>
);

/** A version already saved: as the site would show it, and what it would change there. */
export const PageVersion = ({
  path,
  page,
  shown,
  around,
  text,
  siteText,
}: {
  path: string;
  page: Written;
  shown: Written | null;
  around: SiteAround;
  text: ContentText;
  siteText: NavigationText;
}) => {
  const views: View[] = shown === null ? ['previa'] : ['previa', 'cambios'];
  const [view, setView] = useView(views);
  const changes = useChanges(shown, page);
  const { narrow, setNarrow } = useSiteSize();
  return (
    <>
      <div className={navigation.toolbar}>
        {views.length > 1 ? (
          <ViewSwitch
            views={views}
            view={view}
            onView={setView}
            changes={changes}
            text={text.views}
          />
        ) : null}
        {view === 'previa' ? (
          <SiteSize narrow={narrow} onChange={setNarrow} text={siteText} />
        ) : null}
      </div>
      {view === 'cambios' && changes ? (
        <Changes changes={changes} text={text.changes} />
      ) : (
        <PageOnSite {...{ path, page, around, narrow, text, siteText }} />
      )}
    </>
  );
};
