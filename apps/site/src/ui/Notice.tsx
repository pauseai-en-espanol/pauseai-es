import { sayEntry } from '@backoffice/domain/short-texts';
import { faXmark } from '@fortawesome/free-solid-svg-icons/faXmark';
import { css } from '@styled-system/css';

import type { SiteNotice } from '@/backoffice/client';
import type { Reading } from '@/content/reading';

import { NoticeBar } from './NoticeBar';
import { SiteLink } from './SiteLink';

const styles = {
  bar: css({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '3',
    px: { base: '4', md: '9' },
    bg: 'subtle',
    color: 'text',
    fontSize: '0.95rem',
    fontWeight: '700',
    '&[hidden]': { display: 'none' },
  }),
  line: css({ py: '2', textAlign: 'center' }),
  link: css({ color: 'text' }),
  close: css({
    display: 'grid',
    placeItems: 'center',
    flexShrink: '0',
    w: '44px',
    h: '44px',
    borderRadius: 'lg',
    color: 'text',
    cursor: 'pointer',
    _hover: { bg: 'brand' },
  }),
};

const [width, height, , , cross] = faXmark.icon;

/** The notice of the moment over the header, if there's one. */
export const Notice = ({
  notice,
  reading,
}: {
  notice: SiteNotice | undefined;
  reading: Reading;
}) => {
  if (!notice) {
    return null;
  }
  const { label: text, language } = reading.say({ label: notice.text }, sayEntry);
  return (
    <NoticeBar
      key={notice.id}
      notice={{
        ...notice,
        text,
        href: notice.href === null ? null : reading.lead(notice.href).href,
      }}
      label={reading.t('notice.label')}
      className={styles.bar}
      buttonClassName={styles.close}
      link={
        <p className={styles.line} lang={language}>
          {notice.href === null ? (
            text
          ) : (
            <SiteLink href={notice.href} className={styles.link} reading={reading}>
              {text}
            </SiteLink>
          )}
        </p>
      }
      close={
        <svg
          viewBox={`0 0 ${width} ${height}`}
          height="18"
          fill="currentColor"
          role="img"
          aria-label={reading.t('notice.close')}
        >
          <path d={String(cross)} />
        </svg>
      }
    />
  );
};
