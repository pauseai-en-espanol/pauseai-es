'use client';

import type { TranslationLanguage } from '@backoffice/domain/languages';

import { fill } from '@/fill';
import { FormError } from '@/ui/FormError';
import * as ui from '@/ui/styles';
import { useWrite } from '@/ui/useWrite';

import type { siteLanguageText } from './translation-text';

import { showLanguage } from './actions';

/** Offers the site in a language, or stops (ADR-0005 of the repository), for Publicación: on the site at once. */
export const LanguageSwitch = ({
  language,
  name,
  shown,
  text,
}: {
  language: TranslationLanguage;
  name: string;
  shown: boolean;
  text: ReturnType<typeof siteLanguageText>;
}) => {
  const write = useWrite(text.errors);
  const errorId = `idioma-${language}-error`;
  const said = { language: name };
  return (
    <div>
      <button
        type="button"
        className={shown ? ui.secondaryButton : ui.button}
        aria-label={fill(shown ? text.hideLabel : text.showLabel, said)}
        aria-disabled={write.pending}
        aria-describedby={write.error ? errorId : undefined}
        onClick={() =>
          void write.run(() => showLanguage(language, !shown), {
            done: fill(shown ? text.nowHidden : text.nowShown, said),
          })
        }
      >
        {shown ? text.hide : text.show}
      </button>
      <FormError id={errorId} message={write.error} />
    </div>
  );
};
