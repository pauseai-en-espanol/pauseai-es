import { type CSSProperties, Fragment, type ReactNode } from 'react';

import type { BodyDraw, BodyNode } from './Body.js';
import type { ImageSource } from './images.js';

import { css, cx } from '../styled-system/css/index.js';
import { credited } from './credit.js';
import { type Layer, layerOf, layersIn, pointOf } from './layers.js';
import * as look from './look.js';
import { Picture } from './Picture.js';
import { SceneStage } from './SceneStage.js';

/** With scripts, and for whoever hasn't asked for less motion; otherwise every layer is in its place, and still. */
const MOVES = '@media (scripting: enabled) and (prefers-reduced-motion: no-preference)' as const;
/** While something goes by (SceneStage.tsx). */
const moving = '[role=img]:not([data-still]) > &' as const;

const styles = {
  stage: css({
    position: 'relative',
    isolation: 'isolate',
    w: 'full',
    aspectRatio: 'var(--shape)',
    '@container (max-width: 40rem)': { aspectRatio: 'var(--shape-on-a-phone)' },
    // Never taller than what there is under the header, for all of it to be in sight at once.
    maxH: 'calc(100svh - 7.5rem)',
    overflow: 'clip',
    bg: 'surface',
    border: '1px solid',
    borderColor: 'border',
    borderRadius: '2xl',
    // Under the sticky header, with some room: where it ends (SceneStage.tsx).
    scrollMarginTop: '6rem',
  }),
  layer: css({
    position: 'absolute',
    inset: '0',
    w: 'full',
    h: 'full',
    maxW: 'none',
    objectFit: 'cover',
    objectPosition: 'var(--in-sight)',
    // How much of its own time has passed, and that starting and ending gently.
    '--time': 'clamp(0, (var(--passed, 0) - var(--from)) / (var(--to) - var(--from)), 1)',
    '--done': '(var(--time) * var(--time) * (3 - 2 * var(--time)))',
  }),
  entra: css({
    [MOVES]: {
      [moving]: {
        transform:
          'translate3d(calc((1 - var(--done)) * var(--x)), calc((1 - var(--done)) * var(--y)), 0)',
        willChange: 'transform',
      },
    },
  }),
  sale: css({
    [MOVES]: {
      [moving]: {
        transform: 'translate3d(calc(var(--done) * var(--x)), calc(var(--done) * var(--y)), 0)',
        willChange: 'transform',
      },
    },
  }),
  aparece: css({ [MOVES]: { [moving]: { opacity: 'calc(var(--done))' } } }),
  // A circle that grows until it's all there, with a soft edge.
  descubre: css({
    [MOVES]: {
      [moving]: {
        maskImage:
          'radial-gradient(circle at var(--at), #000 calc(var(--done) * 100%), transparent calc(var(--done) * 122%))',
      },
    },
  }),
  /** The same picture, around the mouse alone. */
  early: css({
    opacity: '0',
    maskImage:
      'radial-gradient(circle 11rem at var(--mouse-x, 50%) var(--mouse-y, 50%), #000 35%, transparent)',
    transition: 'opacity 0.3s',
    '@media (hover: hover)': { '[role=img]:hover > &': { opacity: '1' } },
  }),
  figure: css({ m: '0' }),
  within: css({ '&:not(:first-child)': { mt: '8' }, mb: '8' }),
  credit: css({ mt: '2', color: 'muted', fontSize: '0.8rem' }),
};

/** How it's written where the block says nothing. */
const MIDDLE = '50 50';

/** The page's width on each screen, a phone's as much wider as it leaves out at the sides. */
const sizesOf = (isOpening: boolean, onAPhone: number): string => {
  const phone = `${Math.round(100 / onAPhone)}vw`;
  return isOpening ? `(min-width: 70rem) 66rem, ${phone}` : `(min-width: 50rem) 46rem, ${phone}`;
};

/**
 * A drawing in layers that moves as the page goes by (backoffice content spec §4b). It's the shape of its first layer,
 * which the others are as large as. `isOpening`: what the page starts with, as wide as it.
 */
export const Scene = ({
  node,
  isOpening,
  draw,
}: {
  node: BodyNode;
  isOpening: boolean;
  draw: BodyDraw;
}): ReactNode => {
  const { descripcion, encuadre, recorte } = node.attributes ?? {};
  const layers = layersIn(node).flatMap((written): (Layer & { source: ImageSource })[] => {
    const layer = layerOf(written);
    const source = layer && draw.image(layer.image);
    return source ? [{ ...layer, source }] : [];
  });
  const shape = layers[0]?.source;
  if (shape === undefined) {
    return draw.noImage?.(descripcion ?? '') ?? null;
  }
  const onAPhone = 1 - Number(recorte ?? 0) / 100;
  const sizes = sizesOf(isOpening, onAPhone);
  const credits = new Map(
    layers.flatMap(({ source: { credit } }) => (credit ? [[credit.text, credit] as const] : [])),
  );
  return (
    <figure className={cx(styles.figure, !isOpening && styles.within)}>
      <SceneStage
        label={descripcion ?? ''}
        className={cx(look.ROOT, styles.stage)}
        style={
          {
            '--shape': `${shape.width} / ${shape.height}`,
            '--shape-on-a-phone': `${Math.round(shape.width * onAPhone)} / ${shape.height}`,
            '--in-sight': pointOf(encuadre || MIDDLE),
          } as CSSProperties
        }
      >
        {layers.map(({ source, does, x, y, from, to, at }, index) => {
          const picture = (className: string, style: CSSProperties) => (
            <Picture
              image={source}
              alt=""
              sizes={sizes}
              isFirst={isOpening}
              className={cx(styles.layer, className)}
              style={style}
            />
          );
          const time = { '--from': from, '--to': to };
          switch (does) {
            case 'quieta':
              return <Fragment key={index}>{picture('', {})}</Fragment>;
            case 'entra':
            case 'sale':
              return (
                <Fragment key={index}>
                  {picture(styles[does], {
                    ...time,
                    '--x': `${x}%`,
                    '--y': `${y}%`,
                  } as CSSProperties)}
                </Fragment>
              );
            case 'aparece':
              return (
                <Fragment key={index}>{picture(styles.aparece, time as CSSProperties)}</Fragment>
              );
            case 'descubre':
              return (
                <Fragment key={index}>
                  {picture(styles.descubre, { ...time, '--at': pointOf(at) } as CSSProperties)}
                  {picture(styles.early, {})}
                </Fragment>
              );
          }
        })}
      </SceneStage>
      {credits.size === 0 ? null : (
        <figcaption className={styles.credit}>
          {[...credits.values()].map((credit, index) => (
            <Fragment key={credit.text}>
              {index === 0 ? null : ' · '}
              {credited(credit, draw.link)}
            </Fragment>
          ))}
        </figcaption>
      )}
    </figure>
  );
};
