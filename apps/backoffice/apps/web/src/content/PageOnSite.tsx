import type { Written } from './compare';
import type { SiteAround } from './data';
import type { NavigationText } from './navigation-text';
import type { ContentText } from './text';

import { NavigationPreview } from './NavigationPreview';
import { PagePreview } from './PagePreview';

/** A page within the site, its menu and footer around it, in either size. */
export const PageOnSite = ({
  path,
  page,
  before,
  around,
  narrow,
  text,
  siteText,
}: {
  path: string;
  page: Written;
  /** Another version, for what changes from it to be marked. */
  before?: Written | undefined;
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
      sections={around.sections}
      images={around.library.images}
      narrow={narrow}
      text={text.blocks}
      {...(before === undefined ? {} : { compared: { before, text: text.changes } })}
    />
  </NavigationPreview>
);
