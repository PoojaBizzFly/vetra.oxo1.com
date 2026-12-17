/**
 * Interface language: a tiny store (no provider needed) persisted in localStorage under LANG_KEY.
 *
 * Prerendered HTML is English. On the client, useLang() reports English while the first page hydrates
 * (so the markup matches) and switches to the saved language right after; later renders use it at once.
 * The inline script in index.html sets <html lang dir> before first paint, so Arabic lays out right-to-left
 * from the start. Changing language re-renders every subscribed component; no reload.
 */
import { useCallback, useSyncExternalStore, type ReactNode } from 'react';
import { DEFAULT_LANG, LANG_KEY, isLang, langInfo, type LangCode } from './languages';
import { MESSAGES, TARGETS, type TargetLang } from './messages';

export { LANGUAGES, type LangCode } from './languages';

const norm = (s: string) => s.trim().replace(/\s+/g, ' ').toLowerCase();
/** Case-insensitive index, so "Contact us" and "Contact Us" share one entry. */
const INDEX = new Map(Object.entries(MESSAGES).map(([k, v]) => [norm(k), v]));

function readStored(): LangCode {
  try {
    const v = localStorage.getItem(LANG_KEY);
    return isLang(v) ? v : DEFAULT_LANG;
  } catch {
    return DEFAULT_LANG;
  }
}

let current: LangCode = typeof window === 'undefined' ? DEFAULT_LANG : readStored();
const listeners = new Set<() => void>();

function applyDocument(code: LangCode) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.lang = code;
  root.dir = langInfo(code).dir;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== LANG_KEY) return;
    current = readStored();
    applyDocument(current);
    listeners.forEach((l) => l());
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener('storage', onStorage);
  };
}

export function setLang(code: LangCode) {
  current = code;
  try { localStorage.setItem(LANG_KEY, code); } catch { /* private mode: still switch for this visit */ }
  applyDocument(code);
  listeners.forEach((l) => l());
}

/** The active language ('en' while prerendering and during the first hydration pass). */
export function useLang(): LangCode {
  return useSyncExternalStore(subscribe, () => current, () => DEFAULT_LANG);
}

type Vars = Record<string, string | number>;
/** Fill {placeholders}. In right-to-left text each value is bidi-isolated, so "₹1,999" or "INR" keep their own order. */
const fill = (s: string, vars?: Vars, rtl = false) => (vars ? s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? (rtl ? `\u2068${vars[k]}\u2069` : String(vars[k])) : m)) : s);

/** Translate one English phrase. Keeps the phrase's surrounding spaces; unknown phrases stay English. */
export function translate(lang: LangCode, phrase: string, vars?: Vars): string {
  if (lang === 'en' || !phrase.trim()) return fill(phrase, vars);
  const row = INDEX.get(norm(phrase));
  if (!row) return fill(phrase, vars);
  const lead = phrase.match(/^\s*/)?.[0] ?? '';
  const trail = phrase.match(/\s*$/)?.[0] ?? '';
  return lead + fill(row[TARGETS.indexOf(lang as TargetLang)], vars, langInfo(lang).dir === 'rtl') + trail;
}

/** Whether a phrase has a translation (used to keep English title-casing for untranslated text). */
export const hasTranslation = (phrase: string) => INDEX.has(norm(phrase));

/** t('Plans From {price}', { price }) in the active language. */
export function useT() {
  const lang = useLang();
  return useCallback((phrase: string, vars?: Vars) => translate(lang, phrase, vars), [lang]);
}

/** <Tr>Contact Us</Tr>, or <Tr vars={{ n: 14 }}>{'{n}-Day Free Trial'}</Tr>. Only plain-string children are translated. */
export function Tr({ children, vars }: { children: ReactNode; vars?: Vars }) {
  const t = useT();
  return <>{typeof children === 'string' ? t(children, vars) : children}</>;
}
