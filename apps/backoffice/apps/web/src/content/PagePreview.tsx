import '@fontsource/roboto-slab/latin-400.css';
import '@fontsource/roboto-slab/latin-700.css';
import '@fontsource/saira-condensed/latin-700.css';
import '@pauseai-es/site-ui/styles.css';
import type { SiteImage } from '@backoffice/domain/images';
import type { Section } from '@backoffice/domain/section-pages';
import type { ReactNode } from 'react';

import {
  byLetters,
  indexOf,
  inSectionOrder,
  isToLookThrough,
  type SectionShown,
} from '@backoffice/domain/content';
import { type BodyDraw, type BodyNode, SiteBody } from '@pauseai-es/site-ui/Body';
import { SiteCards } from '@pauseai-es/site-ui/Cards';
import { hasOpening } from '@pauseai-es/site-ui/layers';
import { Made } from '@pauseai-es/site-ui/Made';
import { SitePage } from '@pauseai-es/site-ui/Page';
import { SiteText } from '@pauseai-es/site-ui/Text';

import { fill } from '@/fill';

import type { PageAround } from './data';
import type { ContentText } from './text';

import { bodyDraw } from './body-draw';
import { compareWords, type Written } from './compare';
import { coverSource } from './library';
import { markedBody } from './marked';
import { Mark, Parts } from './Marks';
import { QuestionsPreview } from './QuestionsPreview';
import { SectionPages } from './SectionPages';
import * as styles from './styles';

/** The page's title on this screen, under its own heading. */
const LEVEL = 3;

/** What is under a page's title. */
const leadOf = ({ description, descriptionShown }: Written): string =>
  descriptionShown === false ? '' : (description ?? '');

const above = (path: string): string => path.slice(0, path.lastIndexOf('/'));

/**
 * A page as the site shows it (content spec §4), by the site's own drawing (@pauseai-es/site-ui), so it can't look other
 * than the site. A link to the site's own pages leads nowhere from here, so it only says where it would; what the site
 * gets from elsewhere, the join form, is said in words and never loaded.
 */
export const PagePreview = ({
  path,
  page,
  pages,
  sections,
  images,
  narrow,
  onBody,
  compared,
  text,
}: {
  path: string;
  page: Written;
  /** The site's pages, for the section this one is in and those under it. */
  pages: readonly PageAround[];
  sections: readonly Section[];
  /** The pictures there are. */
  images: readonly SiteImage[];
  narrow: boolean;
  /**
   * Where the page is written: gives the body with what was changed in the preview, how a section shows its pages and in
   * what order. It then has the pages the site doesn't show yet too, marked.
   */
  onBody?: ((body: string) => void) | undefined;
  /** Another version, for what changes from it to be marked in its place. */
  compared?: { before: Written; text: ContentText['changes'] };
  text: ContentText['blocks'];
}) => {
  const section = pages.find((one) => one.published && one.path === above(path));
  const isQuestion = sections.find((one) => one.path === section?.path)?.view === 'questions';
  const under = pages.filter((one) => above(one.path) === path && (onBody || one.published));
  const before = compared?.before;
  /** Words of the page's, and one of its texts, each with what changes in it where another version is compared. */
  const words = (old: string | undefined, now: string): ReactNode =>
    compared && old !== undefined ? (
      <Parts parts={compareWords(old, now)} text={compared.text} />
    ) : (
      now
    );
  const written = (old: string | null | undefined, now: string): BodyNode | string =>
    compared ? markedBody(old ?? '', now).body : now;
  /** One it may not have: there too where the version compared had it, for it to be seen that it goes. */
  const ifAny = (
    old: string | null | undefined,
    now: string | null | undefined,
  ): BodyNode | string | null => (old || now ? written(old, now ?? '') : null);
  const draw: BodyDraw = {
    ...bodyDraw(text, images),
    ...(compared
      ? {
          mark: (mark, children) => (
            <Mark mark={mark} text={compared.text}>
              {children}
            </Mark>
          ),
        }
      : {}),
  };
  const drawSection = (shown: SectionShown, other: (block: string) => string): ReactNode => {
    if (onBody) {
      return (
        <SectionPages
          shown={shown}
          under={under}
          level={LEVEL}
          images={images}
          onBlock={(block) => onBody(other(block))}
          text={text}
        />
      );
    }
    const ordered = inSectionOrder(under, shown.order);
    if (ordered.length === 0) {
      return null;
    }
    return shown.view === 'questions' ? (
      <QuestionsPreview pages={ordered} images={images} level={LEVEL} text={text} />
    ) : (
      <SiteCards
        pages={ordered.map((one) => ({ ...one, cover: coverSource(images, one.cover) }))}
        level={LEVEL}
        narrow={narrow}
        other={text.questions.other}
        link={(one, className) => (
          <span className={className} title={one.path}>
            {one.title}
          </span>
        )}
      />
    );
  };
  const body = written(before?.body, page.body);
  const said = (claim: string | null | undefined) =>
    claim ? fill(text.questions.said, { claim }) : '';
  const claim = said(before?.claim) || said(page.claim);
  const about =
    (before && leadOf(before)) || leadOf(page)
      ? words(before && leadOf(before), leadOf(page))
      : null;
  const themed = before?.theme || page.theme;
  const others = page.theme
    ? pages
        .filter(
          (one) =>
            one.published &&
            above(one.path) === above(path) &&
            one.theme === page.theme &&
            one.path !== path,
        )
        .toSorted((a, b) => byLetters(a.title, b.title))
    : [];
  return (
    <SitePage
      level={LEVEL}
      narrow={narrow}
      wide={isToLookThrough(page.body)}
      index={{ title: text.index, sections: indexOf(page.body), link: draw.link }}
      label={
        section || themed ? (
          <>
            {section?.title}
            {section && themed ? ' · ' : null}
            {themed ? words(before && (before.theme ?? ''), page.theme ?? '') : null}
          </>
        ) : null
      }
      title={words(before?.title, page.title)}
      lead={
        claim ? (
          <>
            {words(before && said(before.claim), said(page.claim))}
            {about === null ? null : <span className={styles.afterClaim}>{about}</span>}
          </>
        ) : (
          about
        )
      }
      made={page.authorship ? <Made authorship={page.authorship} words={text.made} /> : null}
      opening={
        hasOpening(body) ? (
          <SiteBody body={body} part="opening" level={LEVEL} narrow={narrow} draw={draw} />
        ) : null
      }
    >
      <SiteText
        answer={ifAny(before?.answer, page.answer)}
        sources={ifAny(before?.sources, page.sources)}
        level={LEVEL}
        narrow={narrow}
        draw={draw}
        others={others.map((other) => ({
          path: other.path,
          link: <span title={other.path}>{other.title}</span>,
        }))}
        all={section && isQuestion ? <span title={section.path}>{text.questions.back}</span> : null}
        words={{
          sources: text.questions.sources,
          others: fill(text.questions.others, { theme: page.theme ?? '' }),
        }}
      >
        {page.body.trim() === '' && !before?.body ? null : (
          <SiteBody
            body={body}
            part="rest"
            level={LEVEL}
            narrow={narrow}
            draw={{ ...draw, section: drawSection }}
          />
        )}
      </SiteText>
    </SitePage>
  );
};
