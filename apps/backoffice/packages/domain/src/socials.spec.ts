import { describe, expect, it } from 'vitest';

import {
  MAX_SOCIAL,
  type Network,
  NETWORKS,
  readSocial,
  socialAsTyped,
  socialOn,
  socialSearch,
} from './socials.js';

/** Each network's profile, as people write it and as it is kept. Every name here is made up. */
const PROFILES: readonly [Network, string, string, readonly string[]][] = [
  [
    'instagram',
    'https://instagram.com/persona.ejemplo',
    '@persona.ejemplo',
    [
      'https://www.instagram.com/Persona.Ejemplo/?igsh=abc123',
      'instagram.com/persona.ejemplo',
      'http://m.instagram.com/persona.ejemplo#',
      '\u202Ahttps://instagram.com/persona.ejemplo\u202C ',
    ],
  ],
  [
    'x',
    'https://x.com/persona_ej',
    '@persona_ej',
    [
      'https://twitter.com/Persona_Ej',
      'https://mobile.twitter.com/persona_ej?s=21',
      'x.com/persona_ej/',
    ],
  ],
  [
    'tiktok',
    'https://tiktok.com/@persona.ej',
    '@persona.ej',
    ['https://www.tiktok.com/@Persona.Ej?lang=es', 'tiktok.com/@persona.ej'],
  ],
  [
    'linkedin',
    'https://linkedin.com/in/persona-ejemplo-1a2b',
    'persona-ejemplo-1a2b',
    [
      'https://www.linkedin.com/in/Persona-Ejemplo-1a2b/',
      'https://es.linkedin.com/in/persona-ejemplo-1a2b/recent-activity/all/',
    ],
  ],
  [
    'linkedin',
    'https://linkedin.com/in/begona-n%C3%BA%C3%B1ez',
    'begona-núñez',
    [
      'https://www.linkedin.com/in/begona-n%c3%ba%c3%b1ez/',
      'https://www.linkedin.com/in/begona-núñez',
    ],
  ],
  [
    'linkedin',
    'https://linkedin.com/company/organizacion-de-ejemplo',
    'organizacion-de-ejemplo',
    ['https://www.linkedin.com/company/organizacion-de-ejemplo/posts/?feedView=all'],
  ],
  [
    'youtube',
    'https://youtube.com/@canal-ejemplo',
    '@canal-ejemplo',
    ['https://www.youtube.com/@Canal-Ejemplo/videos', 'm.youtube.com/@canal-ejemplo?si=abc'],
  ],
  [
    'youtube',
    'https://youtube.com/channel/UCAbCdEfGhIjKlMnOpQrStUv',
    'UCAbCdEfGhIjKlMnOpQrStUv',
    ['https://www.youtube.com/channel/UCAbCdEfGhIjKlMnOpQrStUv/about'],
  ],
  [
    'youtube',
    'https://youtube.com/c/canaldeejemplo',
    'canaldeejemplo',
    ['https://www.youtube.com/c/CanalDeEjemplo'],
  ],
  [
    'facebook',
    'https://facebook.com/persona.ejemplo',
    'persona.ejemplo',
    [
      'https://www.facebook.com/Persona.Ejemplo/?locale=es_ES',
      'https://es-es.facebook.com/persona.ejemplo',
      'fb.com/persona.ejemplo',
    ],
  ],
  [
    'facebook',
    'https://facebook.com/profile.php?id=100000000000001',
    '100000000000001',
    [
      'https://www.facebook.com/profile.php?id=100000000000001&sk=about',
      'https://www.facebook.com/people/Persona-Ejemplo/100000000000001/',
    ],
  ],
  [
    'bluesky',
    'https://bsky.app/profile/persona.bsky.social',
    '@persona.bsky.social',
    ['https://bsky.app/profile/Persona.bsky.social', 'bsky.app/profile/persona.bsky.social/'],
  ],
  [
    'mastodon',
    'https://social.ejemplo.test/@persona',
    '@persona@social.ejemplo.test',
    [
      'https://social.ejemplo.test/@Persona',
      '@persona@social.ejemplo.test',
      'https://otro.ejemplo.test/@persona@social.ejemplo.test',
    ],
  ],
  [
    'telegram',
    'https://t.me/persona_ejemplo',
    '@persona_ejemplo',
    [
      't.me/Persona_Ejemplo',
      'https://telegram.me/persona_ejemplo',
      'https://t.me/s/persona_ejemplo',
    ],
  ],
  [
    'threads',
    'https://threads.com/@persona.ejemplo',
    '@persona.ejemplo',
    [
      'https://www.threads.net/@persona.ejemplo',
      'https://www.threads.com/@Persona.Ejemplo?xmt=abc',
    ],
  ],
  [
    'other',
    'https://www.ejemplo.test/personas/ana?ver=1',
    'ejemplo.test/personas/ana?ver=1',
    ['https://www.ejemplo.test/personas/ana/?ver=1#arriba', 'www.ejemplo.test/personas/ana?ver=1'],
  ],
  ['other', 'https://medium.com/@persona', 'medium.com/@persona', ['https://medium.com/@persona/']],
  ['other', 'http://ejemplo.test', 'ejemplo.test', ['http://ejemplo.test/']],
];

