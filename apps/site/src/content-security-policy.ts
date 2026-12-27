import type { Analytics } from './analytics';

/**
 * The Content Security Policy, the same for every page: pages are rendered once and kept (ADR-0003), so they can't
 * carry a nonce of their own, and Next.js's inline scripts need 'unsafe-inline'. What protects the site is that it
 * renders content as React elements, never as HTML (ADR-0004), and that nothing but its own origin and Global's join
 * form loads. A page speaks to its own origin and, where visits are counted, to the analytics. Development adds
 * 'unsafe-eval' for React's refresh.
 */
export const contentSecurityPolicy = (
  analytics: Analytics | undefined,
  development = false,
): string =>
  [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${development ? " 'unsafe-eval'" : ''}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    `connect-src 'self'${analytics ? ` ${new URL(analytics.endpoint).origin}` : ''}`,
    'frame-src https://pauseai.info',
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; ');
