import type { TranslationLanguage } from '@backoffice/domain/languages';

import { contentProblems, partsChanged } from '@backoffice/domain/content';
import { z } from 'zod';

import { type Ask, NoAnswer } from './ask.js';
import { translatingGuide } from './guide.js';

/**
 * The site's texts, translated by Claude (ADR-0009): a page or a doubt whole, only what changed in its Spanish, or the
 * site's short texts. Nothing is saved here: whoever asked reads it in the editor, and saves it.
 */

/** What a page or a doubt says, by the editor's fields; none for what it doesn't have. */
export const TEXT_FIELDS = [
  'title',
  'description',
  'claim',
  'answer',
  'body',
  'sources',
  'keywords',
] as const;
export type TextField = (typeof TEXT_FIELDS)[number];
export type Texts = Partial<Record<TextField, string>>;

/** How the site says something already, for it to be said the same way: in Spanish, and in the other language. */
export type Known = readonly (readonly [spanish: string, translation: string])[];

export interface Translated {
  texts: Texts;
  /** Whether, tried twice, its links, pictures or blocks aren't its original's: for whoever reads it to put right. */
  differs: boolean;
}

/** Those that are Markdown, and whether they may have blocks and pictures. */
const MARKDOWN: Partial<Record<TextField, boolean>> = { body: true, answer: false, sources: false };
/** As long as each may be, where it's likely to matter (the editor's own limits). */
const LONGEST: Partial<Record<TextField, number>> = { title: 200, description: 300 };

const fieldsOf = (texts: Texts): TextField[] =>
  TEXT_FIELDS.filter((field) => (texts[field] ?? '').trim() !== '');

const tagged = (tag: string, text: string): string => `<${tag}>\n${text}\n</${tag}>`;

const textsIn = (tag: string, texts: Texts): string =>
  tagged(
    tag,
    fieldsOf(texts)
      .map((field) => tagged(field, texts[field] ?? ''))
      .join('\n'),
  );

const knownIn = (known: Known): string =>
  known.length === 0
    ? ''
    : `${tagged('known', known.map(([spanish, said]) => `${spanish} → ${said}`).join('\n'))}\n\n`;

/** What is wrong with a translation, for Claude to put right: what it lost or made up, and what the site refuses. */
const wrongWith = (original: Texts, translation: Texts): string[] =>
  fieldsOf(original).flatMap((field) => {
    const [before, after] = [original[field] ?? '', translation[field] ?? ''];
    const longest = LONGEST[field];
    const wrong = [
      ...(after.trim() === '' ? ['it is empty'] : []),
      ...(longest !== undefined && after.length > longest
        ? [`it is ${after.length} characters long, and there is room for ${longest}`]
        : []),
    ];
    const blocks = MARKDOWN[field];
    if (blocks !== undefined && wrong.length === 0) {
      const { missing, added } = partsChanged(before, after);
      wrong.push(
        ...missing.map((part) => `this is missing: ${part}`),
        ...added.map((part) => `this was not in the Spanish: ${part}`),
        ...contentProblems(after, blocks).map(
          ({ kind, line }) => `line ${line} is not valid (${kind})`,
        ),
      );
    }
    return wrong.map((one) => `${field}: ${one}`);
  });

const again = (prompt: string, first: string, wrong: readonly string[]): string =>
  `${prompt}\n\nThis was a first try:\n${first}\n\nThis is wrong with it:\n${wrong
    .map((one) => `- ${one}`)
    .join('\n')}\n\nGive the whole answer again with that put right, and the rest as it was.`;

const objectOf = (properties: Record<string, unknown>) => ({
  type: 'object',
  properties,
  required: Object.keys(properties),
  additionalProperties: false,
});

/** An answer that isn't what was asked for, whatever the schema said. */
const read = <T>(shape: z.ZodType<T>, answer: unknown): T => {
  const parsed = shape.safeParse(answer);
  if (!parsed.success) {
    throw new NoAnswer('unfit', "Claude's answer isn't in the shape asked for");
  }
  return parsed.data;
};

const WHOLE = z.partialRecord(z.enum(TEXT_FIELDS), z.string());

/** A page or a doubt, whole. */
export const translateWhole = async (
  ask: Ask,
  { language, original, known }: { language: TranslationLanguage; original: Texts; known: Known },
): Promise<Translated> => {
  const fields = fieldsOf(original);
  const system = translatingGuide(language);
  const schema = objectOf(Object.fromEntries(fields.map((field) => [field, { type: 'string' }])));
  const prompt = `${knownIn(known)}${textsIn('spanish', original)}\n\nTranslate each of its parts.`;
  const askFor = async (asked: string): Promise<Texts> => {
    const given = read(WHOLE, await ask({ system, prompt: asked, schema }));
    return Object.fromEntries(fields.map((field) => [field, (given[field] ?? '').trim()]));
  };
  const first = await askFor(prompt);
  const wrong = wrongWith(original, first);
  if (wrong.length === 0) {
    return { texts: first, differs: false };
  }
  const second = await askFor(again(prompt, textsIn('translation', first), wrong));
  return { texts: second, differs: wrongWith(original, second).length > 0 };
};

