import type { SiteImage } from '@backoffice/domain/images';
import type { Level } from '@pauseai-es/site-ui/Heading';

import { SiteBody } from '@pauseai-es/site-ui/Body';
import { SiteDoubts } from '@pauseai-es/site-ui/Doubts';

import type { ContentText } from './text';
import type { DoubtSummary } from './types';

import { bodyDraw } from './body-draw';
import { tag } from './navigation-styles';
import * as styles from './styles';

/**
 * The site's doubts where a page has them (content spec §3d, `::dudas`): what the site shows, and, while the page is
 * written, those it doesn't show yet too, marked.
 */
export const DoubtsPreview = ({
  doubts,
  images,
  themes,
  level,
  isWriting,
  text,
}: {
  doubts: readonly DoubtSummary[];
  images: readonly SiteImage[];
  themes: string | null | undefined;
  /** The page's title's level. */
  level: Level;
  isWriting: boolean;
  text: ContentText['blocks'];
}) => {
  const words = text.doubts;
  const shown = doubts.filter(({ published }) => isWriting || published);
  if (shown.length === 0) {
    return isWriting ? <p className={styles.placeholder}>{words.none}</p> : null;
  }
  return (
    <SiteDoubts
      themes={themes}
      level={level}
      doubts={shown.map(({ hasMore, published, ...doubt }) => ({
        ...doubt,
        drawn: <SiteBody body={doubt.answer} level={6} draw={bodyDraw(text, images)} />,
        link: <span title={doubt.path}>{hasMore ? words.more : words.page}</span>,
        mark: published ? null : <span className={tag}>{text.section.hidden}</span>,
      }))}
      words={{ ...words, none: words.nothing }}
    />
  );
};
