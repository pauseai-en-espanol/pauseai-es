import { feedPicture } from '@/backoffice/client';

/**
 * The picture of something the home page shows from elsewhere (content spec §3c): the backoffice's own copy, small and
 * drawn anew, so a visitor's browser asks nothing of the newsletter's or YouTube's. An address is one picture's for good.
 */
export const dynamic = 'force-dynamic';

const UUID = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/u;
const VERSION = /^[\da-f]{16}$/u;

export const GET = async (
  _request: Request,
  { params }: { params: Promise<{ id: string; version: string }> },
): Promise<Response> => {
  const { id, version } = await params;
  const picture =
    UUID.test(id) && VERSION.test(version) ? await feedPicture(id, version) : undefined;
  return picture
    ? new Response(picture, {
        headers: {
          'content-type': 'image/webp',
          'cache-control': 'public, max-age=31536000, immutable',
        },
      })
    : new Response(null, { status: 404 });
};
