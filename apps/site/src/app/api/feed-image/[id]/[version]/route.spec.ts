import { beforeEach, describe, expect, it, vi } from 'vitest';

const feedPicture = vi.hoisted(() => vi.fn());
vi.mock('@/backoffice/client', () => ({ feedPicture }));

const { GET } = await import('./route');

const ID = '0190f8c4-0000-7000-8000-000000000811';
const VERSION = '0123456789abcdef';
const get = (id: string, version: string) =>
  GET(new Request('https://example.org'), { params: Promise.resolve({ id, version }) });

describe('the pictures of what the home page shows from elsewhere (content spec §3c)', () => {
  beforeEach(() => feedPicture.mockReset());

  it('gives the backoffice’s copy, for a browser to keep for good', async () => {
    feedPicture.mockResolvedValue(new Uint8Array([1, 2]).buffer);
    const answer = await get(ID, VERSION);
    expect(feedPicture).toHaveBeenCalledWith(ID, VERSION);
    expect(answer.headers.get('content-type')).toBe('image/webp');
    expect(answer.headers.get('cache-control')).toBe('public, max-age=31536000, immutable');
    expect((await answer.arrayBuffer()).byteLength).toBe(2);
  });

  it('has none where the backoffice has none, and asks it for nothing that isn’t a picture’s address', async () => {
    feedPicture.mockResolvedValue(undefined);
    expect((await get(ID, VERSION)).status).toBe(404);
    feedPicture.mockClear();
    for (const [id, version] of [
      ['../home', VERSION],
      [ID, '..'],
      [ID, 'x'.repeat(16)],
      ['', ''],
    ] as const) {
      expect((await get(id, version)).status).toBe(404);
    }
    expect(feedPicture).not.toHaveBeenCalled();
  });
});
