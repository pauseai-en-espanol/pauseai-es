import type { SiteLanguage } from '@backoffice/domain/languages';

import { faChevronDown } from '@fortawesome/free-solid-svg-icons/faChevronDown';
import { css } from '@styled-system/css';

import { wordsIn } from '@/i18n';
import { homeIn, LANGUAGE_NAMES, SITE_LANGUAGES } from '@/languages';

import { MenuGroup } from './MenuGroup';
import { hidden } from './styles';

const styles = {
  root: css({ position: 'relative', flexShrink: '0' }),
  button: css({
    display: 'flex',
    alignItems: 'center',
    gap: '1.5',
    minW: '44px',
    minH: '44px',
    px: '2.5',
    justifyContent: 'center',
    border: '1px solid',
    borderColor: 'border',
    borderRadius: 'lg',
    bg: 'surface',
    color: 'text',
    fontSize: '0.9rem',
    fontWeight: '700',
    cursor: 'pointer',
    listStyle: 'none',
    '&::-webkit-details-marker': { display: 'none' },
    _hover: { borderColor: 'text' },
    '& svg': { opacity: '0.75', _motionSafe: { transition: 'rotate 0.2s' } },
    '&:is(details[open] > *) svg': { rotate: '180deg' },
  }),
  list: css({
    position: 'absolute',
    right: '0',
    zIndex: '5',
    w: 'max-content',
    minW: '12rem',
    maxW: '17rem',
    mt: '2',
    p: '1.5',
    listStyle: 'none',
    bg: 'surface',
    border: '1px solid',
    borderColor: 'border',
    borderTop: '3px solid',
    borderTopColor: 'brand',
    borderRadius: 'xl',
    borderTopRadius: 'sm',
    boxShadow: '0 14px 34px -10px color-mix(in srgb, {colors.text} 28%, transparent)',
  }),
  link: css({
    display: 'block',
    px: '3',
    py: '2.5',
    borderRadius: 'lg',
    color: 'text',
    fontWeight: '700',
    textDecoration: 'none',
    _hover: { bg: 'background', color: 'text' },
    // Which one it's in is said by an edge too, not by a colour alone.
    '&[aria-current]': { boxShadow: 'inset 3px 0 0 {colors.brand}', bg: 'background' },
  }),
  note: css({
    display: 'block',
    color: 'muted',
    fontSize: '0.84rem',
    fontWeight: '400',
    lineHeight: '1.35',
  }),
};

const [width, height, , , chevron] = faChevronDown.icon;

/**
 * The page in the site's other languages (ADR-0005), each by its name in itself; one the page isn't in yet leads to its
 * home page, and says so. Nothing while the site is offered in Spanish alone. Plain links: another language is another
 * document.
 */
export const LanguageMenu = ({
  language,
  offered,
  versions,
}: {
  language: SiteLanguage;
  offered: readonly SiteLanguage[];
  /** Where the page is in each language it's in. */
  versions: Partial<Record<SiteLanguage, string>>;
}) =>
  offered.length === 0 ? null : (
    <div className={styles.root}>
      <MenuGroup
        summary={
          <summary className={styles.button}>
            <span aria-hidden>{language.toUpperCase()}</span>
            <span className={hidden}>
              {wordsIn(language)('languages.label', { name: LANGUAGE_NAMES[language] })}
            </span>
            <svg viewBox={`0 0 ${width} ${height}`} height="11" fill="currentColor" aria-hidden>
              <path d={String(chevron)} />
            </svg>
          </summary>
        }
      >
        <ul className={styles.list}>
          {SITE_LANGUAGES.filter((one) => one === 'es' || offered.includes(one)).map((one) => (
            <li key={one} lang={one}>
              <a
                href={versions[one] ?? homeIn(one)}
                hrefLang={one}
                className={styles.link}
                aria-current={one === language ? 'true' : undefined}
              >
                {LANGUAGE_NAMES[one]}
                {versions[one] === undefined && one !== language ? (
                  <span className={styles.note}>{wordsIn(one)('languages.toHome')}</span>
                ) : null}
              </a>
            </li>
          ))}
        </ul>
      </MenuGroup>
    </div>
  );
