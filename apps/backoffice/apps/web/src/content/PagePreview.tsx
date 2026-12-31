import '@fontsource/roboto-slab/latin-400.css';
import '@fontsource/roboto-slab/latin-700.css';
import '@fontsource/saira-condensed/latin-700.css';
import '@pauseai-es/site-ui/styles.css';
import type { SiteImage } from '@backoffice/domain/images';
import type { ReactNode } from 'react';

import { indexOf, inSectionOrder, isToLookThrough, sectionBlock } from '@backoffice/domain/content';
import { byTheme } from '@backoffice/domain/doubts';
import { type BodyDraw, type BodyNode, SiteBody } from '@pauseai-es/site-ui/Body';
import { SiteCards } from '@pauseai-es/site-ui/Cards';
import { SiteDoubt } from '@pauseai-es/site-ui/Doubt';
import { hasOpening } from '@pauseai-es/site-ui/layers';
import { Made } from '@pauseai-es/site-ui/Made';
import { SitePage } from '@pauseai-es/site-ui/Page';

import { fill } from '@/fill';

import type { PageCard } from './navigation-draft';
import type { ContentText } from './text';
import type { DoubtSummary } from './types';

import { bodyDraw } from './body-draw';
import { compareWords, type Written } from './compare';
import { DoubtsPreview } from './DoubtsPreview';
import { coverSource } from './library';
import { markedBody } from './marked';
import { Mark, Parts } from './Marks';
import { SectionPages } from './SectionPages';
import * as styles from './styles';

/** The page's title on this screen, under its own heading. */
const LEVEL = 3;

/** What is under a page's title. */
const leadOf = ({ description, descriptionShown }: Written): string =>
  descriptionShown === false ? '' : (description ?? '');

const above = (path: string): string => path.slice(0, path.lastIndexOf('/'));

/**
 * A page or a doubt as the site shows it (content spec §4), by the site's own drawing (@pauseai-es/site-ui), so it can't look
 * other than the site. A link to the site's own pages leads nowhere from here, so it only says where it would; what the
 * site gets from elsewhere, the join form, is said in words and never loaded.
 */
export const PagePreview = ({
  path,
  page,
  pages,
  doubts,
  images,
  narrow,
  onBody,
  compared,
  text,
}: {
  path: string;
  page: Written;
  /** The site's pages, for the section this one is in and those under it. */
  pages: readonly PageCard[];
  /** The site's doubts, for a page that shows its own and for those beside this one. */
  doubts: readonly DoubtSummary[];
  /** The pictures there are. */
  images: readonly SiteImage[];
  narrow: boolean;
  /**
   * Where the page is written: gives the body with what was changed in the preview, a section's order. It then has the
   * pages the site doesn't show yet too, marked.
   */
  onBody?: ((body: string) => void) | undefined;
  /** Another version, for what changes from it to be marked in its place. */
  compared?: { before: Written; text: ContentText['changes'] };
  text: ContentText['blocks'];
}) => {
  const section = pages.find((one) => one.published && one.path === above(path));
  const under = pages.filter(
    (one) => one.kind !== 'doubt' && above(one.path) === path && (onBody || one.published),
  );
  const { doubt } = page;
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
  const made = page.authorship ? <Made authorship={page.authorship} words={text.made} /> : null;
  if (doubt) {
    const said = (claim: string | null | undefined) =>
      claim ? fill(text.doubts.said, { claim }) : '';
    const [oldSources, sources] = [before?.doubt?.sources ?? null, doubt.sources];
    const others = byTheme(
      doubts.filter((one) => one.published && one.themeId === doubt.themeId && one.path !== path),
    ).flatMap((group) => group.doubts);
    return (
      <SitePage
        level={LEVEL}
        narrow={narrow}
        label={
          <>
            {section ? `${section.title} · ` : null}
            {words(before?.doubt?.theme, doubt.theme)}
          </>
        }
        title={words(before?.title, page.title)}
        lead={
          said(before?.doubt?.claim) || said(doubt.claim)
            ? words(before && said(before.doubt?.claim), said(doubt.claim))
            : null
        }
        made={made}
      >
        <SiteDoubt
          doubt={{
            answer: written(before?.doubt?.answer, doubt.answer),
            sources:
              oldSources === null && sources === null ? null : written(oldSources, sources ?? ''),
          }}
          body={written(before?.body, page.body)}
          level={LEVEL}
          narrow={narrow}
          draw={draw}
          others={others.map((other) => ({
            path: other.path,
            link: <span title={other.path}>{other.title}</span>,
          }))}
          all={section ? <span title={section.path}>{text.doubts.back}</span> : null}
          words={{
            sources: text.doubts.sources,
            others: fill(text.doubts.others, { theme: doubt.theme }),
          }}
        />
      </SitePage>
    );
  }
  const body = written(before?.body, page.body);
  return (
    <SitePage
      level={LEVEL}
      narrow={narrow}
      wide={isToLookThrough(page.body)}
      index={{ title: text.index, sections: indexOf(page.body), link: draw.link }}
      label={section?.title}
      title={words(before?.title, page.title)}
      lead={
        (before && leadOf(before)) || leadOf(page)
          ? words(before && leadOf(before), leadOf(page))
          : null
      }
      made={made}
      opening={
        hasOpening(body) ? (
          <SiteBody body={body} part="opening" level={LEVEL} narrow={narrow} draw={draw} />
        ) : null
      }
    >
      <SiteBody
        body={body}
        part="rest"
        level={LEVEL}
        narrow={narrow}
        draw={{
          ...draw,
          doubts: () => (
            <DoubtsPreview
              doubts={doubts.filter((one) => one.page === path)}
              images={images}
              level={LEVEL}
              isWriting={onBody !== undefined}
              text={text}
            />
          ),
          subpages: (order, written) => {
            const ordered = inSectionOrder(under, order);
            if (onBody) {
              return ordered.length === 0 ? (
                <p className={styles.placeholder}>{text.subpages}</p>
              ) : (
                <SectionPages
                  pages={ordered}
                  level={LEVEL}
                  images={images}
                  onOrder={(next) => onBody(written(sectionBlock(next)))}
                  text={text.section}
                />
              );
            }
            return ordered.length === 0 ? null : (
              <SiteCards
                pages={ordered.map((one) => ({ ...one, cover: coverSource(images, one.cover) }))}
                level={LEVEL}
                narrow={narrow}
                link={(one, className) => (
                  <span className={className} title={one.path}>
                    {one.title}
                  </span>
                )}
              />
            );
          },
        }}
      />
    </SitePage>
  );
};
