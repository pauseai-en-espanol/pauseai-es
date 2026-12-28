import { SITE_TOKEN_HEADER } from '@backoffice/domain/site';

/** Tells the site to drop some of its cached reads (`siteTags`), once the change is committed. */
export type RefreshSite = (tags: readonly string[]) => void;

export interface SiteRefresherOptions {
  /** The site's refresh route, inside the cluster (SITE_REFRESH_URL). */
  url: string;
  /** The secret shared with the site (SITE_TOKEN). */
  token: string;
  /** Told when the site couldn't be told: its pages stay as they were until its cache runs out on its own. */
  onFailure: (error: unknown) => void;
  fetch?: typeof fetch;
  timeoutMs?: number;
}

/**
 * The refresh call (content spec §6): a POST of the tags to drop, with the shared secret. Nothing waits for it, so
 * publishing is never held up by the site, nor undone when the site can't be reached: the failure is reported, and
 * the site's own cache lifetime puts it right later.
 */
export const tellSite =
  ({ url, token, onFailure, fetch: send = fetch, timeoutMs = 5_000 }: SiteRefresherOptions) =>
  async (tags: readonly string[]): Promise<void> => {
    if (tags.length === 0) {
      return;
    }
    await send(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', [SITE_TOKEN_HEADER]: token },
      body: JSON.stringify({ tags: [...new Set(tags)] }),
      redirect: 'error',
      signal: AbortSignal.timeout(timeoutMs),
    })
      .then(async (response) => {
        await response.body?.cancel();
        if (!response.ok) {
          onFailure(new Error(`The site answered ${response.status} to a refresh`));
        }
      })
      .catch((error: unknown) => onFailure(error));
  };

/** The same, for a route: nothing waits for it. */
export const siteRefresher = (options: SiteRefresherOptions): RefreshSite => {
  const tell = tellSite(options);
  return (tags) => {
    void tell(tags);
  };
};
