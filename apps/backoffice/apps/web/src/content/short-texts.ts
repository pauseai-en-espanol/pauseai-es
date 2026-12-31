import { earlierOf } from '@backoffice/domain/short-texts';

import type { ShortTexts, TextTranslation, TextUnit } from './types';

/** The editor of the site's short texts in another language (ADR-0005 of the repository), without its drawing. */

export interface TextGroup extends Omit<TextUnit, 'texts'> {
  rows: TextRow[];
}
/** A text to translate, with its translation as it was saved and as the site says it. */
export interface TextRow extends TextTranslation {
  /** One that said nearly the same, with its translation: what this one said before, where it has none of its own. */
  earlier: { spanish: string; text: string } | undefined;
}

/** What there is to translate, in the site's order. */
export const textGroups = ({ units, translations }: ShortTexts): TextGroup[] => {
  const known = new Map(translations.map((one) => [one.spanish, one]));
  const asked = new Set(units.flatMap(({ texts }) => texts));
  const left = new Map(
    translations.flatMap(({ spanish, draft, shown }) => {
      const text = draft ?? shown;
      return asked.has(spanish) || text === null ? [] : [[spanish, text]];
    }),
  );
  const earlier = (spanish: string) => {
    const before = earlierOf(spanish, [...left.keys()]);
    const text = before === undefined ? undefined : left.get(before);
    return before === undefined || text === undefined ? undefined : { spanish: before, text };
  };
  return units.map(({ texts, ...unit }) => ({
    ...unit,
    rows: texts.map((spanish) => {
      const { draft = null, shown = null } = known.get(spanish) ?? {};
      return {
        spanish,
        draft,
        shown,
        earlier: draft === null && shown === null ? earlier(spanish) : undefined,
      };
    }),
  }));
};

/** How many of the texts the site has now it says in the language, once each is published. */
export const textsDone = ({ units, translations }: ShortTexts): { done: number; total: number } => {
  const said = new Set(
    translations.flatMap(({ spanish, shown }) => (shown === null ? [] : [spanish])),
  );
  const texts = units.flatMap((unit) => (unit.onSite ? unit.texts : []));
  return { done: texts.filter((text) => said.has(text)).length, total: texts.length };
};

/** What is written and not saved, by each text's words in Spanish; `was`, its translation when it began. */
export type Edits = ReadonlyMap<string, { text: string; was: string }>;

export const valueOf = ({ spanish, draft }: TextRow, edits: Edits): string =>
  edits.get(spanish)?.text ?? draft ?? '';

export const withEdit = (edits: Edits, row: TextRow, text: string): Edits =>
  new Map(edits).set(row.spanish, {
    text,
    was: edits.get(row.spanish)?.was ?? row.draft ?? '',
  });

/** With what «Traducir con IA» gave in those that are still empty: what somebody wrote meanwhile stays. */
export const withTranslations = (
  edits: Edits,
  rows: readonly TextRow[],
  translations: ReadonlyMap<string, string>,
): Edits =>
  rows.reduce((all, row) => {
    const text = translations.get(row.spanish);
    return text === undefined || valueOf(row, all).trim() !== '' ? all : withEdit(all, row, text);
  }, edits);

/** Those still to save, once the texts have been read again. */
export const stillEdited = (edits: Edits, rows: readonly TextRow[]): Edits => {
  const saved = new Map(rows.map((row) => [row.spanish, row.draft ?? '']));
  return new Map([...edits].filter(([spanish, { text }]) => saved.get(spanish) !== text.trim()));
};

/** What to send: what has changed or, to publish, everything the site doesn't say as it's seen here. */
export const textsToSend = (
  rows: readonly TextRow[],
  edits: Edits,
  isPublished: boolean,
): { spanish: string; text: string; was: string }[] =>
  rows.flatMap((row) => {
    const text = valueOf(row, edits).trim();
    const was = edits.get(row.spanish)?.was ?? row.draft ?? '';
    const isSaved = text === (row.draft ?? '');
    return isSaved && (!isPublished || text === (row.shown ?? ''))
      ? []
      : [{ spanish: row.spanish, text, was }];
  });
