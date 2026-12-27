import brands from './messages/brands.es.json' with { type: 'json' };
import drawings from './messages/icons.es.json' with { type: 'json' };

/**
 * What the site's icons are called when one is chosen (content spec §3b): by Font Awesome's name, theirs in Spanish and,
 * after a bar, other words someone may look for it by. Of the brands, the ones whose name isn't Font Awesome's with a
 * capital, or that are looked for by other words. Apart from the rest of the messages, for its size: a browser loads it
 * with the icons' drawings, when someone goes to choose one.
 */
export const iconWords: {
  brands: Readonly<Record<string, string>>;
  drawings: Readonly<Record<string, string>>;
} = { brands, drawings };
