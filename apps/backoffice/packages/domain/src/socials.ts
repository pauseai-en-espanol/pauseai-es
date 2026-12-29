import { visible } from './visible.js';

/**
 * Someone's profiles on social networks (PLAN R123), a volunteer's or a contact's. What is kept is the profile's
 * address, always written the same way whatever was typed or pasted (`https://instagram.com/persona`): that is what
 * tells one profile from another, says which network it is on and opens it. So a new network is a line here, not a
 * migration; the database only checks that it is a web address.
 */
export const NETWORKS = [
  'instagram',
  'x',
  'tiktok',
  'linkedin',
  'youtube',
  'facebook',
  'bluesky',
  'mastodon',
  'telegram',
  'threads',
  'other',
] as const;
export type Network = (typeof NETWORKS)[number];

export interface Social {
  network: Network;
  /** As stored: one way of writing each profile. */
  address: string;
  /** As people say it: `@persona`, `@persona@ejemplo.test`, or the address itself, without its `https://`. */
  name: string;
}

/** The longest address kept, as the database has it. */
export const MAX_SOCIAL = 300;

interface Rules {
  /** Its addresses' hosts, and whatever goes before them (`www.`, `m.`, `es.`). */
  hosts: readonly string[];
  /** What a link's path names, or undefined when it leads to something else: a post, a group, an invitation. */
  named: (path: readonly string[], url: URL) => string | undefined;
  /** The profile's path and name, or undefined when nobody can be called that there. */
  profile: (name: string) => { path: string; name: string } | undefined;
}

/** The only part of a path, unless it is one of the network's own pages. */
const alone =
  (...taken: readonly string[]) =>
  (path: readonly string[]): string | undefined =>
    path.length === 1 && !taken.includes(path[0]?.toLowerCase() ?? '') ? path[0] : undefined;

/** The only part of a path, which has to start with an @: without it, it isn't a profile. */
const aloneWithAt = (path: readonly string[]): string | undefined =>
  path.length === 1 && path[0]?.startsWith('@') ? path[0] : undefined;

/** A user name in lowercase, without its @, that is of the shape the network gives them; its profile at `before`. */
const user =
  (shape: RegExp, before = '') =>
  (raw: string) => {
    const name = raw.replace(/^@/u, '').toLowerCase();
    return shape.test(name) ? { path: `${before}${name}`, name: `@${name}` } : undefined;
  };

const LINKEDIN_NAME = /^[\p{L}\p{N}_-]{2,100}$/u;
const YOUTUBE_NAME = /^[\p{L}\p{N}_.·-]{3,30}$/u;
const HOST = /^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z][a-z0-9-]*[a-z0-9]$/u;

