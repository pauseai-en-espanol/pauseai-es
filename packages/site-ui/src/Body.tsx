import {
  parseContent,
  plainText,
  type SectionShown,
  sectionShownBy,
  sectionsIn,
} from '@backoffice/domain/content';
import { imageIdOf } from '@backoffice/domain/images';
import { Fragment, type ReactNode } from 'react';

import { css, cx } from '../styled-system/css/index.js';
import { credited } from './credit.js';
import { Heading, type Level } from './Heading.js';
import { type ImageSource, picturesOf } from './images.js';
import { openingOf, rootOf } from './layers.js';
import { isLink } from './links.js';
import * as look from './look.js';
import { Picture } from './Picture.js';
import { Scene } from './Scene.js';

/**
 * A page's body (backoffice content spec §4): the backoffice's own parsing (@backoffice/domain), drawn as React
 * elements. Content is data, never code (ADR-0004): nothing is passed through as HTML, and only the site's named blocks
 * become anything but text.
 */

/**
 * A piece of a body, as the backoffice's parsing gives it. A `mark` is no Markdown's: the backoffice puts it around what
 * changes from one version to another (`BodyDraw.mark`), and a body as it's written has none.
 */
export interface BodyNode {
  type: string;
  children?: BodyNode[];
  mark?: BodyMark;
  value?: string;
  depth?: number;
  ordered?: boolean | null;
  start?: number | null;
  url?: string;
  alt?: string | null;
  title?: string | null;
  name?: string;
  attributes?: Record<string, string | null | undefined> | null;
  align?: ('left' | 'right' | 'center' | null)[] | null;
  label?: string | null;
  identifier?: string;
  position?: { start: { offset?: number }; end: { offset?: number } };
}

export interface BodyMark {
  kind: 'added' | 'changed' | 'removed';
  /** Whether it is around whole blocks, or words of one. */
  isBlock: boolean;
  /** How it was written, where what changes isn't in its words. */
  was?: string | null;
}

const YOUTUBE_ID = /^[\w-]{11}$/u;

/** What each app draws its own way: links on the site, and what is written in the backoffice's editor. */
export interface BodyDraw {
  /** A link to one of the site's pages (`isOwn`), another site, an email address or a telephone; never another thing. */
  link: (href: string, className: string, children: ReactNode) => ReactNode;
  /** The form to join. */
  joinForm: () => ReactNode;
  /** A YouTube video, by its address there: nothing of YouTube's loads until the visitor chooses to go. */
  video: (href: string, className: string) => ReactNode;
  /** Where a quote comes from. */
  quoteSource: (source: string) => ReactNode;
  /** A section's pages, as its block shows them; `written` is the body with another block in its place. */
  section: (shown: SectionShown, written: (block: string) => string) => ReactNode;
  /** A picture of the site's own, by its id; none for one there isn't. */
  image: (id: string) => ImageSource | undefined;
  /** In the place of a picture there isn't, with what was seen in it: nothing on the site. */
  noImage?: (alt: string) => ReactNode;
  /** Raw HTML, which can't be saved: nothing on the site. */
  html?: (source: string) => ReactNode;
  /** A text's words, where some are marked; as they are, if nothing is said. */
  text?: (words: string) => ReactNode;
  /** What changes from another version, where a version is compared; none on the site. */
  mark?: (mark: BodyMark, children: ReactNode) => ReactNode;
}

const prose = css({
  '& > * + *': { mt: '4' },
  '& > :first-child': { mt: '0' },
  '& > :last-child': { mb: '0' },
  '& :is(ul, ol):not([data-block])': { pl: '8' },
  '& ul:not([data-block])': { listStyleType: 'disc' },
  '& ol': { listStyleType: 'decimal' },
  '& li:not([data-block] > *)': { my: '1', pl: '2' },
  '& blockquote': {
    borderLeftWidth: '4px',
    borderLeftStyle: 'solid',
    borderLeftColor: 'brand',
    pl: '4',
    fontStyle: 'italic',
  },
  '& pre': { overflowX: 'auto', p: '4', borderRadius: 'md', bg: 'subtle' },
  '& table': {
    borderCollapse: 'collapse',
    w: 'full',
    fontSize: '0.9rem',
    display: 'block',
    overflowX: 'auto',
  },
  '& :is(th, td)': { border: '1px solid', borderColor: 'border', p: '2', verticalAlign: 'top' },
  '& hr': { borderColor: 'border', my: '8' },
  overflowWrap: 'break-word',
});

/** The body's own headings, by how deep they are; and as on a phone. */
const heading = { '&:not(:first-child)': { mt: '8' }, mb: '2', lineHeight: '1.1' } as const;
const HEADINGS = [
  css({ ...heading, fontSize: 'clamp(1.6rem, 3.4vw, 2.2rem)' }),
  css({ ...heading, fontSize: 'clamp(1.4rem, 2.6vw, 1.7rem)' }),
  css({ ...heading, fontSize: '1.25rem' }),
  css({ ...heading, fontSize: '1rem' }),
] as const;
const HEADINGS_NARROW = [
  css({ ...heading, fontSize: '1.6rem' }),
  css({ ...heading, fontSize: '1.4rem' }),
  HEADINGS[2],
  HEADINGS[3],
] as const;

