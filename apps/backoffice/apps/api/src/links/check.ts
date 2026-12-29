import type { FetchPublic } from '../feeds/fetch.js';

import { FeedProblem } from '../feeds/problem.js';

/** Whether a link leads somewhere: `gone`, there's no such page or site; `unclear`, it wouldn't say. */
export type LinkAnswer = 'there' | 'gone' | 'unclear';

/** Who asks, without saying whose it is. */
export const LINK_USER_AGENT = 'Mozilla/5.0 (compatible; link-checker/1.0)';
/** Sites asked at once; each of them, for one link after another. */
const SITES_AT_ONCE = 8;

/**
 * Asks for a page, and for no more of it than its first words. Only what can't be anything else is `gone`: many sites
 * refuse a program what they show a person, and any may have a bad night.
 */
export const checkLink = async (fetcher: FetchPublic, link: string): Promise<LinkAnswer> => {
  try {
    // The way out is over https alone, where a site of before it is too, or can't be asked.
    await fetcher(link.replace(/^http:/u, 'https:'), { accept: 'text/html,*/*', maxBytes: 0 });
    return 'there';
  } catch (error) {
    if (!(error instanceof FeedProblem)) {
      throw error;
    }
    if (error.kind === 'tooBig' || error.detail === 'compressed') {
      return 'there';
    }
    return error.kind === 'notThere' || error.detail === 'ENOTFOUND' ? 'gone' : 'unclear';
  }
};

/** What each of these links answers. */
export const checkLinks = async (
  fetcher: FetchPublic,
  links: readonly string[],
): Promise<Record<string, LinkAnswer>> => {
  const byHost = new Map<string, string[]>();
  for (const link of links) {
    const { hostname } = new URL(link);
    byHost.set(hostname, [...(byHost.get(hostname) ?? []), link]);
  }
  const sites = [...byHost.values()];
  const answers: Record<string, LinkAnswer> = {};
  const work = async () => {
    for (let site = sites.pop(); site !== undefined; site = sites.pop()) {
      for (const link of site) {
        answers[link] = await checkLink(fetcher, link);
      }
    }
  };
  await Promise.all(Array.from({ length: SITES_AT_ONCE }, work));
  return answers;
};