const RULES: Record<Exclude<Network, 'mastodon' | 'other'>, Rules> = {
  instagram: {
    hosts: ['instagram.com'],
    named: alone('p', 'reel', 'reels', 'stories', 'explore', 'accounts', 'direct', 'share', 'tv'),
    profile: user(/^[a-z0-9._]{1,30}$/u),
  },
  x: {
    hosts: ['x.com', 'twitter.com'],
    named: alone('home', 'search', 'explore', 'i', 'intent', 'hashtag', 'share', 'settings'),
    profile: user(/^[a-z0-9_]{1,15}$/u),
  },
  tiktok: {
    hosts: ['tiktok.com'],
    named: aloneWithAt,
    profile: user(/^[a-z0-9._]{2,24}$/u, '@'),
  },
  linkedin: {
    hosts: ['linkedin.com'],
    // Everything under a profile's address is that profile's.
    named: ([kind = '', name]) =>
      name !== undefined && ['in', 'company', 'school'].includes(kind.toLowerCase())
        ? `${kind.toLowerCase()}/${name}`
        : undefined,
    profile: (raw) => {
      const [kind, name] = raw.includes('/') ? raw.split('/') : ['in', raw.replace(/^@/u, '')];
      const lower = name?.toLowerCase() ?? '';
      return LINKEDIN_NAME.test(lower)
        ? { path: `${kind}/${encodeURIComponent(lower)}`, name: lower }
        : undefined;
    },
  },
  youtube: {
    hosts: ['youtube.com'],
    named: ([first = '', name]) =>
      first.startsWith('@')
        ? first
        : name !== undefined && ['channel', 'c', 'user'].includes(first)
          ? `${first}/${name}`
          : undefined,
    profile: (raw) => {
      const [kind = '', id = ''] = raw.split('/');
      if (kind === 'channel') {
        // The one name here with capitals that count.
        return /^UC[\w-]{22}$/u.test(id) ? { path: raw, name: id } : undefined;
      }
      const name = (id === '' ? kind : id).replace(/^@/u, '').toLowerCase();
      if (!YOUTUBE_NAME.test(name)) {
        return undefined;
      }
      return id === ''
        ? { path: `@${encodeURIComponent(name)}`, name: `@${name}` }
        : { path: `${kind}/${encodeURIComponent(name)}`, name };
    },
  },
  facebook: {
    hosts: ['facebook.com', 'fb.com'],
    named: (path, url) =>
      path[0] === 'profile.php'
        ? (url.searchParams.get('id') ?? undefined)
        : path[0] === 'people'
          ? path[2]
          : alone(
              'groups',
              'events',
              'watch',
              'share',
              'sharer',
              'marketplace',
              'pages',
              'login',
            )(path),
    profile: (raw) => {
      const name = raw.replace(/^@/u, '').toLowerCase();
      // Whoever has no name of their own has a number.
      return /^\d{5,20}$/u.test(name)
        ? { path: `profile.php?id=${name}`, name }
        : /^[a-z0-9.]{5,50}$/u.test(name)
          ? { path: name, name }
          : undefined;
    },
  },
  bluesky: {
    hosts: ['bsky.app'],
    named: (path) => (path.length === 2 && path[0] === 'profile' ? path[1] : undefined),
    profile: (raw) => {
      const typed = raw.replace(/^@/u, '').toLowerCase();
      // A name is a web address, and one without dots is Bluesky's own.
      const name = typed.includes('.') ? typed : `${typed}.bsky.social`;
      return HOST.test(name) ? { path: `profile/${name}`, name: `@${name}` } : undefined;
    },
  },
  telegram: {
    hosts: ['t.me', 'telegram.me'],
    // `t.me/s/canal` is a channel as the web shows it.
    named: (path) =>
      alone(
        'joinchat',
        'addstickers',
        'share',
        'proxy',
        's',
        'c',
      )(path.length === 2 && path[0] === 's' ? path.slice(1) : path),
    profile: user(/^[a-z][a-z0-9_]{3,31}$/u),
  },
  threads: {
    hosts: ['threads.com', 'threads.net'],
    named: aloneWithAt,
    profile: user(/^[a-z0-9._]{1,30}$/u, '@'),
  },
};
const RULED = Object.keys(RULES) as (keyof typeof RULES)[];

/** Sites that write someone's page as Mastodon does (`/@persona`) and aren't: the rest that do are of its kind. */
const NOT_MASTODON = ['medium.com', 'substack.com'];

const isAt = (host: string, of: readonly string[]): boolean =>
  of.some((known) => host === known || host.endsWith(`.${known}`));

const kept = (social: Social): Social | undefined =>
  social.address.length <= MAX_SOCIAL ? social : undefined;

/** Someone on a server of Mastodon's kind: `persona@ejemplo.test`, with or without an @ before. */
const onMastodon = (raw: string): Social | undefined => {
  const [name = '', server = '', ...rest] = raw.replace(/^@/u, '').toLowerCase().split('@');
  return rest.length === 0 &&
    /^[a-z0-9_](?:[a-z0-9_.-]{0,62}[a-z0-9_])?$/u.test(name) &&
    HOST.test(server)
    ? kept({
        network: 'mastodon',
        address: `https://${server}/@${name}`,
        name: `@${name}@${server}`,
      })
    : undefined;
};

/** Someone's profile on a network whose rules are here, by its name there. */
const on = (network: keyof typeof RULES, name: string): Social | undefined => {
  const profile = RULES[network].profile(name);
  return (
    profile &&
    kept({
      network,
      address: `https://${RULES[network].hosts[0] ?? ''}/${profile.path}`,
      name: profile.name,
    })
  );
};

