import { browserOptions } from '@backoffice/observability/browser';
import { init } from '@sentry/nextjs';

import { ASKED } from './shell/asked-page';

// Browser error tracking (ADR-0003), in production builds only. Events go to the relay on this host, never to
// GlitchTip directly, and the browser never sees the real DSN.
init({
  ...browserOptions,
  release: process.env.APP_RELEASE,
  enabled: process.env.NODE_ENV === 'production',
});

/** Next.js calls it as a page is asked for, by a link, the browser's buttons or the app itself: Opening.tsx says so. */
export const onRouterTransitionStart = (address: string): void => {
  window.dispatchEvent(new CustomEvent(ASKED, { detail: address }));
};
