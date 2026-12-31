import {
  AUTHORED_STYLE,
  type ColourRule,
  type LogoFamily,
  paintTone,
  plainText,
  PORTRAIT_STYLES,
  type PortraitStyle,
  recolourFront,
  ruleFor,
  RULES,
  swapPortrait,
} from '@pauseai-es/merch-core';
import { useEffect, useState } from 'react';

import { designBySlug, FAMILIES, familyById, type Lang, loadFront, loadPortrait } from './assets';
import { type Settings, teeOf } from './settings';

/**
 * Pictures of what the choices print: design fronts for the catalogue, and
 * the option cards' thumbnails, as they print on the tee being changed.
 */

/** A front to show: a design in a language, full or its short variant. */
export interface FrontRef {
  lang: Lang;
  short: boolean;
  slug: string;
}

export const frontKey = ({ lang, short, slug }: FrontRef) =>
  `${slug}/${lang}${short ? '/short' : ''}`;

/** These fronts' sources, keyed by frontKey: each loads once and stays. */
export const useFronts = (refs: FrontRef[]): Record<string, string> => {
  const [loaded, setLoaded] = useState<Record<string, string>>({});
  const wanted = refs.map(frontKey).toSorted().join('|');
  useEffect(() => {
    let alive = true;
    const missing = refs.filter((r) => !(frontKey(r) in loaded));
    if (missing.length === 0) return;
    void Promise.all(
      missing.map(async (r) => [frontKey(r), await loadFront(r.slug, r.lang, r.short)] as const),
    ).then((entries) => {
      if (alive) setLoaded((had) => ({ ...had, ...Object.fromEntries(entries) }));
    });
    return () => {
      alive = false;
    };
    // `wanted` names the refs; `loaded` only grows.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [wanted]);
  return loaded;
};

/** A person's drawing in these finishes (the authored one is already in every front). */
const usePortraits = (
  persons: string[],
  styles: readonly PortraitStyle[],
): Record<string, string> => {
  const [loaded, setLoaded] = useState<Record<string, string>>({});
  const wanted = persons
    .flatMap((p) => styles.map((s) => `${p}/${s}`))
    .toSorted()
    .join('|');
  useEffect(() => {
    let alive = true;
    const missing = wanted ? wanted.split('|').filter((key) => !(key in loaded)) : [];
    if (missing.length === 0) return;
    void Promise.all(
      missing.map(async (key) => {
        const [person, style] = key.split('/') as [string, PortraitStyle];
        return [key, await loadPortrait(person, style)] as const;
      }),
    ).then((entries) => {
      if (alive) setLoaded((had) => ({ ...had, ...Object.fromEntries(entries) }));
    });
    return () => {
      alive = false;
    };
    // `wanted` names the drawings; `loaded` only grows.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [wanted]);
  return loaded;
};

/** A front as it prints on this tee, with the portrait in `finish` when given. */
const thumbnail = (
  svg: string,
  look: { family: LogoFamily; rule: ColourRule; teeHex: string },
  finish?: string,
): string => {
  const front = recolourFront(finish ? swapPortrait(svg, finish) : svg, look.rule, {
    known: FAMILIES,
    use: look.family,
  });
  return finish ? paintTone(front, look.rule, look.teeHex) : front;
};

/** Thumbnails kept: enough for every option card and a few looks back. */
const KEPT = 48;
const kept = new Map<string, string>();

/**
 * make(), remembered under `key` (least recently used goes first). Recolouring
 * a front is the costly part of a thumbnail; `key` must name everything that
 * changes the result.
 */
const remembered = (key: string, make: () => string): string => {
  const hit = kept.get(key);
  if (hit !== undefined) {
    kept.delete(key);
    kept.set(key, hit);
    return hit;
  }
  const value = make();
  kept.set(key, value);
  if (kept.size > KEPT) kept.delete(kept.keys().next().value ?? key);
  return value;
};

/**
 * A tee's option cards: each front in `refs` as it prints on this tee (its
 * colour, logo and portrait finish), with the text highlighted or plain.
 */
export const usePictures = (settings: Settings, refs: FrontRef[]) => {
  const sources = useFronts(refs);
  const person = designBySlug(settings.slug).portrait?.person;
  const drawings = usePortraits(person ? [person] : [], PORTRAIT_STYLES);
  const { familyId, portraitStyle: style } = settings;
  const finish = person && style !== AUTHORED_STYLE ? drawings[`${person}/${style}`] : undefined;
  const tee = teeOf(settings);
  const rule = ruleFor(tee);

  const picture = (ref: FrontRef, plain = settings.plain): string => {
    const svg = sources[frontKey(ref)];
    if (!svg) return '';
    const key = [
      frontKey(ref),
      familyId,
      rule.key,
      plain,
      tee.hex,
      finish ? style : AUTHORED_STYLE,
    ];
    return remembered(key.join('|'), () =>
      thumbnail(
        svg,
        {
          family: familyById(familyId),
          rule: plain ? plainText(RULES[rule.key]) : RULES[rule.key],
          teeHex: tee.hex,
        },
        finish,
      ),
    );
  };
  return { drawings, picture, sources };
};

/** What a front says, from its <title>: the words and, for a quote, who said them. */
export const wordsOf = (svg: string | undefined): { speaker?: string; words: string } => {
  const title = /<title>([^<]*)<\/title>/
    .exec(svg ?? '')?.[1]
    ?.replaceAll('&amp;', '&')
    .trim();
  const [words = '', speaker] = (title ?? '').split(' — ');
  return { speaker, words };
};
