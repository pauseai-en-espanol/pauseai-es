import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { GET, POST } from './route';

const HOST = 'unete.example.org';
// Made up for the tests.
const SECRET = 'test-only-forms-secret-0123456789abcdef';
const TOKEN = 'abcdefghijklmnopqrstuvwxyz_ABCDEFGHIJ-01234';

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubEnv('API_URL', 'http://backoffice-api:3003');
  vi.stubEnv('FORMS_TOKEN', SECRET);
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

const post = (query: string, body: string, type = 'application/x-www-form-urlencoded') =>
  new Request(`https://${HOST}/baja/confirmar${query}`, {
    method: 'POST',
    body,
    // A mail provider's servers send no Origin of this host.
    headers: { host: HOST, 'content-type': type, 'x-forwarded-for': '198.51.100.1, 203.0.113.7' },
  });

/** What the route sent the API, in its nth call. */
const sentToApi = (index = 0) => {
  const [input, init] = fetchMock.mock.calls[index]!;
  return {
    url: input instanceof Request ? input.url : input.toString(),
    headers: new Headers(init?.headers),
    body: JSON.parse(typeof init?.body === 'string' ? init.body : 'null') as unknown,
  };
};

describe('saying no to email from a link (member emails spec §7)', () => {
  it('takes a mail provider’s one-click post, the token in the address', async () => {
    fetchMock.mockResolvedValueOnce(Response.json({ done: true }));
    const answer = await POST(post(`?t=${TOKEN}`, 'List-Unsubscribe=One-Click'));
    expect(answer.status).toBe(200);
    const { url, headers, body } = sentToApi();
    expect(url).toBe('http://backoffice-api:3003/public/unsubscribe');
    expect(body).toEqual({ token: TOKEN });
    expect(headers.get('x-backoffice-forms-token')).toBe(SECRET);
    expect(headers.get('x-forwarded-for')).toBe('203.0.113.7');
  });

  it('takes the page’s button, and opens the done page', async () => {
    fetchMock.mockResolvedValueOnce(Response.json({ done: true }));
    const answer = await POST(post('', `t=${TOKEN}`));
    expect([answer.status, answer.headers.get('location')]).toEqual([303, '/baja/hecho']);
    expect(sentToApi().body).toEqual({ token: TOKEN });
  });

  it('answers the same to a token that isn’t one, without asking the API', async () => {
    const answer = await POST(post('', 't=no-es-un-token'));
    expect([answer.status, answer.headers.get('location')]).toEqual([303, '/baja/hecho']);
    expect((await POST(post('?t=corto', 'List-Unsubscribe=One-Click'))).status).toBe(200);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('says so when the API can’t be reached, rather than that it is done', async () => {
    fetchMock.mockRejectedValueOnce(new Error('down'));
    const answer = await POST(post('', `t=${TOKEN}`));
    expect(answer.headers.get('location')).toBe(`/baja?t=${TOKEN}&error=1`);
    fetchMock.mockResolvedValueOnce(Response.json({ error: 'unavailable' }, { status: 503 }));
    expect((await POST(post(`?t=${TOKEN}`, 'List-Unsubscribe=One-Click'))).status).toBe(503);
  });

  it('sends a link opened rather than posted to the page that asks, changing nothing', () => {
    const answer = GET(new Request(`https://${HOST}/baja/confirmar?t=${TOKEN}`));
    expect([answer.status, answer.headers.get('location')]).toEqual([303, `/baja?t=${TOKEN}`]);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
