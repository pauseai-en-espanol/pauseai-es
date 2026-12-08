/** An address of the site, as the database takes it (content spec §3): lower case segments, single hyphens. */
export const SITE_PATH = /^(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)+$/u;
