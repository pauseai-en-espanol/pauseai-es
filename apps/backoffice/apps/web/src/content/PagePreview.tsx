import '@fontsource/roboto-slab/latin-400.css';
import '@fontsource/roboto-slab/latin-700.css';
import '@fontsource/saira-condensed/latin-700.css';
import '@pauseai-es/site-ui/styles.css';
import { inSectionOrder, sectionBlock } from '@backoffice/domain/content';
import { SiteBody } from '@pauseai-es/site-ui/Body';
import { SiteCards } from '@pauseai-es/site-ui/Cards';
import { isOwn } from '@pauseai-es/site-ui/links';
import { SitePage } from '@pauseai-es/site-ui/Page';

import { fill } from '@/fill';

import type { Written } from './compare';
import type { PageCard } from './navigation-draft';
import type { ContentText } from './text';

import { SectionPages } from './SectionPages';
import * as styles from './styles';

/** The page's title on this screen, under its own heading. */
const LEVEL = 3;

const above = (path: string): string => path.slice(0, path.lastIndexOf('/'));

/**
 * A page as the site shows it (content spec §4), by the site's own drawing (@pauseai-es/site-ui), so it can't look
 * other than the site. A link to the site's own pages leads nowhere from here, so it only says where it would; what the
 * site gets from elsewhere, the join form, is said in words and never loaded.
 */
export const PagePreview = ({
  path,
  page,
  pages,
  narrow,
  onBody,
  text,
}: {
  path: string;
  page: Written;
  /** The site's pages, for the section this one is in and those under it. */
  pages: readonly PageCard[];
  narrow: boolean;
  /**
   * Where the page is written: gives the body with what was changed in the preview, a section's order. It then has the
   * pages the site doesn't show yet too, marked.
   */
  onBody?: ((body: string) => void) | undefined;
  text: ContentText['blocks'];
}) => {
  const section = pages.find((one) => one.published && one.path === above(path));
  const under = pages.filter((one) => above(one.path) === path && (onBody || one.published));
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
          link: (href, className, children) =>
            isOwn(href) ? (
              <span className={className} title={href}>
                {children}
              </span>
            ) : (
              <a href={href} className={className} target="_blank" rel="noopener noreferrer">
                {children}
              </a>
            ),
          joinForm: () => <p className={styles.placeholder}>{text.joinForm}</p>,
          video: (href, className) => (
            <a href={href} className={className} target="_blank" rel="noopener noreferrer">
              {text.video}
            </a>
          ),
          quoteSource: (source) => fill(text.quoteSource, { source }),
          image: (alt) => <span className={styles.placeholder}>{fill(text.image, { alt })}</span>,
          // Refused on saving; shown as the text it is meanwhile, never as HTML.
          html: (source) => <code>{source}</code>,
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
