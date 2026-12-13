import { afterEach, describe, expect, it, vi } from 'vitest';

import PrivacyNotice from './page';

vi.mock('next/server', () => ({ connection: async () => undefined }));

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('the privacy notice the emails to members link to (member emails spec §5)', () => {
  it('sends visitors to the association’s own once PRIVACY_NOTICE_URL points there', async () => {
    vi.stubEnv('PRIVACY_NOTICE_URL', 'https://asociacion.example.org/privacidad');
    await expect(PrivacyNotice()).rejects.toMatchObject({
      digest: expect.stringContaining('https://asociacion.example.org/privacidad'),
    });
  });

  it('shows its own draft until then', async () => {
    vi.stubEnv('PRIVACY_NOTICE_URL', '');
    await expect(PrivacyNotice()).resolves.toBeTruthy();
  });
});
