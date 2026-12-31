import type { Lang } from '../assets';
import type { Strings } from '../i18n';
import type { Theme } from '../storage';

import { markUrl } from '../assets';
import { cataloguePath, logosPath } from '../navigation';
import { Link } from './Link';
import { ThemeToggle } from './ThemeToggle';

interface Props {
  /** On the logos page. */
  onLogos: boolean;
  /** This same page in the other language. */
  otherLanguagePath: string;
  setTheme: (theme: Theme) => void;
  switchLanguage: () => void;
  t: Strings;
  theme: Theme;
  ui: Lang;
}

export const Header = ({
  onLogos,
  otherLanguagePath,
  setTheme,
  switchLanguage,
  t,
  theme,
  ui,
}: Props) => (
  <header className="masthead">
    <div className="wrap">
      <Link className="brand" to={cataloguePath(ui)} aria-label={`${t.app.title} · ${t.app.home}`}>
        <img src={markUrl()} alt="" width="36" height="36" />
        <span>{t.app.title}</span>
      </Link>
      <nav className="tools">
        <Link to={logosPath(ui)} aria-current={onLogos ? 'page' : undefined}>
          {t.logos.link}
        </Link>
        <Link to={otherLanguagePath} lang={ui === 'es' ? 'en' : 'es'} onVisit={switchLanguage}>
          <span className="wide">{t.app.otherLanguage.name}</span>
          <span className="narrow">{t.app.otherLanguage.short}</span>
        </Link>
        <ThemeToggle setTheme={setTheme} t={t} theme={theme} />
      </nav>
    </div>
  </header>
);
