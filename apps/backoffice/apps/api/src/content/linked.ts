import { sectionsOf } from '@backoffice/domain/content';
import { outsideLinks, type SiteLink, siteLinks } from '@backoffice/domain/links';
import { setImmediate } from 'node:timers/promises';

/** What a version has that a link may lead to, and where its own lead. */
export interface Linked {
  anchors: string[];
  links: SiteLink[];
  /** Those to other sites. */
  outside: string[];
}

/** A version of a page's or a doubt's, with its texts, the one with headings first, and its address. */
export interface Version {
  id: string;
  path: string;
  texts: readonly (string | null)[];
}

/**
 * What each version says of its links, read once: a version never changes (content spec §3), and reading all the site's
 * texts takes a second or two, for which whoever opens a page would wait. By its address too, since a link to a part of
 * the page itself has it.
 */
const known = new Map<string, Linked>();
const keyOf = ({ id, path }: Version): string => `${id} ${path}`;

/** Those of each of these versions, in their order. Only these are kept for the next time. */
export const linkedOf = async (versions: readonly Version[]): Promise<Linked[]> => {
  const all: Linked[] = [];
  for (const version of versions) {
    const key = keyOf(version);
    let linked = known.get(key);
    if (linked === undefined) {
      const texts = version.texts.map((text) => text ?? '');
      linked = {
        anchors: sectionsOf(texts[0] ?? '').map(({ anchor }) => anchor),
        links: siteLinks(texts, version.path),
        outside: outsideLinks(texts),
      };
      known.set(key, linked);
      // So that whatever else is asked for meanwhile isn't held back.
      await setImmediate();
    }
    all.push(linked);
  }
  const now = new Set(versions.map(keyOf));
  for (const key of known.keys()) {
    if (!now.has(key)) {
      known.delete(key);
    }
  }
  return all;
};