/** What was typed as an address: with its `https://`, or as people say one (`instagram.com/persona`). */
const linkOf = (raw: string): URL | undefined => {
  const value = visible(raw).trim();
  const written = /^https?:\/\//iu.test(value)
    ? value
    : /^[a-z0-9-]+(?:\.[a-z0-9-]+)+\//iu.test(value)
      ? `https://${value}`
      : undefined;
  if (written === undefined || /\s/u.test(written) || !URL.canParse(written)) {
    return undefined;
  }
  const url = new URL(written);
  return HOST.test(url.hostname) && url.username === '' && url.password === '' ? url : undefined;
};

const decoded = (part: string): string => {
  try {
    return decodeURIComponent(part);
  } catch {
    return part;
  }
};

/** The profile a link leads to: undefined for one that isn't a profile's on a network we know. */
const fromLink = (url: URL): Social | undefined => {
  const path = url.pathname
    .split('/')
    .filter((part) => part !== '')
    .map(decoded);
  const network = RULED.find((each) => isAt(url.hostname, RULES[each].hosts));
  if (network !== undefined) {
    const name = RULES[network].named(path, url);
    return name === undefined ? undefined : on(network, name);
  }
  const at = path.length === 1 && path[0]?.startsWith('@') ? path[0].slice(1) : undefined;
  if (at !== undefined && !isAt(url.hostname, NOT_MASTODON)) {
    // One server shows another's people too, with where they are from.
    const social = onMastodon(at.includes('@') ? at : `${at}@${url.host}`);
    if (social) {
      return social;
    }
  }
  const rest = `${url.host}${url.pathname.replace(/\/+$/u, '')}${url.search}`;
  return kept({
    network: 'other',
    address: `${url.protocol}//${rest}`,
    name: rest.replace(/^www\./u, ''),
  });
};

/**
 * The profile what was typed names by itself: a link to one, or a name with its server (`@persona@ejemplo.test`), which
 * is Mastodon's way. Undefined for a user name alone, which says nothing of its network (`socialOn`), and for a link
 * to something else.
 */
export const readSocial = (raw: string): Social | undefined => {
  const url = linkOf(raw);
  if (url) {
    return fromLink(url);
  }
  const value = visible(raw).trim();
  return value.startsWith('@') ? onMastodon(value) : undefined;
};

/** The profile of whoever is called that on this network, or the one a link to it leads to. */
export const socialOn = (network: Network, raw: string): Social | undefined => {
  const value = visible(raw).trim();
  if (linkOf(value)) {
    const social = readSocial(value);
    return social?.network === network ? social : undefined;
  }
  if (value === '' || /[\s/]/u.test(value)) {
    return undefined;
  }
  if (network === 'other') {
    return value.includes('@') ? undefined : readSocial(`${value}/`);
  }
  return network === 'mastodon' ? onMastodon(value) : on(network, value);
};

/** A stored address as a form shows it to be changed: the user name when that is enough to write it again. */
export const socialAsTyped = (address: string): { network: Network; typed: string } => {
  const social = readSocial(address);
  return social === undefined
    ? { network: 'other', typed: address }
    : {
        network: social.network,
        typed:
          social.network !== 'other' &&
          socialOn(social.network, social.name)?.address === social.address
            ? social.name
            : social.address,
      };
};

/** The fewest letters a search finds a profile by. */
export const SOCIAL_SEARCH_LETTERS = 3;

/**
 * What a search finds someone's profiles by: the one address a link leads to, or the start of a user name, as the
 * address has it, in lowercase. Undefined for what can't be either.
 */
export const socialSearch = (raw: string): { address: string } | { starts: string } | undefined => {
  const social = readSocial(raw);
  if (social) {
    return { address: social.address };
  }
  const name = visible(raw).trim().replace(/^@/u, '');
  return name.length >= SOCIAL_SEARCH_LETTERS && /^[\p{L}\p{N}._-]+$/u.test(name)
    ? { starts: encodeURIComponent(name.toLowerCase()).toLowerCase() }
    : undefined;
};
