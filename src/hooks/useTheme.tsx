import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type Theme = 'dark' | 'light';
interface ThemeCtx { theme: Theme; toggle: () => void; setTheme: (t: Theme) => void }

const Ctx = createContext<ThemeCtx | null>(null);

/** The one storage key for the theme (also read by the inline script in index.html before first paint). */
export const THEME_KEY = 'vozango-theme';

/**
 * Light is the strict default. Dark is used only when the visitor picked it with a theme toggle; the OS
 * `prefers-color-scheme` setting is deliberately ignored. Keep in step with the inline script in index.html.
 */
export const DEFAULT_THEME: Theme = 'light';

/** Apply a theme to the whole document: .dark class, data-theme, native color-scheme and the browser UI colour. */
export function applyTheme(t: Theme) {
  const root = document.documentElement;
  root.classList.toggle('dark', t === 'dark');
  root.dataset.theme = t;
  root.style.colorScheme = t;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'dark' ? '#07071a' : '#F8FAFC');
}

/** The visitor's saved choice, or null when they never used a toggle. */
function storedTheme(): Theme | null {
  try {
    const v = localStorage.getItem(THEME_KEY);
    return v === 'light' || v === 'dark' ? v : null;
  } catch { return null; /* storage unavailable */ }
}

function initialTheme(): Theme {
  if (typeof window === 'undefined') return DEFAULT_THEME;
  return storedTheme() ?? DEFAULT_THEME;
}

/**
 * One global theme for the whole app. It is mounted once above the router, so in-app navigation never
 * re-initialises it; reloads and deep links read the same saved choice (here and in index.html before paint).
 * Only an explicit choice (toggle / setTheme) is written to localStorage, so the default is never saved as
 * if the visitor had picked it.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(initialTheme);
  useEffect(() => { applyTheme(theme); }, [theme]);

  const choose = useCallback((t: Theme) => {
    try { localStorage.setItem(THEME_KEY, t); } catch { /* private mode: still applies for this page view */ }
    setThemeState(t);
  }, []);
  const toggle = useCallback(() => setThemeState((t) => {
    const next: Theme = t === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(THEME_KEY, next); } catch { /* ignore */ }
    return next;
  }), []);

  // Keep other open tabs and windows in step, and restore the saved choice on back/forward-cache restores.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => { if (e.key === THEME_KEY) setThemeState(e.newValue === 'dark' ? 'dark' : 'light'); };
    const onShow = (e: PageTransitionEvent) => { if (e.persisted) setThemeState(storedTheme() ?? DEFAULT_THEME); };
    window.addEventListener('storage', onStorage);
    window.addEventListener('pageshow', onShow);
    return () => { window.removeEventListener('storage', onStorage); window.removeEventListener('pageshow', onShow); };
  }, []);

  const value = useMemo(() => ({ theme, toggle, setTheme: choose }), [theme, toggle, choose]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useTheme(): ThemeCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
