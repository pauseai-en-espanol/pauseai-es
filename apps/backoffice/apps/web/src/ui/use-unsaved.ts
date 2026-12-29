'use client';

import { useEffect } from 'react';

/** Whether an address is another page than this one: not a part of it, nor another view of it (`vista`, use-view.ts). */
const isElsewhere = (address: string): boolean => {
  const [there, here] = [address, window.location.href].map((one) => {
    const url = new URL(one);
    url.searchParams.delete('vista');
    return `${url.origin}${url.pathname}?${url.searchParams}`;
  });
  return there !== here;
};

/** Whether a press leads out of this page, through a link of this app's. */
const wayOut = (event: MouseEvent): boolean => {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
    return false;
  }
  const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
  return (
    link instanceof HTMLAnchorElement &&
    (link.target === '' || link.target === '_self') &&
    !link.hasAttribute('download') &&
    // Another site is another document, which the browser asks about itself.
    link.origin === window.location.origin &&
    isElsewhere(link.href)
  );
};

/**
 * Asks before what is written and not saved is lost: on closing or reloading the page, which the browser asks in its own
 * words, on following a link and, where the browser lets a page say so, on going back.
 */
export const useUnsaved = (isUnsaved: boolean, question: string) => {
  useEffect(() => {
    if (!isUnsaved) {
      return undefined;
    }
    const isStaying = () => !window.confirm(question);
    const onUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    const onClick = (event: MouseEvent) => {
      if (wayOut(event) && isStaying()) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    const onNavigate = (event: NavigateEvent) => {
      if (
        event.navigationType === 'traverse' &&
        event.cancelable &&
        isElsewhere(event.destination.url) &&
        isStaying()
      ) {
        event.preventDefault();
      }
    };
    // Safari and Firefox have had it only since 2026.
    const { navigation } = window as Partial<Pick<Window, 'navigation'>>;
    window.addEventListener('beforeunload', onUnload);
    // Before React's own, which would have gone already.
    document.addEventListener('click', onClick, { capture: true });
    navigation?.addEventListener('navigate', onNavigate);
    return () => {
      window.removeEventListener('beforeunload', onUnload);
      document.removeEventListener('click', onClick, { capture: true });
      navigation?.removeEventListener('navigate', onNavigate);
    };
  }, [isUnsaved, question]);
};
