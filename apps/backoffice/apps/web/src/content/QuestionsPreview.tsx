import type { SiteImage } from '@backoffice/domain/images';
import type { Level } from '@pauseai-es/site-ui/Heading';

import { SiteBody } from '@pauseai-es/site-ui/Body';
import { SiteQuestions } from '@pauseai-es/site-ui/Questions';

import type { PageAround } from './data';
import type { ContentText } from './text';

import { bodyDraw } from './body-draw';
import { tag } from './navigation-styles';

/** A section's pages as the site shows them as questions (content spec §3d), those it doesn't show yet marked. */
export const QuestionsPreview = ({
  pages,
  images,
  level,
  text,
}: {
  /** In the order of the section's block. */
  pages: readonly PageAround[];
  images: readonly SiteImage[];
  /** The section's title's level. */
  level: Level;
  text: ContentText['blocks'];
}) => {
  const words = text.questions;
  return (
    <SiteQuestions
      level={level}
      questions={pages.map(({ hasMore, published, id: _id, cover: _cover, ...page }) => ({
        ...page,
        drawn: (
          <SiteBody
            body={page.answer ?? page.description ?? ''}
            level={6}
            draw={bodyDraw(text, images)}
          />
        ),
        link: (
          <span title={page.path}>
            {page.answer === null ? words.read : hasMore ? words.more : words.page}
          </span>
        ),
        mark: published ? null : <span className={tag}>{text.section.hidden}</span>,
      }))}
      words={words}
    />
  );
};
