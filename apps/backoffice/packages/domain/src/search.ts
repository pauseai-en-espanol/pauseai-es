import type { SiteLanguage } from './languages.js';

/**
 * How the site's searches tell whether a word is one looked for (content spec §6): without accents or capitals, by how it
 * starts, and a plural by its singular. A section's own search and the whole site's both ask here. What a word has in
 * common with others of its family (`regulación`, `regular`) is the database's dictionary's to say, and the site's to ask.
 */

/** A word, with the dot Catalan has between two eles however it's typed. */
const WORD = /(?:[\p{L}\p{N}]|(?<=l)[·•.](?=l))+/giu;

/** A word as it's compared: without accents, capitals or that dot. */
export const plainWord = (word: string): string =>
  word
    .normalize('NFD')
    .replaceAll(/[\p{M}·•.]/gu, '')
    .toLowerCase();

/** The words of a text as they are written, and as they are compared. */
export const wordsAsWritten = (text: string): string[] => text.normalize('NFC').match(WORD) ?? [];
export const wordsOf = (text: string): string[] => wordsAsWritten(text).map(plainWord);

/** A text in pieces, its words and what is between them, for the ones looked for to be marked. */
export const wordPieces = (text: string): { text: string; word: string | null }[] => {
  const whole = text.normalize('NFC');
  const pieces: { text: string; word: string | null }[] = [];
  let from = 0;
  const upTo = (to: number): void => {
    if (to > from) {
      pieces.push({ text: whole.slice(from, to), word: null });
    }
  };
  for (const { 0: word, index } of whole.matchAll(WORD)) {
    upTo(index);
    pieces.push({ text: word, word: plainWord(word) });
    from = index + word.length;
  }
  upTo(whole.length);
  return pieces;
};

const listed = (words: string): ReadonlySet<string> => new Set(wordsOf(words));
/** Words that say nothing of what is looked for, in each language. */
const SAYING_NOTHING: Record<SiteLanguage, ReadonlySet<string>> = {
  es: listed(
    `a al algo ante aquel asi aun aunque bajo bien cada casi como con cual cuando cuanto de del desde donde dos e el ella
    ellas ellos en entre era es esa ese eso esta estan este esto fue ha hace hacia han hasta hay la las le les lo los mas
    me mi mis mucho muy ni no nos nosotros o os otra otras otro otros para pero por porque pues que quien quienes se sea segun ser
    si sin sobre solo son su sus tal tambien tan tanto te tiene tienen todo toda todos todas tu tus u un una uno unas unos
    y ya yo`,
  ),
  ca: listed(
    `a ahir aixi aixo al algun als altra altres amb aquell aquest aquesta aquests cada com cosa d de del dels des doncs
    dos el ella ells els em en encara ens entre era es esta estan et fa fins fou ha han hem hi ho i jo l la les li lo
    llur m mai me mentre mes meu molt molts n no nosaltres o on per pel pels pero perque poc pot que qual quan quant qui
    quin quina s se segons sense ser seu seva seus si sobre sota son t tal tambe tan tant te tenen teu tot tota tots un
    una uns unes us va vam van vosaltres ja`,
  ),
  gl: listed(
    `a algo alguen ante ao aos aquel as asi ata ben cada case co coa coas coma como con cos cada cal cales cando canto da
    das de del dela deles dende des desde do dos dous e el ela eles elas en entre era es esa ese eso esta este isto iso
    estan foi ha hai la lle lles lo mais me mesmo meu mi moi moito na nas nen nin no non nos nosa noso nunha nun o os ou
    outra outro outros para pero pois pola polas polo polos por porque que quen se segundo sen senon ser si sobre so son
    sua seu seus suas tal tamen tan tanto te ten tenen todo toda todos todas un unha unhas uns vos xa`,
  ),
  eu: listed(
    `al ala aldiz arte asko at ba baina baino baita bat batean batek batzuk bera beraz bere berriz beste bestea bezala
    bi bide da dago dagoen dagokion daiteke dauka de den dena denak dezake dio dira diren ditu dituen du duen dugu dute
    duten edo ere eta ez ezin gabe gara gu gure gutxi hau hauek hemen hona hor hori horiek horrek hura izan izango izaten
    nahi nahiz nik ni nola nolako non noiz nor nork oso orain oraindik ordea zait zer zergatik zein zeren zuen zu zure`,
  ),
};

/** One of the words looked for: as it was typed, and how those that are it start. */
export interface Sought {
  typed: string;
  start: string;
}

/** What makes a word a plural, the longest first; in Basque, what comes after it for `the`, which its plural has too. */
const PLURAL = [
  { end: 'es', from: 5 },
  { end: 's', from: 4 },
];
const ENDINGS: Record<SiteLanguage, readonly { end: string; from: number }[]> = {
  es: PLURAL,
  ca: PLURAL,
  gl: PLURAL,
  eu: [
    { end: 'ak', from: 6 },
    { end: 'a', from: 5 },
  ],
};

/** A word without its ending, where it's long enough for what is left to say something. */
const singular = (word: string, language: SiteLanguage): string => {
  const ending = ENDINGS[language].find(
    ({ end, from }) => word.length >= from && word.endsWith(end),
  );
  return ending === undefined ? word : word.slice(0, -ending.end.length);
};

/**
 * The words looked for, once each: those that say something, or all of them where none does. `besides`, others that say
 * nothing where it's looked for.
 */
export const soughtIn = (
  query: string,
  language: SiteLanguage = 'es',
  besides: readonly string[] = [],
): Sought[] => {
  const words = wordsAsWritten(query).map((typed) => ({ typed, plain: plainWord(typed) }));
  const telling = words.filter(
    ({ plain }) => !SAYING_NOTHING[language].has(plain) && !besides.includes(plain),
  );
  const starts = new Map<string, Sought>();
  for (const { typed, plain } of telling.length > 0 ? telling : words) {
    const start = singular(plain, language);
    if (!starts.has(start)) {
      starts.set(start, { typed: typed.toLowerCase(), start });
    }
  }
  return [...starts.values()];
};

/** Whether a word, as it's compared, is one looked for. A short one is only itself or its plural: `ley` isn't `leyendo`. */
export const isSought = (word: string, { start }: Pick<Sought, 'start'>): boolean =>
  start.length < 4
    ? word === start || word === `${start}s` || word === `${start}es`
    : word.startsWith(start);
