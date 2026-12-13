import { afterEach, describe, expect, it, vi } from 'vitest';

import { CensusPage } from './CensusPage';

vi.mock('next/server', () => ({ connection: async () => undefined }));

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('the census pages', () => {
  it('show the form while the census is open', async () => {
    vi.stubEnv('CENSUS_OPEN', '');
    await expect(CensusPage({ personal: false })).resolves.toBeTruthy();
  });

  it('are not found while it is closed, the generic one and a personal link alike (CENSUS_OPEN=false)', async () => {
    vi.stubEnv('CENSUS_OPEN', 'false');
    for (const personal of [false, true]) {
      await expect(CensusPage({ personal })).rejects.toMatchObject({
        digest: expect.stringContaining('404'),
      });
    }
  });
});
