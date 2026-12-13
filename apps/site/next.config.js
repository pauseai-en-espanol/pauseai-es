import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const appDir = dirname(fileURLToPath(import.meta.url));

/**
 * The Content Security Policy, the same for every page: pages are rendered once and kept (ADR-0003), so they can't
 * carry a nonce of their own, and Next.js's inline scripts need 'unsafe-inline'. What protects the site is that it
 * renders content as React elements, never as HTML (ADR-0004), and that nothing but its own origin and Global's join
 * form loads. Development adds 'unsafe-eval' for React's refresh.
 */
const contentSecurityPolicy = (development) =>
  [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${development ? " 'unsafe-eval'" : ''}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    'frame-src https://pauseai.info',
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; ');

const securityHeaders = (development) => [
  { key: 'Content-Security-Policy', value: contentSecurityPolicy(development) },
  { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()',
  },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  // Trace dependencies from the monorepo root so the standalone output includes workspace packages.
  outputFileTracingRoot: join(appDir, '../..'),
  poweredByHeader: false,
  // No images yet (the backoffice's step C4 brings them, resized there): no optimizer.
  images: { unoptimized: true },
  experimental: {
    // Pages rendered on first visit are kept in memory, never written next to the build: the container's root
    // filesystem is read-only. A restart renders them again from the backoffice.
    isrFlushToDisk: false,
  },
  reactStrictMode: true,
  headers: async () => [
    { source: '/:path*', headers: securityHeaders(process.env.NODE_ENV === 'development') },
  ],
};

export default nextConfig;
