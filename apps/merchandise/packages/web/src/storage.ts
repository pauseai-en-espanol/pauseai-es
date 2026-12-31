import type { Lang } from './assets';

/**
 * What this browser remembers: the theme and the interface language, once
 * chosen. Tees aren't stored: each one is its address (share.ts), so opening
 * someone's link never changes anything here. Storage can be unavailable
 * (private mode, blocked site data), so every access is guarded and the app
 * works without it.
 */

/** Also read by index.html, which sets the theme before the first paint. */
const KEY = 'pauseai-merch';
const VERSION = 1;

export type Theme = 'auto' | 'dark' | 'light';

const THEMES: Theme[] = ['auto', 'light', 'dark'];

export interface Preferences {
  theme: Theme;
  /** Only once chosen by hand: until then the page and the browser decide. */
  ui?: Lang;
}

export const loadPreferences = (): Preferences => {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Record<string, unknown>;
    return {
      theme: THEMES.includes(data.theme as Theme) ? (data.theme as Theme) : 'auto',
      ui: data.ui === 'en' || data.ui === 'es' ? data.ui : undefined,
    };
  } catch {
    return { theme: 'auto' };
  }
};

export const savePreferences = (preferences: Preferences) => {
  try {
    localStorage.setItem(KEY, JSON.stringify({ v: VERSION, ...preferences }));
  } catch {
    // Storage full or blocked: the page keeps working, it just won't remember.
  }
};
