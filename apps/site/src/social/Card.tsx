import { siteColors as c } from '@pauseai-es/site-ui/colors';
import { LogoDrawing } from '@pauseai-es/site-ui/Logo';
import { LOGO } from '@pauseai-es/site-ui/logo-size';

import { CARD, fit, LINE_HEIGHT, ROOMS } from './size';

/** A risk's illustration (./art), over the title or beside it, as it was drawn for. */
export interface Art {
  src: string;
  place: 'above' | 'beside';
}

export interface CardProps {
  look: 'home' | 'page' | 'risk';
  kicker: string;
  title: string;
  art?: Art;
}

const TOP = 14;
const ART_ABOVE = 350;
const ART_BESIDE = 580;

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

/** The brand's mark, as tall as the card and partly off its edge: the pause, before a word is read. */
const Mark = ({ size, right, top }: { size: number; right: number; top: number }) => (
  <svg
    viewBox="0 0 905 929"
    width={size}
    height={(size * 929) / 905}
    style={{ position: 'absolute', right, top }}
  >
    <circle cx="452.5" cy="464.5" r="452.5" fill={c.brand} />
    <rect fill="#ffffff" x="317.63" y="308.56" width="103.96" height="363.58" />
    <rect fill="#ffffff" x="507.17" y="308.54" width="103.96" height="363.6" />
    <path
      fill="#ffffff"
      d="M 542.42 186.22 A 0.32 0.31 -76.6 0 1 542.83 185.96 L 585.37 200.27 A 0.70 0.69 -77.1 0 1 585.84 201.03 C 581.81 230.98 563.22 258.02 533.94 267.94 C 523.52 271.47 512.87 271.20 501.97 269.39 Q 487.03 266.90 473.10 257.93 C 461.28 250.32 454.11 245.45 440.80 237.97 C 433.35 233.79 420.34 230.80 411.51 233.12 C 398.63 236.50 391.50 247.18 389.91 259.94 A 0.32 0.32 0.0 0 1 389.49 260.20 L 346.88 245.87 A 0.53 0.52 -76.6 0 1 346.53 245.30 C 350.25 216.96 368.24 189.40 395.55 178.78 C 411.33 172.65 430.23 174.07 445.15 181.62 Q 459.09 188.68 465.77 193.00 C 473.23 197.81 484.38 205.36 493.30 208.95 C 501.34 212.18 512.37 214.79 520.70 212.66 C 533.23 209.46 540.93 198.61 542.42 186.22 Z"
    />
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

/**
 * The picture a link to the site shows when it is shared. Its title is the page's, as large as it fits, since most
 * people see it on a phone, a few centimetres wide. Drawn by Satori, which knows inline styles, flex and `<img>` alone.
 */
export const Card = ({ look, kicker, title, art }: CardProps) => {
  const dark = look !== 'page';
  const frame = {
    display: 'flex',
    position: 'relative',
    width: '100%',
    height: '100%',
    backgroundColor: dark ? c.text : c.background,
    color: dark ? c.surface : c.text,
    fontFamily: 'Saira Condensed',
    borderTop: `${TOP}px solid ${c.brand}`,
  } as const;
  const label = dark ? c.brand : c.link;
  const words = dark ? c.surface : c.text;

  if (art?.place === 'above') {
    return (
      <div style={{ ...frame, flexDirection: 'column' }}>
        {/* oxlint-disable-next-line next/no-img-element -- drawn into a PNG, never sent to a browser */}
        <img src={art.src} width={CARD.width} height={ART_ABOVE} alt="" />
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
  const beside = art?.place === 'beside' ? art : undefined;
  return (
    <div style={frame}>
      {beside ? (
        // oxlint-disable-next-line next/no-img-element -- drawn into a PNG, never sent to a browser
        <img
          src={beside.src}
          width={ART_BESIDE}
          height={CARD.height}
          alt=""
          style={{ position: 'absolute', right: 0, top: -TOP }}
        />
      ) : (
        <Mark size={600} right={-150} top={0} />
      )}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          width: beside ? CARD.width - ART_BESIDE : 850,
          padding: beside ? '52px 40px 48px 56px' : '56px 40px 52px 64px',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <Kicker color={label}>{kicker}</Kicker>
          <Title room={beside ? 'column' : 'wide'}>{title}</Title>
        </div>
        <Words height={beside ? 74 : 84} color={words} />
      </div>
    </div>
  );
};
