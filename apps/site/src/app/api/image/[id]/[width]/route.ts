import { siteImage } from '@/backoffice/client';

/**
 * A picture of the site's own (content spec §3), in one of the widths it is drawn in: the backoffice has them, and this
 * app is the only one that asks it. An address is one picture's for good, and gone once nothing on the site has it.
 */
export const dynamic = 'force-dynamic';

const UUID = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/u;
const WIDTH = /^[1-9]\d{0,3}$/u;

export const GET = async (
  _request: Request,
  { params }: { params: Promise<{ id: string; width: string }> },
): Promise<Response> => {
  const { id, width } = await params;
  const image = UUID.test(id) && WIDTH.test(width) ? await siteImage(id, width) : undefined;
  return image
    ? new Response(image, {
        headers: {
          'content-type': 'image/webp',
          'cache-control': 'public, max-age=31536000, immutable',
        },
      })
    : new Response(null, { status: 404 });
};
