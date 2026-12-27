import { faXmark } from '@fortawesome/free-solid-svg-icons/faXmark';
import { css } from '@styled-system/css';

import type { SiteNotice } from '@/backoffice/client';

import { t } from '@/i18n';

import { NavLink } from './NavLink';
import { NoticeBar } from './NoticeBar';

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
export const Notice = ({ notice }: { notice: SiteNotice | undefined }) =>
  notice ? (
    <NoticeBar
      key={notice.id}
      notice={notice}
      label={t('notice.label')}
      className={styles.bar}
      buttonClassName={styles.close}
      link={
        <p className={styles.line}>
          {notice.href === null ? (
            notice.text
          ) : (
            <NavLink link={{ label: notice.text, href: notice.href }} className={styles.link} />
          )}
        </p>
      }
      close={
        <svg
          viewBox={`0 0 ${width} ${height}`}
          height="18"
          fill="currentColor"
          role="img"
          aria-label={t('notice.close')}
        >
          <path d={String(cross)} />
        </svg>
      }
    />
  ) : null;
