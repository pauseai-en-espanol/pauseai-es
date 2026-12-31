import type { FontBook } from '@pauseai-es/merch-core';

import { lazy, Suspense, useEffect, useRef, useState } from 'react';

import type { Settings } from './settings';

import { CARDS, designBySlug, type Lang, loadFonts, SOURCE_URL } from './assets';
import { CataloguePage } from './components/CataloguePage';
import { Header } from './components/Header';
import { TeePage } from './components/TeePage';
import { initialUiLang, pathLang, STRINGS } from './i18n';
import { cataloguePath, logosPath, NavigationContext, readRoute, type Route } from './navigation';
import { teePath } from './share';
import { loadPreferences, savePreferences, type Theme } from './storage';

// The logos page and every logo file it offers load only when it opens.
const LogosPage = lazy(() =>
  import('./components/LogosPage').then((m) => ({ default: m.LogosPage })),
);

/** The address of a page, in an interface language. */
const pathOf = (route: Route, ui: Lang): string => {
  if (route.page === 'tee') return teePath(route.settings, ui);
  return route.page === 'logos' ? logosPath(ui) : cataloguePath(ui);
};

/** What an entry of the browser's history remembers besides its address. */
interface Entry {
  /** The page before this one is the catalogue. */
  fromCatalogue?: boolean;
  /** How far down the page was when it was left. */
  scroll?: number;
}
const entry = (): Entry => (history.state as Entry | null) ?? {};

/** Set this entry's address, keeping what it remembers. */
const setAddress = (path: string, more: Entry = {}) =>
  history.replaceState({ ...entry(), ...more }, '', path);

export const App = () => {
  const [preferences, setPreferences] = useState(loadPreferences);
  const { theme } = preferences;
  // The page (/ or /en/) sets the interface language, and the address the page.
  const [ui, setUi] = useState<Lang>(() => initialUiLang(preferences.ui));
  const t = STRINGS[ui];
  const [route, setRoute] = useState<Route>(() => readRoute(location));
  /** Each page opened: how it was reached, with Back or Forward or from the catalogue. */
  const [visit, setVisit] = useState(() => ({
    back: false,
    fromCatalogue: entry().fromCatalogue ?? false,
    n: 0,
  }));
  const [fonts, setFonts] = useState<FontBook | null>(null);

  useEffect(() => {
    void loadFonts().then(setFonts);
  }, []);

  useEffect(() => savePreferences(preferences), [preferences]);
  useEffect(() => {
    if (theme === 'auto') delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = theme;
  }, [theme]);

  const title =
    route.page === 'tee'
      ? designBySlug(route.settings.slug).title[ui]
      : route.page === 'logos'
        ? t.logos.title
        : null;
  useEffect(() => {
    document.documentElement.lang = ui;
    document.title = title ? `${title} · ${t.app.title}` : t.app.title;
  }, [ui, title, t.app.title]);

  // The address is the page on screen. A tee's follows it as it changes
  // (share.ts): replaced, not pushed, so Back leaves the page, and a moment
  // later, so typing doesn't flood the history API.
  const path = pathOf(route, ui);
  useEffect(() => {
    const timer = setTimeout(() => {
      if (path !== location.pathname + location.search + location.hash) setAddress(path);
    }, 200);
    return () => clearTimeout(timer);
  }, [path]);

  useEffect(() => {
    const onPop = () => {
      setUi(pathLang());
      setRoute(readRoute(location));
      const { fromCatalogue = false } = entry();
      setVisit(({ n }) => ({ back: true, fromCatalogue, n: n + 1 }));
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = (to: string) => {
    // This entry keeps the page as it's left, for Back.
    setAddress(path, { scroll: window.scrollY });
    const fromCatalogue = route.page === 'catalogue';
    history.pushState({ fromCatalogue } satisfies Entry, '', to);
    setUi(pathLang());
    setRoute(readRoute(location));
    setVisit(({ n }) => ({ back: false, fromCatalogue, n: n + 1 }));
  };

  // A new page starts at its title; going back, the catalogue is where it was
  // left, at the tee just seen.
  const lastTee = useRef<null | string>(null);
  useEffect(() => {
    if (visit.n === 0) return;
    window.scrollTo(0, visit.back ? (entry().scroll ?? 0) : 0);
    const card = visit.back && lastTee.current && `[data-card="${CSS.escape(lastTee.current)}"]`;
    const target =
      (card && document.querySelector<HTMLElement>(card)) ||
      document.querySelector<HTMLElement>('h1');
    target?.focus({ preventScroll: true });
  }, [visit]);
  const slug = route.page === 'tee' ? route.settings.slug : null;
  useEffect(() => {
    if (slug) {
      lastTee.current = CARDS.find((c) => c.designs.some((d) => d.slug === slug))?.key ?? null;
    }
  }, [slug]);

  const otherUi: Lang = ui === 'es' ? 'en' : 'es';
  const switchLanguage = () => {
    setAddress(path);
    history.pushState(history.state, '', pathOf(route, otherUi));
    setUi(otherUi);
    setPreferences((p) => ({ ...p, ui: otherUi }));
  };

  const changeTee = (settings: Settings) => setRoute({ page: 'tee', settings });

  return (
    <NavigationContext value={navigate}>
      <Header
        onLogos={route.page === 'logos'}
        otherLanguagePath={pathOf(route, otherUi)}
        setTheme={(next: Theme) => setPreferences((p) => ({ ...p, theme: next }))}
        switchLanguage={switchLanguage}
        t={t}
        theme={theme}
        ui={ui}
      />

      {route.page === 'catalogue' && <CataloguePage ready={fonts !== null} t={t} ui={ui} />}
      {route.page === 'tee' && (
        <TeePage
          key={visit.n}
          change={changeTee}
          fonts={fonts}
          goBack={visit.fromCatalogue ? () => history.back() : undefined}
          settings={route.settings}
          t={t}
          ui={ui}
        />
      )}
      {route.page === 'logos' && (
        <Suspense fallback={<p className="wrap hint">{t.app.loading}</p>}>
          <LogosPage t={t} />
        </Suspense>
      )}

      <footer className="footer">
        <div className="wrap">
          <span>
            {t.app.madeBy} <a href="https://pauseai.es">PauseAI en Español</a>
          </span>
          <span className="footer-links">
            <a href={`https://creativecommons.org/licenses/by-sa/4.0/deed.${ui}`}>
              {t.app.licence}
            </a>
            <a href={SOURCE_URL}>{t.app.source}</a>
          </span>
        </div>
      </footer>
    </NavigationContext>
  );
};