/** A heading that is a link to itself, for its address to be copied: it looks like a heading until it's pointed at. */
const headingLink = css({
  color: 'inherit',
  textDecoration: 'none',
  _hover: {
    textDecoration: 'underline',
    textDecorationColor: 'brand',
    textDecorationThickness: '0.08em',
    textUnderlineOffset: '0.15em',
  },
});
/** Whether there is a link in it: none goes within another. */
const hasLink = (node: BodyNode): boolean =>
  node.type === 'link' || (node.children ?? []).some(hasLink);

/** The info box ("recuadro"). */
const infoBox = css({
  bg: 'subtle',
  border: '1px solid',
  borderColor: 'subtleEdge',
  borderRadius: 'xl',
  p: '6',
  my: '8',
  '& > * + *': { mt: '4' },
});
const boxTitle = css({ fontFamily: 'heading', fontWeight: '700', fontSize: '1.2rem' });
/** A picture by itself, with its caption. */
const figure = css({
  '&:not(:first-child)': { mt: '8' },
  mb: '8',
  '& img': { display: 'block', maxW: 'full', h: 'auto', mx: 'auto', borderRadius: 'lg' },
  '& figcaption': { mt: '2', color: 'muted', fontSize: '0.9rem', textAlign: 'center' },
});
/** Whose it is, under what is said of it here. */
const creditLine = css({ display: 'block', fontSize: '0.8rem' });
const creditInText = css({ color: 'muted', fontSize: '0.8rem' });
const inText = css({ display: 'inline-block', maxW: 'full', h: 'auto', verticalAlign: 'middle' });
/** The room a page's sheet leaves its text, and the tallest a picture may be there. */
const IMAGE_SIZES = '(min-width: 50rem) 46rem, 100vw';
const IMAGE_SIZES_NARROW = '24rem';
const IMAGE_MOST = 44;
const quote = css({ my: '8', '& figcaption': { mt: '2', color: 'muted', fontSize: '0.9rem' } });

