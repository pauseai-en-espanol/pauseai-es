import { createFormatter, createTranslator } from 'use-intl/core';

import { DEFAULT_LOCALE, type Locale, type Messages, messages } from './catalog.js';

export {
  DEFAULT_LOCALE,
  isLocale,
  type Locale,
  LOCALES,
  type Messages,
  messages,
} from './catalog.js';

/** Staff work in Spain: dates and times are shown in Madrid's time, whatever the server's zone. */
export const TIME_ZONE = 'Europe/Madrid';

/**
 * What getTranslator returns, for whatever takes a translator. An interface, not an alias: TypeScript writes an alias
 * out as use-intl's own type, which a package without use-intl can't name in its declarations (TS2883).
 */
export interface Translator extends ReturnType<typeof createTranslator<Messages>> {}

/** A translator usable anywhere: Next server components, API emails, the bot's replies. */
export const getTranslator = (locale: Locale = DEFAULT_LOCALE): Translator =>
  createTranslator({ locale, messages: messages[locale], timeZone: TIME_ZONE });

/**
 * Dates, times and numbers, in Spanish and Madrid's time. Typed by name: inferred, the declaration would name React's
 * types (use-intl's rich formatting), which a package without React can't.
 */
export const getFormatter = (locale: Locale = DEFAULT_LOCALE): ReturnType<typeof createFormatter> =>
  createFormatter({ locale, timeZone: TIME_ZONE });
