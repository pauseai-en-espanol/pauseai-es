import { AUTHORED_STYLE, type FontBook, render, type Rendered } from '@pauseai-es/merch-core';
import { useDeferredValue, useEffect, useMemo, useState } from 'react';

import { designBySlug, FAMILIES, familyById, loadFront, loadPortrait } from './assets';
import { isShort, isValidUrl, type Settings, teeOf } from './settings';
import { frontKey } from './thumbs';

/** The files a tee is drawn from: its design's front and, unless it's the authored one, its portrait. */
interface Sources {
  canonical: string;
  key: string;
  portrait?: string;
}

/** A tee and what it prints. */
export interface Print {
  canonical: string;
  rendered: Rendered;
  settings: Settings;
}

const personOf = (s: Settings) =>
  s.portraitStyle === AUTHORED_STYLE ? undefined : designBySlug(s.slug).portrait?.person;

const sourcesKey = (s: Settings) => {
  const person = personOf(s);
  const front = frontKey({ lang: s.lang, short: isShort(s), slug: s.slug });
  return person ? `${front}|${person}/${s.portraitStyle}` : front;
};

const loadSources = async (s: Settings): Promise<Sources> => {
  const person = personOf(s);
  const [canonical, portrait] = await Promise.all([
    loadFront(s.slug, s.lang, isShort(s)),
    person
      ? loadPortrait(person, s.portraitStyle).catch((error: unknown) => {
          // Never leave the preview loading: print the authored finish instead.
          console.error(error);
          return undefined;
        })
      : undefined,
  ]);
  return { canonical, key: sourcesKey(s), portrait };
};

const draw = (s: Settings, { canonical, portrait }: Sources, fonts: FontBook): null | Print => {
  const family = familyById(s.familyId);
  try {
    const rendered = render({
      canonical,
      edits: s.edits,
      families: FAMILIES,
      family,
      fonts,
      plain: s.plain,
      portrait,
      tee: teeOf(s),
      tracking: s.tracking ? { source: designBySlug(s.slug).utmSource } : false,
      url: isValidUrl(s.url) ? s.url : family.url,
      wordmark: s.wordmark,
    });
    return { canonical, rendered, settings: s };
  } catch (error) {
    console.error(error);
    return null;
  }
};

/**
 * What a tee prints, redrawn as it changes. `print` is this tee's, or null
 * while it loads; `shown` keeps the last one meanwhile, so the picture never
 * blinks.
 */
export const usePrint = (
  settings: Settings,
  fonts: FontBook | null,
): { canonical: null | string; print: null | Print; shown: null | Print } => {
  const [sources, setSources] = useState<null | Sources>(null);
  const key = sourcesKey(settings);
  useEffect(() => {
    let alive = true;
    void loadSources(settings).then((loaded) => {
      if (alive) setSources(loaded);
    });
    return () => {
      alive = false;
    };
    // `key` names the files the settings need.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  // Drawing takes a moment: typing goes first.
  const deferred = useDeferredValue(settings);
  const print = useMemo(
    () => (fonts && sources?.key === sourcesKey(deferred) ? draw(deferred, sources, fonts) : null),
    [fonts, sources, deferred],
  );
  const [shown, setShown] = useState<null | Print>(null);
  if (print && print !== shown) setShown(print);

  return {
    canonical: sources?.key === key ? sources.canonical : null,
    print,
    shown: print ?? shown,
  };
};