export const SiteBody = ({
  body,
  part,
  level = 1,
  narrow = false,
  anchors = false,
  draw,
}: {
  /** As it's written, or parsed already. */
  body: string | BodyNode;
  /** What the page starts with alone, or the rest of it; all of it if nothing is said. */
  part?: 'opening' | 'rest';
  /** The page's title's level: the body's headings start one below. */
  level?: Level;
  narrow?: boolean;
  /** Whether each heading has an address in the page and is a link to it: for a page's own text, once in it. */
  anchors?: boolean;
  draw: BodyDraw;
}) => {
  const written = typeof body === 'string' ? body : '';
  const root = rootOf(body);
  const sections = anchors ? sectionsIn(root as Parameters<typeof sectionsIn>[0]) : undefined;

  const children = (node: BodyNode): ReactNode =>
    (node.children ?? []).map((child, index) => <Fragment key={index}>{render(child)}</Fragment>);

  /** An inline `:name` is text (content.ts): printed as it was written. */
  const source = (node: BodyNode): string => {
    const start = node.position?.start.offset;
    const end = node.position?.end.offset;
    return start === undefined || end === undefined ? '' : written.slice(start, end);
  };

  const sourceOf = (node: BodyNode): ImageSource | undefined => {
    const id = imageIdOf(node.url);
    return id === undefined ? undefined : draw.image(id);
  };
  const image = (node: BodyNode, className?: string): ReactNode => {
    const source = sourceOf(node);
    // What a page says of a picture is said there; if it says nothing, what the library does.
    const alt = node.alt || source?.alt || '';
    return source ? (
      <Picture
        image={source}
        {...(node.alt && { alt })}
        sizes={narrow ? IMAGE_SIZES_NARROW : IMAGE_SIZES}
        mostRem={IMAGE_MOST}
        className={className}
      />
    ) : (
      (draw.noImage?.(alt) ?? null)
    );
  };

  /** A picture by itself, with its caption, which may have links, and whose it is, unless the caption says so already. */
  const withCaption = (node: BodyNode): ReactNode => {
    const drawn = image(node);
    const caption = node.title
      ? ((parseContent(node.title) as unknown as BodyNode).children ?? [])
      : [];
    const credit = sourceOf(node)?.credit ?? null;
    const isCredited = credit !== null && !plainText(node.title ?? '').includes(credit.text);
    return drawn === null ? null : (
      <figure className={figure}>
        {drawn}
        {caption.length === 0 && !isCredited ? null : (
          <figcaption>
            {caption.map((line, index) => (
              <Fragment key={index}>{children(line)}</Fragment>
            ))}
            {isCredited ? <span className={creditLine}>{credited(credit, draw.link)}</span> : null}
          </figcaption>
        )}
      </figure>
    );
  };

  const render = (node: BodyNode): ReactNode => {
    switch (node.type) {
      case 'paragraph': {
        const pictures = picturesOf(node);
        return pictures.length > 0 ? (
          pictures.map((one, index) => <Fragment key={index}>{withCaption(one)}</Fragment>)
        ) : (
          <p>{children(node)}</p>
        );
      }
      case 'heading': {
        const depth = node.depth ?? 1;
        const types = narrow ? HEADINGS_NARROW : HEADINGS;
        const anchor = sections?.get(node)?.anchor;
        return (
          <Heading
            level={level}
            below={depth}
            id={anchor}
            className={cx(look.title, types[depth - 1] ?? types[3])}
          >
            {anchor === undefined || hasLink(node)
              ? children(node)
              : draw.link(`#${anchor}`, headingLink, children(node))}
          </Heading>
        );
      }
      case 'text':
        return draw.text?.(node.value ?? '') ?? node.value;
      case 'emphasis':
        return <em>{children(node)}</em>;
      case 'strong':
        return <strong>{children(node)}</strong>;
      case 'delete':
        return <del>{children(node)}</del>;
      case 'inlineCode':
        return <code>{node.value}</code>;
      case 'code':
        return (
          <pre>
            <code>{node.value}</code>
          </pre>
        );
      case 'break':
        return <br />;
      case 'thematicBreak':
        return <hr />;
      case 'blockquote':
        return <blockquote>{children(node)}</blockquote>;
      case 'list':
        return node.ordered ? (
          <ol start={node.start === 1 ? undefined : (node.start ?? undefined)}>{children(node)}</ol>
        ) : (
          <ul>{children(node)}</ul>
        );
      case 'listItem':
        return <li>{children(node)}</li>;
      case 'link':
        return isLink(node.url) ? (
          draw.link(node.url, look.textLink, children(node))
        ) : (
          <span>{children(node)}</span>
        );
      case 'linkReference':
      case 'imageReference':
      case 'textDirective':
        return source(node);
      case 'image': {
        const credit = sourceOf(node)?.credit;
        return (
          <>
            {image(node, inText)}
            {credit ? (
              <small className={creditInText}> ({credited(credit, draw.link)})</small>
            ) : null}
          </>
        );
      }
      case 'table': {
        const [head, ...rows] = node.children ?? [];
        const align = node.align ?? [];
        const cells = (row: BodyNode, Cell: 'th' | 'td') =>
          (row.children ?? []).map((cell, index) => (
            <Cell key={index} style={align[index] ? { textAlign: align[index] } : undefined}>
              {children(cell)}
            </Cell>
          ));
        return (
          <table>
            {head ? (
              <thead>
                <tr>{cells(head, 'th')}</tr>
              </thead>
            ) : null}
            <tbody>
              {rows.map((row, index) => (
                <tr key={index}>{cells(row, 'td')}</tr>
              ))}
            </tbody>
          </table>
        );
      }
      case 'footnoteReference':
        return <sup>[{node.label ?? node.identifier}]</sup>;
      case 'footnoteDefinition':
        return (
          <div>
            <sup>[{node.label ?? node.identifier}]</sup> {children(node)}
          </div>
        );
      case 'containerDirective':
        return renderContainer(node);
      case 'leafDirective':
        return renderLeaf(node);
      case 'mark':
        return node.mark ? (draw.mark?.(node.mark, children(node)) ?? null) : null;
      case 'html':
        // Refused when saved (content.ts), and never passed through.
        return draw.html?.(node.value ?? '') ?? null;
      default:
        return null;
    }
  };

  const renderContainer = (node: BodyNode): ReactNode => {
    const attributes = node.attributes ?? {};
    if (node.name === 'recuadro') {
      return (
        <aside className={infoBox}>
          {attributes.titulo ? <p className={boxTitle}>{attributes.titulo}</p> : null}
          {children(node)}
        </aside>
      );
    }
    if (node.name === 'cita') {
      return (
        <figure className={quote}>
          <blockquote>{children(node)}</blockquote>
          {attributes.fuente ? (
            <figcaption>{draw.quoteSource(attributes.fuente)}</figcaption>
          ) : null}
        </figure>
      );
    }
    if (node.name === 'escena') {
      return <Scene node={node} isOpening={part === 'opening'} draw={draw} />;
    }
    return <div>{children(node)}</div>;
  };

  const renderLeaf = (node: BodyNode): ReactNode => {
    if (node.name === 'formulario-inscripcion') {
      return draw.joinForm();
    }
    const shown = sectionShownBy(node);
    if (shown) {
      const start = node.position?.start.offset ?? 0;
      const end = node.position?.end.offset ?? start;
      return draw.section(shown, (block) => written.slice(0, start) + block + written.slice(end));
    }
    const id = node.attributes?.youtube ?? '';
    if (node.name === 'video' && YOUTUBE_ID.test(id)) {
      return <p>{draw.video(`https://www.youtube.com/watch?v=${id}`, look.textLink)}</p>;
    }
    return null;
  };

  const drawn =
    part === undefined ? root : { ...root, children: openingOf(root.children ?? [])[part] };
  return <div className={cx(look.ROOT, prose)}>{children(drawn)}</div>;
};
