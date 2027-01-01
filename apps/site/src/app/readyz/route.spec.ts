import { beforeEach, describe, expect, it, vi } from 'vitest';

const readEverything = vi.hoisted(() => vi.fn<() => Promise<void>>());
vi.mock('@/backoffice/client', () => ({ readEverything }));
vi.mock('@/search/search', () => ({ prepareSearch: () => Promise.resolve() }));

const status = async (GET: () => Response) => {
  const answer = GET().status;
  // The reads run after the answer.
  await new Promise(setImmediate);
  return answer;
};

describe('the readiness probe', () => {
  beforeEach(() => {
    vi.resetModules();
    readEverything.mockReset();
  });

  it('says no until everything is read, then yes for good, reading once', async () => {
    const { GET } = await import('./route');
    readEverything.mockResolvedValue();
    expect(await status(GET)).toBe(503);
    expect(await status(GET)).toBe(200);
    expect(await status(GET)).toBe(200);
    expect(readEverything).toHaveBeenCalledOnce();
  });

  it('goes on saying no while the content can’t be read, and tries again', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const { GET } = await import('./route');
    readEverything.mockRejectedValueOnce(new Error('fetch failed'));
    readEverything.mockResolvedValue();
    expect(await status(GET)).toBe(503);
    expect(await status(GET)).toBe(503);
    expect(await status(GET)).toBe(200);
  });
});
