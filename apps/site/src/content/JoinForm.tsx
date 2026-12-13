'use client';

import { css } from '@styled-system/css';
import { useEffect, useRef, useState } from 'react';

/** Global's join form, as the current site embeds it (pauseai-website-es's OnboardingEmbed.svelte; PLAN Q2). */
const ORIGIN = 'https://pauseai.info';
const SRC = `${ORIGIN}/embed/onboarding-form?bg=fff&locale=es`;
const JOIN_FORM_FALLBACK = `${ORIGIN}/join`;

const styles = {
  frame: css({ mt: '8', mb: '2', border: '1px solid', borderColor: 'border', borderRadius: 'md' }),
  iframe: css({ w: 'full', border: '0', display: 'block' }),
  fallback: css({ fontSize: '0.9rem', color: 'muted' }),
};

/**
 * The form, in a frame from Global's site that tells this page its height at every step: without listening, later
 * steps are cut off. Only messages from that frame, from that origin, with a number, are heard.
 */
export const JoinForm = ({
  title,
  fallback,
  fallbackLink,
}: {
  title: string;
  fallback: string;
  fallbackLink: string;
}) => {
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(900);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== ORIGIN || event.source !== frame.current?.contentWindow) {
        return;
      }
      const reported: unknown = (event.data as { height?: unknown } | null)?.height;
      if (typeof reported === 'number' && Number.isFinite(reported) && reported > 0) {
        setHeight(reported);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  return (
    <>
      <div className={styles.frame}>
        <iframe
          ref={frame}
          src={SRC}
          title={title}
          className={styles.iframe}
          style={{ height }}
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
      <p className={styles.fallback}>
        {fallback} <a href={JOIN_FORM_FALLBACK}>{fallbackLink}</a>.
      </p>
    </>
  );
};