describe('readSocial: a profile, however its link is written (PLAN R123)', () => {
  it.each(PROFILES)('knows one on %s and keeps it as %s', (network, address, name, written) => {
    for (const raw of [address, ...written]) {
      expect(readSocial(raw), raw).toEqual({ network, address, name });
    }
  });

  it('refuses a link that leads to no profile on a network it knows', () => {
    for (const raw of [
      'https://www.instagram.com/p/AbC123/',
      'https://www.instagram.com/reels/',
      'https://www.instagram.com/',
      'https://x.com/persona_ej/status/1234567890',
      'https://x.com/home',
      'https://www.tiktok.com/@persona.ej/video/123',
      'https://vm.tiktok.com/AbC123/',
      'https://www.linkedin.com/feed/',
      'https://www.linkedin.com/in/',
      'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      'https://www.youtube.com/channel/abc',
      'https://www.facebook.com/groups/ejemplo',
      'https://www.facebook.com/share/AbC123/',
      'https://www.facebook.com/profile.php',
      'https://bsky.app/profile/persona.bsky.social/post/3abc',
      'https://t.me/+AbCdEfGh',
      'https://t.me/joinchat/AbCdEfGh',
      'https://www.threads.com/t/AbC123',
    ]) {
      expect(readSocial(raw), raw).toBeUndefined();
    }
  });

  it('refuses what is no web address, or hides someone’s password in one', () => {
    for (const raw of [
      '',
      '   ',
      'persona',
      '@persona',
      'ejemplo.test',
      'ana@ejemplo.test',
      'mailto:ana@ejemplo.test',
      'javascript:alert(1)//x.com/persona',
      'ftp://ejemplo.test/ana',
      'https://localhost/ana',
      'https://127.0.0.1/ana',
      'https://ana:clave@ejemplo.test/',
      'https://ejemplo.test/ana y luis',
      '@persona@ejemplo',
      '@persona@ejemplo.test@otro.test',
    ]) {
      expect(readSocial(raw), raw).toBeUndefined();
    }
  });

  it('isn’t fooled by an address that only looks like a network’s', () => {
    expect(readSocial('https://instagram.com.ejemplo.test/persona')?.network).toBe('other');
    expect(readSocial('https://notx.com/persona')?.network).toBe('other');
  });

  it('refuses one longer than what is kept', () => {
    const start = 'https://ejemplo.test/';
    expect(readSocial(start + 'a'.repeat(MAX_SOCIAL - start.length))).toBeDefined();
    expect(readSocial(start + 'a'.repeat(MAX_SOCIAL - start.length + 1))).toBeUndefined();
  });
});

