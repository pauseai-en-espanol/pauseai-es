import { sectionsOf } from '@backoffice/domain/content';
import {
  goneIn,
  type LinkedSite,
  linkProblems,
  lostSections,
  siteLinks,
} from '@backoffice/domain/links';
import Link from 'next/link';

import { fill } from '@/fill';
import { formatInstantDay } from '@/onboarding/format';
import * as ui from '@/ui/styles';

import type { Written } from './compare';
import type { ContentText } from './text';

import { readableAddress } from './readable-address';
import * as styles from './styles';

/**
 * The links that don't lead where they say (content spec §4), as the page is written: its own, to the site's pages and to
 * other sites, and other pages' to a heading it no longer has. They stop nothing: what they lead to may be published
 * later.
 */
export const LinkWarnings = ({
  id,
  path,
  page,
  site,
  text,
}: {
  id: string;
  path: string;
  page: Written;
  site: LinkedSite;
  text: ContentText['links'];
}) => {
  const texts = [page.body, page.doubt?.answer ?? '', page.doubt?.sources ?? ''];
  const writing = {
    path,
    anchors: sectionsOf(page.body).map(({ anchor }) => anchor),
    links: siteLinks(texts, path),
  };
  const own = linkProblems(writing, site);
  const lost = lostSections(writing, site);
  const gone = goneIn(texts, site);
  if (own.length + lost.length + gone.length === 0) {
    return null;
  }
  return (
    <section className={styles.linkWarnings} aria-labelledby={`${id}-enlaces`}>
      <h3 id={`${id}-enlaces`} className={ui.label}>
        {text.title}
      </h3>
      <ul className={styles.problems}>
        {own.map(({ kind, path: to, anchor }) => (
          <li key={`${kind}-${to}-${anchor ?? ''}`}>
            {fill(text[kind], {
              link: anchor === null ? to : `${to}#${anchor}`,
              path: to,
              anchor: anchor ?? '',
            })}
          </li>
        ))}
        {gone.map(({ url, since }) => (
          <li key={url}>
            <a href={url} className={ui.link} target="_blank" rel="noreferrer">
              {readableAddress(url)}
            </a>
            {': '}
            {fill(text.gone, { since: formatInstantDay(since) })}
          </li>
        ))}
        {lost.map(({ anchor, from }) => (
          <li key={`${from.id}-${anchor}`}>
            <Link href={`/contenido/${from.id}`} className={ui.link}>
              {from.title}
            </Link>{' '}
            {fill(text.lost, { anchor })}
          </li>
        ))}
      </ul>
    </section>
  );
};
