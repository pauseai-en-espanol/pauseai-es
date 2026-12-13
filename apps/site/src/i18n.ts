import { createTranslator } from 'use-intl/core';

import messages from '../messages/es.json' with { type: 'json' };

/** Every word the site shows, in Spanish only (ADR-0004): messages/es.json, read through use-intl. */
export const t = createTranslator({ locale: 'es', messages });
