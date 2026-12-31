import type { SiteLanguage } from '@backoffice/domain/languages';

import { createTranslator } from 'use-intl/core';

import ca from '../messages/ca.json' with { type: 'json' };
import es from '../messages/es.json' with { type: 'json' };
import eu from '../messages/eu.json' with { type: 'json' };
import gl from '../messages/gl.json' with { type: 'json' };

const translator = (locale: SiteLanguage, messages: typeof es) =>
  createTranslator({ locale, messages });

/** The words the site itself says, in one of its languages. */
export type Words = ReturnType<typeof translator>;

const WORDS: Record<SiteLanguage, Words> = {
  es: translator('es', es),
  ca: translator('ca', ca),
  gl: translator('gl', gl),
  eu: translator('eu', eu),
};

/** Every word the site says that isn't the backoffice's (ADR-0005): messages/<language>.json, read through use-intl. */
export const wordsIn = (language: SiteLanguage): Words => WORDS[language];
