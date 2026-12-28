import { describe, expect, it } from 'vitest';

import { parseFoundFeeds } from './found-feeds';

const FOUND = {
  kind: 'youtube_videos',
  name: 'Vídeo',
  url: 'https://videos.example.org/@ejemplo',
  sourceUrl: 'https://videos.example.org/feed?list=uno',
  latest: ['Un vídeo de ejemplo'],
};

describe('what is found at an address', () => {
  it('is each feed there', () => {
    expect(parseFoundFeeds({ feeds: [{ ...FOUND, count: 4 }] })).toEqual([FOUND]);
  });

  it('is nothing where the answer isn’t what is expected', () => {
    expect(parseFoundFeeds(undefined)).toBeUndefined();
    expect(parseFoundFeeds({ feeds: [] })).toBeUndefined();
    expect(parseFoundFeeds({ feeds: [FOUND, { ...FOUND, kind: 'otra' }] })).toBeUndefined();
    expect(parseFoundFeeds({ feeds: [{ ...FOUND, sourceUrl: null }] })).toBeUndefined();
  });
});
