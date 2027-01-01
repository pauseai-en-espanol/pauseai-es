import type { Nodes, Root } from 'mdast';

import remarkDirective from 'remark-directive';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import { unified } from 'unified';
import { CONTINUE, SKIP, visit } from 'unist-util-visit';

/**
 * The site's pages' bodies (content spec §4): Markdown, CommonMark with GFM's tables, strikethrough and autolinks, and
 * a fixed set of named blocks in the directive syntax. Content is data, never code (pauseai-es ADR-0004): raw HTML, an
 * unknown block, a block written the wrong way, or an image that isn't an uploaded one is refused here, and the site
 * renders nothing else. The same parsing is what the site and the editor's preview render from, so they agree.
 *
 * Only whole lines are blocks: `:::name` and `::name`. An inline `:name`, which the directive syntax also reads, is
 * ordinary text (a time such as 10:30, "Lugar:Madrid"), and the site prints it as it was written.
 */

/** An attribute's rule: what its value must match, and whether the block needs it. */
interface AttributeRule {
  pattern: RegExp;
  required?: boolean;
  /** Written once, and in versions that are kept: accepted, and says nothing now. */
  retired?: boolean;
}

interface BlockRule {
  /** `container`: `:::name` … `:::`, with Markdown inside; `leaf`: `::name` on a line of its own. */
  form: 'container' | 'leaf';
  attributes: Readonly<Record<string, AttributeRule>>;
  /** The only block it goes in: nowhere else is it anything. */
  within?: string;
  /** The only block there may be in it, and no text, from one to `most` times. */
  holds?: { name: string; most: number };
}

const ANY_TEXT: AttributeRule = { pattern: /^\S(?:.{0,198}\S)?$/su };
/** Names of pages, as an address has them, with a comma between two. */
const SECTION_ORDER = /^[a-z\d]+(?:-[a-z\d]+)*(?:, ?[a-z\d]+(?:-[a-z\d]+)*)*$/u;

