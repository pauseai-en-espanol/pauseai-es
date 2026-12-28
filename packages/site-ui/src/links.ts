/** The site's own pages and anchors. */
const OWN = /^(?:\/(?!\/)|#)/u;
/** Other sites, mail and phones. */
const OTHER = /^(?:https?:|mailto:|tel:)/iu;

/** Whether a link of a page's text leads to the site's own pages. */
export const isOwn = (href: string): boolean => OWN.test(href);
/** Whether it may be a link at all: anything else is only its words. */
export const isLink = (href: string | undefined): href is string =>
  href !== undefined && (OWN.test(href) || OTHER.test(href));
