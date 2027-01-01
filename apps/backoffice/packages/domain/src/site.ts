/**
 * What the backoffice and the site share about the site's reads (content spec §6). The site caches what it reads from
 * the API's site routes under these names, and the API names them when it tells the site what to refresh.
 */

/** The site's cached reads, by name: one per address, and those there is one of. */
export const siteTags = {
  /** The page at an address, or that there is none. */
  content: (path: string): string => `content:${path}`,
  /** Every page, as the lists need them: the sections, the sitemap and the search read it. */
  pages: 'pages',
  /** Every redirect. */
  redirects: 'redirects',
  /** The menu, the footer and the channels, with the addresses of the pages they lead to. */
  navigation: 'navigation',
  /** The home page, with the addresses of the pages it leads to and what its feeds brought. */
  home: 'home',
  /** The notice over the header. */
  notice: 'notice',
  /** The languages the site is offered in besides Spanish (ADR-0005 of the repository). */
  languages: 'languages',
  /**
   * Every page in another language, and the site's short texts in it: what of one isn't words is its
   * original's, which also says whether it's behind, so a change in any original refreshes them all.
   */
  translations: 'translations',
} as const;

/**
 * The header the secret shared by the API and the site travels in, both ways (ADR-0002 §7): the site sends it with
 * every read, the API with every refresh.
 */
export const SITE_TOKEN_HEADER = 'x-backoffice-site-token';
