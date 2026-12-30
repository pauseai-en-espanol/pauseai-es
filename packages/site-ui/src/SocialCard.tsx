import { siteColors as c, photoVeil } from './colors.js';
import { LOGO } from './logo-size.js';
import { LogoDrawing } from './Logo.js';
import { Mark } from './Mark.js';
import {
  fit,
  LINE_HEIGHT,
  MOST_COVERS,
  placeOf,
  ROOMS,
  SOCIAL_CARD,
  SOCIAL_TOP,
  type SocialCover,
} from './social.js';

export interface SocialCardProps {
  kicker: string;
  title: string;
  /** The home page's is dark, as those with a picture are. */
  isHome?: boolean;
  /** The page's cover; for a section without one of its own, those of its pages. */
  covers?: readonly (SocialCover & { credit: string | null })[];
}

const Words = ({ height, color }: { height: number; color: string }) => (
  <svg
    viewBox={`0 0 ${LOGO.width} ${LOGO.height}`}
    width={(height * LOGO.width) / LOGO.height}
    height={height}
    fill="none"
  >
    {LogoDrawing({ color })}
  </svg>
);

const Kicker = ({ color, children }: { color: string; children: string }) => (
  <div
    style={{
      display: 'flex',
      color,
      fontFamily: 'Roboto Slab',
      fontSize: 27,
      letterSpacing: 2.5,
      textTransform: 'uppercase',
    }}
  >
    {children}
  </div>
);

const Title = ({ room, children }: { room: keyof typeof ROOMS; children: string }) => {
  const { size, lines } = fit(children, room);
  return (
    <div
      style={{
        display: 'block',
        width: ROOMS[room].width,
        fontSize: size,
        lineHeight: LINE_HEIGHT,
        marginTop: 14,
        lineClamp: lines,
      }}
    >
      {children}
    </div>
  );
};

/** As `veil`, in the one form Satori knows. */
const VEIL = `${c.text}${Math.round(photoVeil.credit * 255).toString(16)}`;

/** The pictures, each cropped around its point, and whose they are over the corner of each. */
const Covers = ({
  covers,
  width,
  height,
}: {
  covers: NonNullable<SocialCardProps['covers']>;
  width: number;
  height: number;
}) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', height }}>
    {covers.slice(0, MOST_COVERS).map(({ src, x, y, credit }, index) => (
      <div key={index} style={{ display: 'flex', position: 'relative', width, height }}>
        <img
          src={src}
          width={width}
          height={height}
          alt=""
          style={{ width, height, objectFit: 'cover', objectPosition: `${x}% ${y}%` }}
        />
        {credit ? (
          <div
            style={{
              position: 'absolute',
              right: 0,
              bottom: 0,
              padding: '4px 12px',
              backgroundColor: VEIL,
              color: c.surface,
              fontFamily: 'Roboto Slab',
              fontSize: 18,
            }}
          >
            {credit}
          </div>
        ) : null}
      </div>
    ))}
  </div>
);

/**
 * The picture a link to the site shows when it is shared. Its title is the page's, as large as it fits, since most
 * people see it on a phone, a few centimetres wide. The site draws it with Satori, which knows inline styles, flex and
 * `<img>` alone; the backoffice shows it as it is, in its own size.
 */
export const SocialCard = ({ kicker, title, isHome = false, covers = [] }: SocialCardProps) => {
  const place = placeOf(covers);
  const dark = isHome || place !== undefined;
  const frame = {
    display: 'flex',
    position: 'relative',
    overflow: 'hidden',
    boxSizing: 'border-box',
    width: SOCIAL_CARD.width,
    height: SOCIAL_CARD.height,
    backgroundColor: dark ? c.text : c.background,
    color: dark ? c.surface : c.text,
    fontFamily: 'Saira Condensed',
    fontWeight: 700,
    borderTop: `${SOCIAL_TOP}px solid ${c.brand}`,
  } as const;
  const label = dark ? c.brand : c.link;
  const words = dark ? c.surface : c.text;

  if (place?.place === 'above') {
    return (
      <div style={{ ...frame, flexDirection: 'column' }}>
        <Covers covers={covers} width={place.width} height={place.height} />
        <div style={{ display: 'flex', flex: 1, alignItems: 'center', padding: '0 56px' }}>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <Kicker color={label}>{kicker}</Kicker>
            <Title room="strip">{title}</Title>
          </div>
          <div style={{ display: 'flex', flex: 1, justifyContent: 'flex-end' }}>
            <Words height={62} color={words} />
          </div>
        </div>
      </div>
    );
  }
  return (
    <div style={frame}>
      {place ? (
        <div
          style={{
            display: 'flex',
            position: 'absolute',
            right: 0,
            top: -SOCIAL_TOP,
            width: place.width,
          }}
        >
          <Covers covers={covers} width={place.width} height={place.height} />
        </div>
      ) : (
        // As tall as the card and partly off its edge: the pause, before a word is read.
        <Mark width={600} style={{ position: 'absolute', right: -150, top: 0 }} />
      )}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          boxSizing: 'border-box',
          width: place ? SOCIAL_CARD.width - place.width : 850,
          padding: place ? '52px 40px 48px 56px' : '56px 40px 52px 64px',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <Kicker color={label}>{kicker}</Kicker>
          <Title room={place ? 'column' : 'wide'}>{title}</Title>
        </div>
        <Words height={place ? 74 : 84} color={words} />
      </div>
    </div>
  );
};