const EDITS = z.object({
  edits: z.array(z.object({ find: z.string(), replace: z.string(), field: z.enum(TEXT_FIELDS) })),
});
type Edit = z.infer<typeof EDITS>['edits'][number];

/** Each replacement made in its text; what couldn't be, in words for Claude. */
const withEdits = (texts: Texts, edits: readonly Edit[]): { texts: Texts; wrong: string[] } => {
  const next = { ...texts };
  const wrong: string[] = [];
  for (const { field, find, replace } of edits) {
    const text = next[field] ?? '';
    const times = find === '' ? (text === '' ? 1 : 0) : text.split(find).length - 1;
    if (times === 1) {
      next[field] = text.replace(find, () => replace);
    } else {
      wrong.push(`${field}: "${find}" is there ${times} times, not once`);
    }
  }
  return { texts: next, wrong };
};

/**
 * What changed in the Spanish, put in the translation there is. Claude says what to replace with what, and only that is
 * touched: every other word stays as whoever wrote it left it.
 */
export const updateTranslation = async (
  ask: Ask,
  {
    language,
    before,
    now,
    translation,
    known,
  }: { language: TranslationLanguage; before: Texts; now: Texts; translation: Texts; known: Known },
): Promise<Translated> => {
  const system = translatingGuide(language);
  const schema = objectOf({
    edits: {
      type: 'array',
      // The short one last: the long texts before it end where they should.
      items: objectOf({
        find: { type: 'string' },
        replace: { type: 'string' },
        field: { type: 'string', enum: TEXT_FIELDS },
      }),
    },
  });
  const prompt = `${knownIn(known)}${textsIn('spanish_before', before)}

${textsIn('spanish_now', now)}

${textsIn('translation', translation)}

The translation was made from the Spanish as it was before, and people have worked on it. Put in it what has changed in
the Spanish since, and nothing else: don't improve, correct or reword the rest, even if you would say it another way.

Answer with the replacements to make in the translation. "field" is the part it goes in. "find" is a piece of the
translation, copied exactly as it is there, long enough to be in that part only once and no longer than it needs to be;
"replace" is what goes in its place. To add something, find what goes right before it and put it again, followed by what
is new. To fill in a part that is empty, leave "find" empty. If nothing needs changing, give no replacements.`;
  // Whoever translated it may have left out a link on purpose: then only what the replacements break is wrong.
  const isWhole = wrongWith(before, translation).length === 0;
  const askFor = async (asked: string) => {
    const answer = read(EDITS, await ask({ system, prompt: asked, schema }));
    const { texts, wrong } = withEdits(translation, answer.edits);
    return {
      texts,
      unmade: wrong,
      wrong: isWhole ? [...wrong, ...wrongWith(now, texts)] : wrong,
      answer: tagged('edits', JSON.stringify(answer.edits)),
    };
  };
  const first = await askFor(prompt);
  if (first.wrong.length === 0) {
    return { texts: first.texts, differs: false };
  }
  const second = await askFor(again(prompt, first.answer, first.wrong));
  if (second.unmade.length > 0) {
    throw new NoAnswer('unfit', "Claude's replacements aren't in the translation");
  }
  return { texts: second.texts, differs: second.wrong.length > 0 };
};

/** One of the site's short texts, and where it is: a button of the menu isn't said as a photo is described. */
export interface ShortText {
  spanish: string;
  where: string;
  /** Whether it's Markdown, as the home page's texts are. */
  isMarkdown: boolean;
}

const SHORT = z.object({
  translations: z.array(z.object({ text: z.string(), number: z.number() })),
});

/** The site's short texts, each by its words in Spanish; none for one that didn't come out right. */
export const translateShort = async (
  ask: Ask,
  {
    language,
    texts,
    known,
  }: { language: TranslationLanguage; texts: readonly ShortText[]; known: Known },
): Promise<Map<string, string>> => {
  const { translations } = read(
    SHORT,
    await ask({
      system: translatingGuide(language),
      schema: objectOf({
        translations: {
          type: 'array',
          items: objectOf({ text: { type: 'string' }, number: { type: 'integer' } }),
        },
      }),
      prompt: `${knownIn(known)}${texts
        .map(
          ({ spanish, where }, at) =>
            `<text number="${at + 1}" where="${where}">\n${spanish}\n</text>`,
        )
        .join('\n')}

Translate each of these texts of the site, and give it with its number. Those of a menu, a button or a heading have the
room they have in Spanish: say them in about as many letters.`,
    }),
  );
  const said = new Map<string, string>();
  for (const { number, text } of translations) {
    const one = texts[number - 1];
    const translation = text.trim();
    if (!one || translation === '') {
      continue;
    }
    const { missing, added } = partsChanged(one.spanish, translation);
    if (
      !one.isMarkdown ||
      (missing.length + added.length === 0 && contentProblems(translation).length === 0)
    ) {
      said.set(one.spanish, translation);
    }
  }
  return said;
};
