import type { Section } from '@backoffice/domain/section-pages';

import { getTranslator } from '@backoffice/i18n/messages';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { contentText } from './text';
import { WhereField } from './WhereField';

const sections: Section[] = [
  { id: 'r', path: '/riesgos', title: 'Riesgos', view: 'cards', themes: [] },
  { id: 'd', path: '/dudas', title: 'Dudas', view: 'questions', themes: [] },
];
const chosen = (path: string) =>
  /<option value="([^"]*)" selected="">/u.exec(
    renderToStaticMarkup(
      createElement(WhereField, {
        id: 'donde',
        path,
        onPath: () => undefined,
        sections,
        text: contentText(getTranslator()).editor,
      }),
    ),
  )?.[1];

describe('where a new page goes', () => {
  it('is what its address says, while it’s written and after', () => {
    expect(chosen('')).toBe('');
    expect(chosen('/riesgos/')).toBe('/riesgos');
    expect(chosen('/dudas/apagarla')).toBe('/dudas');
    expect(chosen('/dudas')).toBe('');
    expect(chosen('/riesgos/empleo/datos')).toBe('');
  });
});
