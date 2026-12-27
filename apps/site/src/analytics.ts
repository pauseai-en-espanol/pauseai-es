export interface Analytics {
  /** The site as it is named in the analytics' own settings: a preview's visits are kept apart from the live site's. */
  domain: string;
  /** Where the visitor's browser says what it visited. */
  endpoint: string;
}

/**
 * PauseAI España's own Plausible (PLAN Q5), which counts visits without cookies, or undefined for an instance that
 * counts none: ANALYTICS_URL and ANALYTICS_DOMAIN, read at run time, since the same image serves every instance.
 */
export const analytics = (): Analytics | undefined => {
  const url = process.env.ANALYTICS_URL;
  const domain = process.env.ANALYTICS_DOMAIN;
  const address = url ? URL.parse(url) : null;
  if (!domain || !address || !/^https?:$/u.test(address.protocol)) {
    return undefined;
  }
  return { domain, endpoint: new URL('/api/event', address).href };
};
