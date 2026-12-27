import { inSectionOrder, parseContent, sectionBlock } from '@backoffice/domain/content';
import { Fragment, type ReactNode } from 'react';

import { fill } from '@/fill';

import type { PageOption } from './navigation-draft';
import type { ContentText } from './text';

import { SectionPages } from './SectionPages';
import * as styles from './styles';

/**
 * A body as the site would show it (content spec §4), in plain type until the site's design exists. Built from the
 * same parsing as the check (packages/domain/src/content.ts), as React elements: nothing is passed through as HTML,
 * and what the site puts in place of a block (the join form, a video, an uploaded image) is said in words, never
 * loaded. A heading of the body is two levels below the page's, so the editor's own headings stay in order.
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

/** Links the preview follows: the site's own paths and anchors, the web, mail and phones; nothing else is a link. */
const SAFE_LINK = /^(?:https?:|mailto:|tel:|\/|#)/iu;

type Heading = 'h3' | 'h4' | 'h5' | 'h6';
const HEADINGS: readonly Heading[] = ['h3', 'h4', 'h5', 'h6'];

export const Preview = ({
  body,
  subpages = [],
  onBody,
  text,
}: {
  body: string;
  /** The pages right under this one, published or not, for the block that shows them. */
  subpages?: readonly PageOption[];
  /** Gives the body with what was changed in the preview, a section's order; none where it's only read. */
  onBody?: (body: string) => void;
  text: ContentText['blocks'];
}) => {
  const root = parseContent(body) as unknown as MdNode;

  const children = (node: MdNode): ReactNode =>
    (node.children ?? []).map((child, index) => <Fragment key={index}>{render(child)}</Fragment>);

  /** An inline `:name` is text (content.ts): the site prints it as it was written. */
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
          <ol start={node.start ?? undefined}>{children(node)}</ol>
        ) : (
          <ul>{children(node)}</ul>
        );
      case 'listItem':
        return <li>{children(node)}</li>;
      case 'link':
        return node.url !== undefined && SAFE_LINK.test(node.url) ? (
          <a href={node.url} target="_blank" rel="noopener noreferrer">
            {children(node)}
          </a>
        ) : (
          <span>{children(node)}</span>
        );
      case 'linkReference':
      case 'imageReference':
        return source(node);
      case 'image':
        return (
          <span className={styles.placeholder}>{fill(text.image, { alt: node.alt ?? '' })}</span>
        );
      case 'table': {
        const [head, ...rows] = node.children ?? [];
        const align = node.align ?? [];
        const cells = (row: MdNode, Cell: 'th' | 'td') =>
          (row.children ?? []).map((cell, index) => (
            <Cell key={index} style={{ textAlign: align[index] ?? undefined }}>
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
      case 'textDirective':
        return source(node);
      case 'html':
        // Refused on saving (content.ts); shown as the text it is meanwhile, never as HTML.
        return <code>{node.value}</code>;
      default:
        return null;
    }
  };

  const renderContainer = (node: MdNode): ReactNode => {
    const attributes = node.attributes ?? {};
    if (node.name === 'recuadro') {
      return (
        <aside className={styles.block}>
          {attributes.titulo ? (
            <p>
              <strong>{attributes.titulo}</strong>
            </p>
          ) : null}
          {children(node)}
        </aside>
      );
    }
    if (node.name === 'cita') {
      return (
        <figure className={styles.block}>
          <blockquote>{children(node)}</blockquote>
          {attributes.fuente ? (
            <figcaption>{fill(text.quoteSource, { source: attributes.fuente })}</figcaption>
          ) : null}
        </figure>
      );
    }
    return <div>{children(node)}</div>;
  };

  const renderLeaf = (node: MdNode): ReactNode => {
    if (node.name === 'formulario-inscripcion') {
      return <p className={styles.placeholder}>{text.joinForm}</p>;
    }
    if (node.name === 'subpaginas') {
      const start = node.position?.start.offset;
      const end = node.position?.end.offset;
      return subpages.length === 0 ? (
        <p className={styles.placeholder}>{text.subpages}</p>
      ) : (
        <SectionPages
          pages={inSectionOrder(subpages, node.attributes?.orden)}
          onOrder={
            onBody && start !== undefined && end !== undefined
              ? (pages) => onBody(body.slice(0, start) + sectionBlock(pages) + body.slice(end))
              : undefined
          }
          text={text.section}
        />
      );
    }
    if (node.name === 'video') {
      return (
        <p className={styles.placeholder}>
          {fill(text.video, { id: node.attributes?.youtube ?? '' })}
        </p>
      );
    }
    return null;
  };

  return <div className={styles.preview}>{children(root)}</div>;
};
