import type { LookupFunction } from 'node:net';

import { lookup } from 'node:dns';
import { request, type RequestOptions } from 'node:https';
import { isIP } from 'node:net';

import { FeedProblem } from './problem.js';
import { isPublicAddress } from './public-address.js';

/** What came back: its bytes, what it says it is, and the address it was at in the end. */
export interface Fetched {
  body: Buffer;
  type: string;
  url: string;
}

/** Asks for an address on the internet, or fails with a `FeedProblem`. */
export type FetchPublic = (url: string, wants: FetchWants) => Promise<Fetched>;
export interface FetchWants {
  accept: string;
  maxBytes: number;
}

export interface FetcherOptions {
  /** For the tests to reach a server of their own: its address, its port, and without a certificate. */
  isAllowed?: (address: string) => boolean;
  port?: string;
  send?: typeof request;
  timeoutMs?: number;
  userAgent?: string;
}

const REDIRECTS = 4;
const TIMEOUT_MS = 15_000;
/** Who asks, without saying whose it is. */
const USER_AGENT = 'Mozilla/5.0 (compatible; feed-reader/1.0)';

/**
 * Resolves a name once, and connects to what was checked: a name that changes its answer in between leads nowhere else.
 */
const checkedLookup =
  (isAllowed: (address: string) => boolean): LookupFunction =>
  (hostname, options, callback) => {
    lookup(hostname, { ...options, all: true }, (error, addresses) => {
      if (error) {
        callback(error, '', 0);
        return;
      }
      const [first] = addresses;
      if (first === undefined || !addresses.every(({ address }) => isAllowed(address))) {
        callback(new FeedProblem('address', 'not a public one'), '', 0);
        return;
      }
      if (options.all === true) {
        callback(null, addresses);
      } else {
        callback(null, first.address, first.family);
      }
    });
  };

/**
 * The API's way out to addresses people give it (content spec §3c, §4): over https, to public addresses alone, each
 * redirect checked as the first was, with no cookie or credential, and with a limit to how much and for how long.
 */
export const publicFetcher = ({
  isAllowed = isPublicAddress,
  port = '',
  send = request,
  timeoutMs = TIMEOUT_MS,
  userAgent = USER_AGENT,
}: FetcherOptions = {}): FetchPublic => {
  const checked = (address: string): URL => {
    const url = URL.parse(address);
    if (
      url === null ||
      url.protocol !== 'https:' ||
      url.port !== port ||
      url.username !== '' ||
      url.password !== ''
    ) {
      throw new FeedProblem('address', 'not over https');
    }
    // An address written as numbers is never looked up, so it's checked here.
    const literal = url.hostname.replace(/^\[(.*)\]$/u, '$1');
    if (isIP(literal) !== 0 && !isAllowed(literal)) {
      throw new FeedProblem('address', 'not a public one');
    }
    return url;
  };

  const ask = (url: URL, { accept, maxBytes }: FetchWants, signal: AbortSignal) =>
    new Promise<Fetched | { redirect: string }>((resolve, reject) => {
      const options: RequestOptions = {
        hostname: url.hostname.replace(/^\[(.*)\]$/u, '$1'),
        port: url.port === '' ? 443 : url.port,
        path: `${url.pathname}${url.search}`,
        signal,
        lookup: checkedLookup(isAllowed),
        headers: {
          accept,
          // As it is, for its size to be what arrives.
          'accept-encoding': 'identity',
          'accept-language': 'es,en;q=0.5',
          'user-agent': userAgent,
        },
      };
      const call = send(options, (response) => {
        const { statusCode = 0, headers } = response;
        const fail = (problem: FeedProblem) => {
          response.destroy();
          reject(problem);
        };
        if (statusCode >= 300 && statusCode < 400 && headers.location !== undefined) {
          response.resume();
          resolve({ redirect: headers.location });
          return;
        }
        if (statusCode !== 200) {
          fail(
            new FeedProblem(
              statusCode === 404 || statusCode === 410 ? 'notThere' : 'unreachable',
              `answered ${statusCode}`,
            ),
          );
          return;
        }
        if ((headers['content-encoding'] ?? 'identity') !== 'identity') {
          fail(new FeedProblem('unreachable', 'compressed'));
          return;
        }
        const chunks: Buffer[] = [];
        let size = 0;
        response.on('data', (chunk: Buffer) => {
          size += chunk.length;
          if (size > maxBytes) {
            fail(new FeedProblem('tooBig'));
            return;
          }
          chunks.push(chunk);
        });
        response.on('error', reject);
        response.on('end', () => {
          resolve({
            body: Buffer.concat(chunks),
            type: (headers['content-type'] ?? '').split(';', 1)[0]?.trim().toLowerCase() ?? '',
            url: url.href,
          });
        });
      });
      call.on('error', reject);
      call.end();
    });

  return async (address, wants) => {
    const signal = AbortSignal.timeout(timeoutMs);
    let url = checked(address);
    try {
      for (let hops = 0; hops <= REDIRECTS; hops += 1) {
        const answer = await ask(url, wants, signal);
        if (!('redirect' in answer)) {
          return answer;
        }
        url = checked(URL.parse(answer.redirect, url)?.href ?? '');
      }
    } catch (error) {
      if (error instanceof FeedProblem) {
        throw error;
      }
      const { code } = (error ?? {}) as { code?: unknown };
      throw new FeedProblem('unreachable', typeof code === 'string' ? code : 'no answer');
    }
    throw new FeedProblem('unreachable', 'too many redirects');
  };
};
