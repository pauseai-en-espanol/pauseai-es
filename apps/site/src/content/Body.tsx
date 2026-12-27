import { parseContent } from '@backoffice/domain/content';
import { css } from '@styled-system/css';
import Link from 'next/link';
import { Fragment, type ReactNode } from 'react';

import type { IndexEntry } from '@/backoffice/client';

import { t } from '@/i18n';

import { JoinForm } from './JoinForm';
import { Subpages } from './Subpages';

/**
 * A page's body (content spec §4): the backoffice's own parsing (packages/domain), rendered as React elements on the
 * server. Content is data, never code (ADR-0004): nothing is passed through as HTML, and only the site's named blocks
 * become anything but text. A heading of the body is one level below the page's title.
 */

interface MdNode {
  type: string;
  children?: MdNode[];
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

/** The site's own pages and anchors, followed by its router. */
const OWN = /^(?:\/(?!\/)|#)/u;
/** Other sites, mail and phones: plain links. Anything else is no link. */
const OTHER = /^(?:https?:|mailto:|tel:)/iu;

type Heading = 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
const HEADINGS: readonly Heading[] = ['h2', 'h3', 'h4', 'h5', 'h6'];

const prose = css({
  // A text's column; a block of cards takes the whole sheet.
  '& > :not([data-block])': { maxW: 'prose' },
  '& > * + *': { mt: '4' },
  // Its own headings and lists, not those of a block in it.
  '& > :is(h2, h3, h4, h5, h6)': { mt: '8', mb: '2' },
  '& :is(ul, ol):not([data-block] *, [data-block])': { pl: '8' },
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
});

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

const YOUTUBE_ID = /^[\w-]{11}$/u;

export const Body = ({
  body,
  subpages = [],
}: {
  body: string;
  /** The published pages right under this one, for the block that shows them. */
  subpages?: readonly IndexEntry[];
}) => {
  const root = parseContent(body) as unknown as MdNode;

  const children = (node: MdNode): ReactNode =>
    (node.children ?? []).map((child, index) => <Fragment key={index}>{render(child)}</Fragment>);

  /** An inline `:name` is text (content.ts): printed as it was written. */
  const source = (node: MdNode): string => {
    const start = node.position?.start.offset;
    const end = node.position?.end.offset;
    return start === undefined || end === undefined ? '' : body.slice(start, end);
  };

  const render = (node: MdNode): ReactNode => {
    switch (node.type) {
      case 'paragraph':
        return <p>{children(node)}</p>;
      case 'heading': {
        const Tag =
          HEADINGS[Math.min(Math.max((node.depth ?? 1) - 1, 0), HEADINGS.length - 1)] ?? 'h6';
        return <Tag>{children(node)}</Tag>;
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
        if (node.url !== undefined && OWN.test(node.url)) {
          return <Link href={node.url}>{children(node)}</Link>;
        }
        return node.url !== undefined && OTHER.test(node.url) ? (
          <a href={node.url}>{children(node)}</a>
        ) : (
          <span>{children(node)}</span>
        );
      case 'linkReference':
      case 'imageReference':
      case 'textDirective':
        return source(node);
      case 'image':
        // Uploaded images come with the backoffice's step C4; until then the site shows none.
        return null;
      case 'table': {
        const [head, ...rows] = node.children ?? [];
        const align = node.align ?? [];
        const cells = (row: MdNode, Cell: 'th' | 'td') =>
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
      default:
        // Raw HTML among them: refused when saved (content.ts), and never passed through.
        return null;
    }
  };

  const renderContainer = (node: MdNode): ReactNode => {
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
            <figcaption>{t('content.quoteSource', { source: attributes.fuente })}</figcaption>
          ) : null}
        </figure>
      );
    }
    return <div>{children(node)}</div>;
  };

  const renderLeaf = (node: MdNode): ReactNode => {
    if (node.name === 'formulario-inscripcion') {
      return (
        <JoinForm
          title={t('content.joinTitle')}
          fallback={t('content.joinFallback')}
          fallbackLink={t('content.joinFallbackLink')}
        />
      );
    }
    if (node.name === 'subpaginas') {
      return <Subpages pages={subpages} />;
    }
    const id = node.attributes?.youtube ?? '';
    if (node.name === 'video' && YOUTUBE_ID.test(id)) {
      // A link, not an embed: nothing of YouTube's loads until the visitor chooses to go there (ADR-0004, privacy).
      return (
        <p>
          <a href={`https://www.youtube.com/watch?v=${id}`}>{t('content.video')}</a>
        </p>
      );
    }
    return null;
  };

  return <div className={prose}>{children(root)}</div>;
};
