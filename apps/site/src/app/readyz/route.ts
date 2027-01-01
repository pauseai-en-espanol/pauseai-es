import { readEverything } from '@/backoffice/client';
import { prepareSearch } from '@/search/search';

/**
 * Kubernetes' readiness probe: a new process takes no visitors until it has read everything the site shows, so a
 * release never answers with an error what the version before it was showing. The reads run on their own, begun by the
 * first probe; once they are done the process stays ready, whatever happens to the backoffice later.
 */
export const dynamic = 'force-dynamic';

let state: 'cold' | 'reading' | 'ready' = 'cold';

const warm = async (): Promise<void> => {
  state = 'reading';
  try {
    await readEverything();
    await prepareSearch();
    state = 'ready';
  } catch (error) {
    console.error(`Not ready, the site's content couldn't be read: ${String(error)}`);
    state = 'cold';
  }
};

export const GET = (): Response => {
  if (state === 'cold') {
    void warm();
  }
  return Response.json({ status: state }, { status: state === 'ready' ? 200 : 503 });
};
