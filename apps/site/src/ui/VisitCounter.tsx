'use client';

import { useEffect } from 'react';

import type { Analytics } from '@/analytics';

import { unsearched } from '@/search/unsearched';

let started = false;

/**
 * Tells the analytics of each page visited, without cookies, once the page is drawn; and of links to other sites,
 * downloads and forms sent, as the site before this one did. The code is Plausible's own package, served from here:
 * nothing of theirs loads. Without it, or without an answer, the page is the same.
 */
export const VisitCounter = ({ domain, endpoint }: Analytics) => {
  useEffect(() => {
    // Once for the whole visit: it follows the pages by itself, and refuses to start twice.
    if (started) {
      return;
    }
    started = true;
    import('@plausible-analytics/tracker')
      .then(({ init }) =>
        init({
          domain,
          endpoint,
          outboundLinks: true,
          fileDownloads: true,
          formSubmissions: true,
          logging: false,
          // What somebody looks for here is told to nobody.
          transformRequest: (told) => ({
            ...told,
            u: unsearched(told.u),
            ...(told.r && { r: unsearched(told.r) }),
          }),
        }),
      )
      .catch(() => undefined);
  }, [domain, endpoint]);
  return null;
};