/** A picture of the site's own, by its id (images.ts): `![what is seen in it](imagen:<uuid>)`. */
export const IMAGE_URL = /^imagen:[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/u;

/** A percentage, and a point of a picture, across and down it. */
const PERCENT: AttributeRule = { pattern: /^(?:100|[1-9]?\d)$/u };
const POINT: AttributeRule = { pattern: /^(?:100|[1-9]?\d) (?:100|[1-9]?\d)$/u };
/** What a layer of a scene does as the page goes by, and the side it comes in or leaves by. */
export const LAYER_MOVES = ['quieta', 'entra', 'sale', 'aparece', 'descubre'] as const;
export const LAYER_SIDES = ['izquierda', 'derecha', 'arriba', 'abajo'] as const;
const oneOf = (values: readonly string[]): AttributeRule => ({
  pattern: new RegExp(`^(?:${values.join('|')})$`, 'u'),
});
/** How a section shows its pages, by the block's word for it. */
const SECTION_VIEWS = { tarjetas: 'cards', preguntas: 'questions' } as const;
export type SectionView = (typeof SECTION_VIEWS)[keyof typeof SECTION_VIEWS];
/** More, and each is a picture to be loaded. */
export const MAX_LAYERS = 12;

/** The blocks the site renders (content spec §4). A new one is a change to this list and to the site's renderer. */
export const CONTENT_BLOCKS: Readonly<Record<string, BlockRule>> = {
  /** The info box of the risk articles, with an optional heading. */
  recuadro: { form: 'container', attributes: { titulo: ANY_TEXT } },
  /** A quote, and where it comes from. */
  cita: { form: 'container', attributes: { fuente: ANY_TEXT } },
  /** The join form (Global's embed until pauseai-es PLAN Q2 is decided). */
  'formulario-inscripcion': { form: 'leaf', attributes: {} },
  /**
   * The published pages right under this one's address: what makes a page a section (content spec §3b). `como` is how
   * they are seen: `tarjetas`, unless it says otherwise, or `preguntas`, which open where they are and are looked
   * through by theme or by their words (§3d). `orden`, the last part of each one's address (`la-carrera, empleo`), is the
   * order they go in (`inSectionOrder`).
   */
  subpaginas: {
    form: 'leaf',
    attributes: { como: oneOf(Object.keys(SECTION_VIEWS)), orden: { pattern: SECTION_ORDER } },
  },
  /**
   * The same, as questions: how it was written while only doubts were seen so, and in the versions of then. Nor does
   * `temas`, their themes' order before these were the section's own, say anything now.
   */
  dudas: { form: 'leaf', attributes: { temas: { ...ANY_TEXT, retired: true } } },
  /**
   * A drawing in layers that moves as the page goes by (content spec §4b): `descripcion` is what is seen in it, whole,
   * for whoever can't; `encuadre`, the point of it that stays in sight where there's no room for it all; `recorte`, how
   * much of its width a phone leaves out, for the rest to be seen larger.
   */
  escena: {
    form: 'container',
    attributes: {
      descripcion: { pattern: /^\S(?:.{0,298}\S)?$/su, required: true },
      encuadre: POINT,
      recorte: { pattern: /^(?:60|[1-5]?\d)$/u },
    },
    holds: { name: 'capa', most: MAX_LAYERS },
  },
  /**
   * A layer of it, over those before: a picture, what it does, `por` which side and `cuanto` of the scene it moves, from
   * where to where of the scene's own time (`de`, `a`), and the point it's uncovered from (`desde`).
   */
  capa: {
    form: 'leaf',
    attributes: {
      imagen: { pattern: IMAGE_URL, required: true },
      hace: oneOf(LAYER_MOVES),
      por: oneOf(LAYER_SIDES),
      cuanto: PERCENT,
      de: PERCENT,
      a: PERCENT,
      desde: POINT,
    },
    within: 'escena',
  },
  /** A YouTube video by its id, loaded only when played. */
  video: { form: 'leaf', attributes: { youtube: { pattern: /^[\w-]{11}$/u, required: true } } },
};

export type ContentProblem =
  | { kind: 'html'; line: number }
  | { kind: 'unknownBlock'; line: number; name: string }
  | { kind: 'blockForm'; line: number; name: string }
  | { kind: 'blockHere'; line: number; name: string }
  | { kind: 'blockWithin'; line: number; name: string; other: string }
  | { kind: 'blockHolds'; line: number; name: string; other: string; most: number }
  | { kind: 'blockAttribute'; line: number; name: string; attribute: string }
  | { kind: 'image'; line: number }
  | { kind: 'imageHere'; line: number };

const parser = unified().use(remarkParse).use(remarkGfm).use(remarkDirective);

/**
 * A body's syntax tree, as the site renders it. The plugins only add syntax (GFM, directives) and transform nothing,
 * so parsing is all there is to it.
 */
export const parseContent = (body: string): Root => parser.parse(body);

/**
 * What stops a body from being saved, in the order it's written; none when it's fine. A text that isn't a page's body,
 * a page's short answer, takes no blocks and no pictures.
 */
export const contentProblems = (body: string, blocks = true): ContentProblem[] => {
  const problems: ContentProblem[] = [];
  visit(parseContent(body), (node, _index, parent) => {
    const line = node.position?.start.line ?? 0;
    if (node.type === 'html') {
      problems.push({ kind: 'html', line });
    } else if (node.type === 'image') {
      if (!blocks) {
        problems.push({ kind: 'imageHere', line });
        return;
      }
      if (!IMAGE_URL.test(node.url)) {
        problems.push({ kind: 'image', line });
      }
      // Its caption may have links, and nothing a line of text doesn't.
      problems.push(...contentProblems(node.title ?? '', false).map((one) => ({ ...one, line })));
    } else if (node.type === 'containerDirective' || node.type === 'leafDirective') {
      const rule = Object.hasOwn(CONTENT_BLOCKS, node.name) ? CONTENT_BLOCKS[node.name] : undefined;
      if (!rule) {
        problems.push({ kind: 'unknownBlock', line, name: node.name });
        return;
      }
      if (!blocks) {
        problems.push({ kind: 'blockHere', line, name: node.name });
        return;
      }
      if ((rule.form === 'container') !== (node.type === 'containerDirective')) {
        problems.push({ kind: 'blockForm', line, name: node.name });
        return;
      }
      const { within, holds } = rule;
      if (
        within !== undefined &&
        !(parent?.type === 'containerDirective' && parent.name === within)
      ) {
        problems.push({ kind: 'blockWithin', line, name: node.name, other: within });
        return;
      }
      if (
        holds !== undefined &&
        (node.children.length === 0 ||
          node.children.length > holds.most ||
          node.children.some((one) => !(one.type === 'leafDirective' && one.name === holds.name)))
      ) {
        problems.push({
          kind: 'blockHolds',
          line,
          name: node.name,
          other: holds.name,
          most: holds.most,
        });
      }
      const given = node.attributes ?? {};
      for (const [attribute, value] of Object.entries(given)) {
        const allowed = Object.hasOwn(rule.attributes, attribute)
          ? rule.attributes[attribute]
          : undefined;
        if (!allowed || typeof value !== 'string' || !allowed.pattern.test(value)) {
          problems.push({ kind: 'blockAttribute', line, name: node.name, attribute });
        }
      }
      for (const [attribute, allowed] of Object.entries(rule.attributes)) {
        if (allowed.required && !Object.hasOwn(given, attribute)) {
          problems.push({ kind: 'blockAttribute', line, name: node.name, attribute });
        }
      }
    }
  });
  return problems;
};

/** What a block is told in words, which a translation has in its own; the rest is names, numbers and addresses. */
const IN_WORDS: ReadonlySet<string> = new Set(['titulo', 'fuente', 'descripcion']);

/** What of a body isn't words: how deep its headings are, where its links lead, its pictures and its blocks. */
const partsOf = (body: string): string[] => {
  const parts: string[] = [];
  visit(parseContent(body), (node) => {
    if (node.type === 'heading') {
      parts.push('#'.repeat(node.depth));
    } else if (node.type === 'link' || node.type === 'definition' || node.type === 'image') {
      parts.push(node.url);
      if (node.type === 'image') {
        parts.push(...partsOf(node.title ?? ''));
      }
    } else if (node.type === 'containerDirective' || node.type === 'leafDirective') {
      const given = Object.entries(node.attributes ?? {})
        .map(([name, value]) => (IN_WORDS.has(name) ? ` ${name}` : ` ${name}="${value ?? ''}"`))
        .sort();
      parts.push(`${node.type === 'leafDirective' ? '::' : ':::'}${node.name}${given.join('')}`);
    }
  });
  return parts;
};

/** What is in `parts` more times than in `others`. */
const beyond = (parts: readonly string[], others: readonly string[]): string[] => {
  const left = [...others];
  return parts.filter((part) => {
    const at = left.indexOf(part);
    if (at !== -1) {
      left.splice(at, 1);
    }
    return at === -1;
  });
};

/**
 * What a translation lacks of its original besides the words, and what it has that the original doesn't: headings,
 * links, pictures and blocks. In whatever order: another language says things in its own.
 */
export const partsChanged = (
  original: string,
  translation: string,
): { missing: string[]; added: string[] } => {
  const [before, after] = [partsOf(original), partsOf(translation)];
  return { missing: beyond(before, after), added: beyond(after, before) };
};

/** A body's words alone, in a line: what it says where only text goes. */
export const plainText = (body: string): string => {
  const words: string[] = [];
  visit(parseContent(body), (node) => {
    if (node.type === 'text' || node.type === 'inlineCode') {
      words.push(node.value);
    } else if (words.length > 0 && (node.type === 'paragraph' || node.type === 'break')) {
      words.push(' ');
    }
  });
  return words.join('').replaceAll(/\s+/gu, ' ').trim();
};

/** The address the site's own page gives its content, so no heading takes it. */
const TAKEN = 'contenido';

/** Some words as an address has them: `¿Qué es la IA?` is `que-es-la-ia`. */
export const inAddress = (words: string): string =>
  words
    .normalize('NFD')
    .replaceAll(/\p{M}+/gu, '')
    .toLowerCase()
    .replaceAll(/[^a-z\d]+/gu, '-')
    .replaceAll(/^-|-$/gu, '');

const anchorOf = (words: string): string => inAddress(words) || 'apartado';

/** A part of a page, from one of its headings: what `/pausa#resumen-de-los-riesgos` leads to. */
export interface Section {
  anchor: string;
  title: string;
}

/**
 * Each heading of a body with its address, which its words give; a second one with the same words has a number after.
 * What draws a page and what checks a link to it both ask here, so they agree.
 */
export const sectionsIn = (root: Root): Map<object, Section> => {
  const sections = new Map<object, Section>();
  const taken = new Set([TAKEN]);
  visit(root, 'heading', (node) => {
    const words: string[] = [];
    visit(node, (part) => {
      if (part.type === 'text' || part.type === 'inlineCode') {
        words.push(part.value);
      }
    });
    const title = words.join('').trim();
    const first = anchorOf(title);
    let anchor = first;
    for (let count = 2; taken.has(anchor); count += 1) {
      anchor = `${first}-${count}`;
    }
    taken.add(anchor);
    sections.set(node, { anchor, title });
  });
  return sections;
};

/** A body's sections, in order. */
export const sectionsOf = (body: string): Section[] => [...sectionsIn(parseContent(body)).values()];

/** A paragraph of a body, a row of a table or what a block is told in words; and the part of the page it's in. */
export interface TextPart {
  text: string;
  /** Null for what comes before the first heading. */
  section: Section | null;
}

/** What a body says, piece by piece, for it to be looked through: its words alone, each with the heading it's under. */
export const textParts = (body: string): TextPart[] => {
  const root = parseContent(body);
  const sections = sectionsIn(root);
  const parts: TextPart[] = [];
  let section: Section | null = null;
  const add = (words: string): void => {
    const text = words.replaceAll(/\s+/gu, ' ').trim();
    if (text !== '') {
      parts.push({ text, section });
    }
  };
  const wordsIn = (node: Nodes): string => {
    switch (node.type) {
      case 'text':
      case 'inlineCode':
        return node.value;
      case 'break':
        return ' ';
      // Ordinary text, such as 10:30 (the blocks' comment, above).
      case 'textDirective':
        return body.slice(node.position?.start.offset, node.position?.end.offset);
      case 'tableRow':
        return node.children.map(wordsIn).join(' · ');
      default:
        return 'children' in node ? node.children.map(wordsIn).join('') : '';
    }
  };
  visit(root, (node) => {
    if (node.type === 'heading') {
      section = sections.get(node) ?? null;
      return SKIP;
    }
    if (node.type === 'paragraph' || node.type === 'tableRow') {
      add(wordsIn(node));
      visit(node, 'image', (image) => add(plainText(image.title ?? '')));
      return SKIP;
    }
    if (node.type === 'code') {
      add(node.value);
    } else if (node.type === 'containerDirective') {
      add(node.attributes?.titulo ?? '');
      add(node.attributes?.fuente ?? '');
    }
    return CONTINUE;
  });
  return parts;
};

/** How a section shows its pages, and the order it gives them, empty where it gives none. */
export interface SectionShown {
  view: SectionView;
  order: string;
}

/** What a block says of it; undefined for one that is another thing. */
export const sectionShownBy = (node: {
  type: string;
  name?: string;
  attributes?: Record<string, string | null | undefined> | null | undefined;
}): SectionShown | undefined => {
  if (node.type !== 'leafDirective' || (node.name !== 'subpaginas' && node.name !== 'dudas')) {
    return undefined;
  }
  const { como, orden } = node.attributes ?? {};
  const view = node.name === 'dudas' || como === 'preguntas' ? 'questions' : 'cards';
  return { view, order: orden ?? '' };
};

/** How a body shows its section's pages; undefined for one that doesn't. */
export const sectionShownIn = (body: string): SectionShown | undefined => {
  let shown: SectionShown | undefined;
  visit(parseContent(body), (node) => {
    shown ??= sectionShownBy(node);
  });
  return shown;
};

/** Whether a page is there to look through, a section's, rather than to read: the site gives it all the width there is. */
export const isToLookThrough = (body: string): boolean => sectionShownIn(body) !== undefined;

/**
 * What a page's index names, for whoever reads it to go straight to a part: its main headings, but those within a
 * block. None where there would be only one, nor for a page to look through, which is its own index.
 */
export const indexOf = (body: string): Section[] => {
  const root = parseContent(body);
  const headings = root.children.filter((node) => node.type === 'heading');
  const main = Math.min(...headings.map(({ depth }) => depth));
  const sections = sectionsIn(root);
  const named = headings.flatMap((node) => {
    const section = node.depth === main ? sections.get(node) : undefined;
    return section === undefined || section.title === '' ? [] : [section];
  });
  return named.length < 2 || isToLookThrough(body) ? [] : named;
};

/** The last part of an address, a page's name in its section: `empleo` for `/riesgos/empleo`. */
const nameIn = (path: string): string => path.slice(path.lastIndexOf('/') + 1);

/** By their letters: a question's opening mark isn't one. */
export const byLetters = (a: string, b: string): number =>
  a.localeCompare(b, 'es', { ignorePunctuation: true });

/**
 * A section's pages as its block orders them (`orden`). One it doesn't name, such as a page written later, goes after
 * those it does; and those, or all where there's no order, by their title.
 */
export const inSectionOrder = <T extends { path: string; title: string }>(
  pages: readonly T[],
  order: string | null | undefined,
): T[] => {
  const names = (order ?? '').split(',').map((name) => name.trim());
  const place = ({ path }: T): number => {
    const index = names.indexOf(nameIn(path));
    return index === -1 ? names.length : index;
  };
  return [...pages].sort((a, b) => place(a) - place(b) || byLetters(a.title, b.title));
};

/** The order that puts a section's pages as these are. */
export const orderOf = (pages: readonly { path: string }[]): string =>
  pages.map(({ path }) => nameIn(path)).join(', ');

/** The block that shows a section's pages so, as it's written in the body. */
export const sectionBlock = ({ view, order }: SectionShown): string => {
  const says = [
    view === 'questions' ? 'como="preguntas"' : '',
    order === '' ? '' : `orden="${order}"`,
  ].filter((one) => one !== '');
  return says.length === 0 ? '::subpaginas' : `::subpaginas{${says.join(' ')}}`;
};
