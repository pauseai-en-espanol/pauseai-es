import { describe, expect, it } from 'vitest';

import type { FetchPublic } from '../feeds/fetch.js';

import { FeedProblem } from '../feeds/problem.js';
import { checkLink, checkLinks } from './check.js';

const failing =
  (error: unknown): FetchPublic =>
  async () => {
    throw error;
  };
const PAGE = 'https://ejemplo.test/pagina';

describe('what a link answers (content spec §4)', () => {
  it('is that it’s there when it brings something, of which nothing is kept', async () => {
    const asked: unknown[] = [];
    const fetcher: FetchPublic = async (url, wants) => {
      asked.push([url, wants.maxBytes]);
      return { body: Buffer.alloc(0), type: '', url };
    };
    expect(await checkLink(fetcher, 'http://ejemplo.test/pagina')).toBe('there');
    // Over https, the only way out there is.
    expect(asked).toEqual([[PAGE, 0]]);
    expect(await checkLink(failing(new FeedProblem('tooBig')), PAGE)).toBe('there');
    expect(await checkLink(failing(new FeedProblem('unreachable', 'compressed')), PAGE)).toBe(
      'there',
    );
  });

  it('is that it’s gone only when there’s no such page or site', async () => {
    const answer = (...problem: ConstructorParameters<typeof FeedProblem>) =>
      checkLink(failing(new FeedProblem(...problem)), PAGE);
    expect(await answer('notThere', 'answered 404')).toBe('gone');
    expect(await answer('unreachable', 'ENOTFOUND')).toBe('gone');
    for (const detail of [
      'answered 403',
      'answered 429',
      'answered 500',
      'EAI_AGAIN',
      'no answer',
    ]) {
      expect(await answer('unreachable', detail), detail).toBe('unclear');
    }
    expect(await answer('address', 'not a public one')).toBe('unclear');
  });

  it('isn’t made up when something of ours fails', async () => {
    await expect(checkLink(failing(new TypeError('x')), PAGE)).rejects.toThrow(TypeError);
  });

  it('is each link’s own, asking no site for two at once', async () => {
    // Each site's one after another, as a page has them.
    const links = Array.from(
      { length: 30 },
      (_, n) => `https://s${Math.floor(n / 3)}.ejemplo.test/${n}`,
    );
    const busy = new Set<string>();
    let [most, sites] = [0, 0];
    const fetcher: FetchPublic = async (url) => {
      const { hostname, pathname } = new URL(url);
      sites = busy.has(hostname) ? Infinity : sites;
      busy.add(hostname);
      most = Math.max(most, busy.size);
      await new Promise((resolve) => setTimeout(resolve, 1));
      busy.delete(hostname);
      if (pathname === '/7') {
        throw new FeedProblem('notThere');
      }
      return { body: Buffer.alloc(0), type: '', url };
    };
    const answers = await checkLinks(fetcher, links);
    expect(new Set(Object.keys(answers))).toEqual(new Set(links));
    expect(Object.entries(answers).filter(([, answer]) => answer !== 'there')).toEqual([
      ['https://s2.ejemplo.test/7', 'gone'],
    ]);
    expect(sites).toBe(0);
    expect(most).toBe(8);
  });
});
