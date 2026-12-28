import '@fontsource/roboto-slab/latin-400.css';
import '@fontsource/roboto-slab/latin-700.css';
import '@fontsource/saira-condensed/latin-700.css';
import '@pauseai-es/site-ui/styles.css';
import { inSectionOrder, sectionBlock } from '@backoffice/domain/content';
import { byTheme } from '@backoffice/domain/doubts';
import { SiteBody } from '@pauseai-es/site-ui/Body';
import { SiteCards } from '@pauseai-es/site-ui/Cards';
import { SiteDoubt } from '@pauseai-es/site-ui/Doubt';
import { SitePage } from '@pauseai-es/site-ui/Page';

import { fill } from '@/fill';

import type { Written } from './compare';
import type { PageCard } from './navigation-draft';
import type { ContentText } from './text';
import type { DoubtSummary } from './types';

import { bodyDraw } from './body-draw';
import { DoubtsPreview } from './DoubtsPreview';
import { SectionPages } from './SectionPages';
import * as styles from './styles';

/** The page's title on this screen, under its own heading. */
const LEVEL = 3;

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
  narrow,
  onBody,
  text,
}: {
  path: string;
  page: Written;
  /** The site's pages, for the section this one is in and those under it. */
  pages: readonly PageCard[];
  /** The site's doubts, for the page that has them all and those beside this one. */
  doubts: readonly DoubtSummary[];
  narrow: boolean;
  /**
   * Where the page is written: gives the body with what was changed in the preview, a section's order. It then has the
   * pages the site doesn't show yet too, marked.
   */
  onBody?: ((body: string) => void) | undefined;
  text: ContentText['blocks'];
}) => {
  const section = pages.find((one) => one.published && one.path === above(path));
  const under = pages.filter(
    (one) => one.kind !== 'doubt' && above(one.path) === path && (onBody || one.published),
  );
  const { doubt } = page;
  if (doubt) {
    const words = text.doubts;
    const others = byTheme(
      doubts.filter((one) => one.published && one.theme === doubt.theme && one.path !== path),
      null,
    ).flatMap((group) => group.doubts);
    return (
      <SitePage
        level={LEVEL}
        narrow={narrow}
        label={section ? `${section.title} · ${doubt.theme}` : doubt.theme}
        title={page.title}
        lead={doubt.claim === null ? null : fill(words.said, { claim: doubt.claim })}
      >
        <SiteDoubt
          doubt={doubt}
          body={page.body}
          level={LEVEL}
          narrow={narrow}
          draw={bodyDraw(text)}
          others={others.map((other) => ({
            path: other.path,
            link: <span title={other.path}>{other.title}</span>,
          }))}
          all={section ? <span title={section.path}>{words.back}</span> : null}
          words={{ sources: words.sources, others: fill(words.others, { theme: doubt.theme }) }}
        />
      </SitePage>
    );
  }
  return (
    <SitePage
      level={LEVEL}
      narrow={narrow}
      label={section?.title ?? text.siteName}
      title={page.title}
      lead={page.description}
    >
      <SiteBody
        body={page.body}
        level={LEVEL}
        narrow={narrow}
        draw={{
          ...bodyDraw(text),
          doubts: (themes) => (
            <DoubtsPreview
              doubts={doubts}
              themes={themes}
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
                  onOrder={(next) => onBody(written(sectionBlock(next)))}
                  text={text.section}
                />
              );
            }
            return ordered.length === 0 ? null : (
              <SiteCards
                pages={ordered}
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
