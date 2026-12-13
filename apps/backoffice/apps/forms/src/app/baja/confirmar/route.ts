import { postToApi } from '@/api';
import { isUnsubscribeToken } from '@/unsubscribe';
import { visitorAddress } from '@/visitor';

export const dynamic = 'force-dynamic';

/** The most a one-click post or the page's form carries: a token and a word. */
const MAX_BODY_BYTES = 2048;

/** The token, from the address (the header's link) or the page's form (`t`), and whether it's a one-click post. */
const tokenOf = async (
  request: Request,
): Promise<{ token: string | undefined; oneClick: boolean }> => {
  const fields = new URLSearchParams();
  const type = (request.headers.get('content-type') ?? '').toLowerCase();
  if (type.startsWith('application/x-www-form-urlencoded')) {
    for (const [name, value] of new URLSearchParams(
      (await request.text()).slice(0, MAX_BODY_BYTES),
    )) {
      fields.set(name, value);
    }
  } else if (type.startsWith('multipart/form-data')) {
    // RFC 8058 allows either encoding for the one-click post; its token is in the address.
    const data = await request.formData().catch(() => undefined);
    for (const [name, value] of data ?? []) {
      if (typeof value === 'string' && value.length <= MAX_BODY_BYTES) {
        fields.set(name, value);
      }
    }
  }
  return {
    token: new URL(request.url).searchParams.get('t') ?? fields.get('t') ?? undefined,
    oneClick: fields.get('List-Unsubscribe') === 'One-Click',
  };
};

/**
 * Saying no to email (member emails spec §7): a mail provider's one-click post (RFC 8058), with the token in the
 * address, or the page's button. Unlike the census's routes it takes a post from anywhere: the provider's servers send
 * no Origin of this host, and the token, which only that person's email carries, is what it needs. The answer is the
 * same whatever the token: 200 to the one-click post, the done page to a browser.
 */
export const POST = async (request: Request): Promise<Response> => {
  const { token, oneClick } = await tokenOf(request);
  const wellFormed = token !== undefined && isUnsubscribeToken(token);
  // The API answers the same for any token; anything else is it being unreachable, said as such.
  const recorded =
    !wellFormed ||
    (
      await postToApi(
        '/public/unsubscribe',
        { token },
        visitorAddress(request.headers.get('x-forwarded-for')),
      )
    ).status === 200;
  if (oneClick) {
    return new Response(null, {
      status: recorded ? 200 : 503,
      headers: { 'cache-control': 'no-store' },
    });
  }
  const location = recorded ? '/baja/hecho' : `/baja?t=${encodeURIComponent(token ?? '')}&error=1`;
  return new Response(null, { status: 303, headers: { location, 'cache-control': 'no-store' } });
};

/** A link opened rather than posted (an older client): the page that asks. */
export const GET = (request: Request): Response => {
  const token = new URL(request.url).searchParams.get('t');
  return new Response(null, {
    status: 303,
    headers: {
      location: token ? `/baja?t=${encodeURIComponent(token)}` : '/baja',
      'cache-control': 'no-store',
    },
  });
};
