import { parseContent } from '@backoffice/domain/content';
import { Fragment, type ReactNode } from 'react';

import { css, cx } from '../styled-system/css/index.js';
import { Heading, type Level } from './Heading.js';
import { isLink } from './links.js';
import * as look from './look.js';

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
  /** A section's pages in the order its block gives; `written` is the body with another block in its place. */
  subpages: (order: string | null | undefined, written: (block: string) => string) => ReactNode;
  /** Every doubt, to look through, its themes in the order its block gives. */
  doubts: (themes: string | null | undefined) => ReactNode;
  /** An uploaded image, and raw HTML, which can't be saved: nothing on the site. */
  image?: (alt: string) => ReactNode;
  html?: (source: string) => ReactNode;
  /** What changes from another version, where a version is compared; none on the site. */
  mark?: (mark: BodyMark, children: ReactNode) => ReactNode;
}

const prose = css({
  '& > * + *': { mt: '4' },
  '& > :first-child': { mt: '0' },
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
const quote = css({ my: '8', '& figcaption': { mt: '2', color: 'muted', fontSize: '0.9rem' } });

export const SiteBody = ({
  body,
  level = 1,
  narrow = false,
  draw,
}: {
  /** As it's written, or parsed already. */
  body: string | BodyNode;
  /** The page's title's level: the body's headings start one below. */
  level?: Level;
  narrow?: boolean;
  draw: BodyDraw;
}) => {
  const written = typeof body === 'string' ? body : '';
  const root = typeof body === 'string' ? (parseContent(body) as unknown as BodyNode) : body;

  const children = (node: BodyNode): ReactNode =>
    (node.children ?? []).map((child, index) => <Fragment key={index}>{render(child)}</Fragment>);

  /** An inline `:name` is text (content.ts): printed as it was written. */
  const source = (node: BodyNode): string => {
    const start = node.position?.start.offset;
    const end = node.position?.end.offset;
    return start === undefined || end === undefined ? '' : written.slice(start, end);
  };

  const render = (node: BodyNode): ReactNode => {
    switch (node.type) {
      case 'paragraph':
        return <p>{children(node)}</p>;
      case 'heading': {
        const depth = node.depth ?? 1;
        const types = narrow ? HEADINGS_NARROW : HEADINGS;
        return (
          <Heading
            level={level}
            below={depth}
            className={cx(look.title, types[depth - 1] ?? types[3])}
          >
            {children(node)}
          </Heading>
        );
      }
      case 'text':
        return node.value;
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
      case 'image':
        return draw.image?.(node.alt ?? '') ?? null;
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
    return <div>{children(node)}</div>;
  };

  const renderLeaf = (node: BodyNode): ReactNode => {
    if (node.name === 'formulario-inscripcion') {
      return draw.joinForm();
    }
    if (node.name === 'dudas') {
      return draw.doubts(node.attributes?.temas);
    }
    if (node.name === 'subpaginas') {
      const start = node.position?.start.offset ?? 0;
      const end = node.position?.end.offset ?? start;
      return draw.subpages(
        node.attributes?.orden,
        (block) => written.slice(0, start) + block + written.slice(end),
      );
    }
    const id = node.attributes?.youtube ?? '';
    if (node.name === 'video' && YOUTUBE_ID.test(id)) {
      return <p>{draw.video(`https://www.youtube.com/watch?v=${id}`, look.textLink)}</p>;
    }
    return null;
  };

  return <div className={cx(look.ROOT, prose)}>{children(root)}</div>;
};
