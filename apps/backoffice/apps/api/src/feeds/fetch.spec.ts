import type { AddressInfo } from 'node:net';

import { createServer, request, type Server, type ServerResponse } from 'node:http';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { publicFetcher } from './fetch.js';
import { type FeedProblem } from './problem.js';

const answers: Record<string, (response: ServerResponse) => void> = {
  '/feed?a=1': (response) =>
    response.writeHead(200, { 'content-type': 'Application/XML; charset=utf-8' }).end('hola'),
  '/lejos': (response) => response.writeHead(302, { location: '/feed?a=1' }).end(),
  '/bucle': (response) => response.writeHead(302, { location: '/bucle' }).end(),
  '/adentro': (response) =>
    response.writeHead(302, { location: 'https://127.0.0.2/secreto' }).end(),
  '/sin-cifrar': (response) => response.writeHead(302, { location: 'http://localhost/feed' }).end(),
  '/grande': (response) => response.writeHead(200).end('x'.repeat(2000)),
  '/comprimida': (response) => response.writeHead(200, { 'content-encoding': 'gzip' }).end('x'),
  '/rota': (response) => response.writeHead(500).end(),
  '/callada': () => undefined,
};
const asked: { url: string | undefined; headers: Record<string, unknown> }[] = [];

let server: Server;
let base: string;
let fetcher: ReturnType<typeof publicFetcher>;
/** One that soon gives up, for what never answers; the others have the time a busy machine may need. */
let hurried: ReturnType<typeof publicFetcher>;

beforeAll(async () => {
  server = createServer((incoming, response) => {
    asked.push({ url: incoming.url, headers: incoming.headers });
    const answer = answers[incoming.url ?? ''];
    if (answer) {
      answer(response);
    } else {
      response.writeHead(404).end();
    }
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = String((server.address() as AddressInfo).port);
  base = `https://localhost:${port}`;
  // This server alone, and without the certificate it has none of.
  const here = {
    isAllowed: (address: string) => address === '127.0.0.1' || address === '::1',
    port,
    send: request,
  };
  fetcher = publicFetcher(here);
  hurried = publicFetcher({ ...here, timeoutMs: 300 });
});
afterAll(() => {
  server.closeAllConnections();
  server.close();
});

const wants = { accept: 'application/xml', maxBytes: 1000 };
const kindOf = async (ask: Promise<unknown>): Promise<string> =>
  ask.then(
    () => 'fetched',
    (error: unknown) => (error as FeedProblem).kind ?? String(error),
  );

describe('publicFetcher (content spec §3c)', () => {
  it('brings what an address has, says what it is, and never says who asks', async () => {
    const { body, type, url } = await fetcher(`${base}/feed?a=1`, wants);
    expect(body.toString()).toBe('hola');
    expect(type).toBe('application/xml');
    expect(url).toBe(`${base}/feed?a=1`);
    expect(asked.at(-1)?.headers).toMatchObject({ accept: 'application/xml' });
    expect(asked.at(-1)?.headers).toMatchObject({ 'user-agent': expect.stringMatching(/reader/u) });
    expect(Object.keys(asked.at(-1)?.headers ?? {}).sort()).toEqual([
      'accept',
      'accept-encoding',
      'accept-language',
      'connection',
      'host',
      'user-agent',
    ]);
  });

  it('follows a redirect to where it leads, and says where that was', async () => {
    expect((await fetcher(`${base}/lejos`, wants)).url).toBe(`${base}/feed?a=1`);
    expect(await kindOf(fetcher(`${base}/bucle`, wants))).toBe('unreachable');
  });

  it('checks a redirect as it did the first address', async () => {
    const before = asked.length;
    expect(await kindOf(fetcher(`${base}/adentro`, wants))).toBe('address');
    expect(await kindOf(fetcher(`${base}/sin-cifrar`, wants))).toBe('address');
    expect(asked).toHaveLength(before + 2);
  });

  it('says why when it can’t', async () => {
    expect(await kindOf(fetcher(`${base}/no-hay`, wants))).toBe('notThere');
    expect(await kindOf(fetcher(`${base}/rota`, wants))).toBe('unreachable');
    expect(await kindOf(fetcher(`${base}/comprimida`, wants))).toBe('unreachable');
    expect(await kindOf(fetcher(`${base}/grande`, wants))).toBe('tooBig');
    expect(await kindOf(hurried(`${base}/callada`, wants))).toBe('unreachable');
  });

  it('goes to public addresses alone, over https and on its own port, whatever name leads to them', async () => {
    const plain = publicFetcher({ send: request });
    const before = asked.length;
    for (const address of [
      'http://example.org/feed',
      'file:///etc/passwd',
      'https://example.org:8443/feed',
      'https://persona:clave@example.org/feed',
      'https://127.0.0.1/',
      'https://[::1]/',
      'https://[::ffff:127.0.0.1]/',
      'https://2130706433/',
      'https://169.254.169.254/latest/meta-data',
      'https://localhost/',
      'no es una dirección',
    ]) {
      expect(await kindOf(plain(address, wants)), address).toBe('address');
    }
    expect(asked).toHaveLength(before);
  });
});
