import { afterEach, describe, expect, it, vi } from 'vitest';

import { analytics } from './analytics';

describe('the analytics of this instance', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('are the ones its settings name', () => {
    vi.stubEnv('ANALYTICS_URL', 'https://visitas.example.org');
    vi.stubEnv('ANALYTICS_DOMAIN', 'preview.example.org');
    expect(analytics()).toEqual({
      domain: 'preview.example.org',
      endpoint: 'https://visitas.example.org/api/event',
    });
  });

  it.each([
    ['', ''],
    ['https://visitas.example.org', ''],
    ['', 'preview.example.org'],
    ['visitas', 'preview.example.org'],
    ['javascript:alert(1)', 'preview.example.org'],
  ])('are none with ANALYTICS_URL «%s» and ANALYTICS_DOMAIN «%s»', (url, domain) => {
    vi.stubEnv('ANALYTICS_URL', url);
    vi.stubEnv('ANALYTICS_DOMAIN', domain);
    expect(analytics()).toBeUndefined();
  });
});
