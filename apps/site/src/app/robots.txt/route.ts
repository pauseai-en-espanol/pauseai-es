import { indexable } from '@/indexing';

// Read at run time: a preview and the live site run the same image (indexing.ts).
export const dynamic = 'force-dynamic';

export function GET(): Response {
  const body = indexable() ? 'User-agent: *\nAllow: /\n' : 'User-agent: *\nDisallow: /\n';
  return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
}