describe('socialOn: a user name on the network it was said to be of', () => {
  it('writes its address, with or without its @', () => {
    for (const [network, typed, address] of [
      ['instagram', '@Persona.Ejemplo', 'https://instagram.com/persona.ejemplo'],
      ['x', 'persona_ej', 'https://x.com/persona_ej'],
      ['tiktok', '@persona.ej', 'https://tiktok.com/@persona.ej'],
      ['linkedin', 'begona-núñez', 'https://linkedin.com/in/begona-n%C3%BA%C3%B1ez'],
      ['youtube', 'canal-ejemplo', 'https://youtube.com/@canal-ejemplo'],
      ['facebook', 'persona.ejemplo', 'https://facebook.com/persona.ejemplo'],
      ['facebook', '100000000000001', 'https://facebook.com/profile.php?id=100000000000001'],
      ['bluesky', '@persona', 'https://bsky.app/profile/persona.bsky.social'],
      ['bluesky', 'persona.ejemplo.test', 'https://bsky.app/profile/persona.ejemplo.test'],
      ['mastodon', 'persona@social.ejemplo.test', 'https://social.ejemplo.test/@persona'],
      ['telegram', '@Persona_Ejemplo', 'https://t.me/persona_ejemplo'],
      ['threads', '@persona', 'https://threads.com/@persona'],
      ['other', 'ejemplo.test', 'https://ejemplo.test'],
    ] as const) {
      expect(socialOn(network, typed)?.address, `${network} ${typed}`).toBe(address);
      expect(socialOn(network, typed)?.network, `${network} ${typed}`).toBe(network);
    }
  });

  it('refuses one nobody can have there', () => {
    for (const [network, typed] of [
      ['instagram', 'persona-ejemplo'],
      ['x', 'persona.ejemplo'],
      ['x', 'a'.repeat(16)],
      ['tiktok', 'a'],
      ['linkedin', 'persona ejemplo'],
      ['youtube', 'ab'],
      ['facebook', 'ana'],
      ['bluesky', 'persona_ejemplo'],
      ['mastodon', '@persona'],
      ['telegram', '1persona'],
      ['threads', 'persona/hilo'],
      ['other', 'persona'],
      ['other', 'ana@ejemplo.test'],
      ['instagram', ''],
      ['instagram', '@'],
    ] as const) {
      expect(socialOn(network, typed), `${network} ${typed}`).toBeUndefined();
    }
  });

  it('takes a link too, if it is that network’s', () => {
    expect(socialOn('x', 'https://twitter.com/persona_ej')?.address).toBe(
      'https://x.com/persona_ej',
    );
    expect(socialOn('instagram', 'https://twitter.com/persona_ej')).toBeUndefined();
  });
});

describe('socialAsTyped: a stored one, to be changed', () => {
  it.each(PROFILES)('on %s, writes %s again just as it was', (network, address) => {
    const { typed, ...as } = socialAsTyped(address);
    expect(as.network).toBe(network);
    expect(socialOn(network, typed)?.address).toBe(address);
  });

  it('shows the user name when it is enough, and the address when it isn’t', () => {
    expect(socialAsTyped('https://instagram.com/persona').typed).toBe('@persona');
    expect(socialAsTyped('https://linkedin.com/company/ejemplo').typed).toBe(
      'https://linkedin.com/company/ejemplo',
    );
    expect(socialAsTyped('no es una dirección')).toEqual({
      network: 'other',
      typed: 'no es una dirección',
    });
  });
});

describe('socialSearch', () => {
  it('finds by a link, or by how a user name starts', () => {
    expect(socialSearch('https://www.instagram.com/Persona/')).toEqual({
      address: 'https://instagram.com/persona',
    });
    expect(socialSearch('@Persona_Ej')).toEqual({ starts: 'persona_ej' });
    expect(socialSearch('núñez')).toEqual({ starts: 'n%c3%ba%c3%b1ez' });
  });

  it('is nothing for too few letters, or what no user name has', () => {
    for (const raw of ['', 'an', '@an', 'ana maría', 'ana@ejemplo.test', '50%']) {
      expect(socialSearch(raw), raw).toBeUndefined();
    }
  });
});

it('every network but the last has its own kind of address', () => {
  expect(new Set(PROFILES.map(([network]) => network))).toEqual(new Set(NETWORKS));
});
