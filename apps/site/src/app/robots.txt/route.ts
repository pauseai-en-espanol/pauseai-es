import { indexable } from '@/indexing';
import { origin } from '@/social/metadata';

// Read at run time: a preview and the live site run the same image (indexing.ts).
export const dynamic = 'force-dynamic';

/**
 * Who reads a link to draw its card where it's shared, never to index it. A preview lets them in, or a link to it would
 * have no card: X, Facebook and LinkedIn do as robots.txt says.
 */
const CARD_READERS = [
  'Twitterbot',
  'facebookexternalhit',
  'Facebot',
  'LinkedInBot',
  'WhatsApp',
  'TelegramBot',
  'Discordbot',
  'Slackbot',
];

const PREVIEW = `${CARD_READERS.map((agent) => `User-agent: ${agent}\n`).join('')}Allow: /

User-agent: *
Disallow: /
`;

export function GET(): Response {
  const body = indexable()
    ? `User-agent: *\nAllow: /\n\nSitemap: ${origin()}/sitemap.xml\n`
    : PREVIEW;
  return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
}
