/**
 * Whole-site translation via the Google Website Translator.
 *
 * The site is authored in English. When a visitor picks another language we store it in the
 * `googtrans` cookie (the format Google's script reads) and load the script, which translates the
 * page and keeps translating content React renders later (route changes, modals, menus).
 * Nothing is downloaded for visitors who stay in English.
 */

export type Language = { code: string; label: string; native: string };

export const LANGUAGES: Language[] = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
  { code: 'mr', label: 'Marathi', native: 'मराठी' },
  { code: 'bn', label: 'Bengali', native: 'বাংলা' },
  { code: 'ta', label: 'Tamil', native: 'தமிழ்' },
  { code: 'te', label: 'Telugu', native: 'తెలుగు' },
  { code: 'gu', label: 'Gujarati', native: 'ગુજરાતી' },
  { code: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ' },
  { code: 'ml', label: 'Malayalam', native: 'മലയാളം' },
  { code: 'pa', label: 'Punjabi', native: 'ਪੰਜਾਬੀ' },
  { code: 'or', label: 'Odia', native: 'ଓଡ଼ିଆ' },
  { code: 'ur', label: 'Urdu', native: 'اردو' },
  { code: 'es', label: 'Spanish', native: 'Español' },
  { code: 'fr', label: 'French', native: 'Français' },
  { code: 'de', label: 'German', native: 'Deutsch' },
  { code: 'ar', label: 'Arabic', native: 'العربية' },
  { code: 'ja', label: 'Japanese', native: '日本語' },
  { code: 'zh-CN', label: 'Chinese', native: '中文' },
];

const EVENT = 'site:langchange';
const SCRIPT_SRC = 'https://translate.google.com/translate_a/element.js?cb=__gtInit';

declare global {
  interface Window {
    __gtInit?: () => void;
    google?: { translate?: { TranslateElement: new (opts: object, id: string) => unknown } };
  }
}

/** Current language from the cookie ('en' when untranslated or on the server). */
export function getLanguage(): string {
  if (typeof document === 'undefined') return 'en';
  const m = document.cookie.match(/(?:^|;\s*)googtrans=\/[^/]*\/([^;]+)/);
  const code = m ? decodeURIComponent(m[1]) : 'en';
  return LANGUAGES.some((l) => l.code === code) ? code : 'en';
}

/** Google writes the cookie on the bare host and on the parent domain, so both are set and cleared. */
function writeCookie(value: string | null) {
  const host = location.hostname;
  const parts = host.split('.');
  const domains = ['', host, parts.length > 2 ? '.' + parts.slice(-2).join('.') : '.' + host];
  for (const d of domains) {
    const dom = d ? `; domain=${d}` : '';
    document.cookie = value
      ? `googtrans=${value}; path=/; max-age=31536000; SameSite=Lax${dom}`
      : `googtrans=; path=/; max-age=0${dom}`;
  }
}

/**
 * Bridge between React and Google Translate.
 *
 * Google swaps each text node React rendered for its own <font> wrappers holding the translation.
 * React still holds the original (now detached) text node, so without help:
 *  - text React updates later (prices, counters, toggles) never changes on screen;
 *  - text React removes stays visible, and inserting next to it throws.
 * A MutationObserver records which <font> wrappers replaced which text node. Updates to a replaced
 * node put the node back in place of its wrappers (showing the new value), and remove/insert calls
 * aimed at a replaced node are redirected to its wrappers.
 */
const replacedBy = new WeakMap<Text, Element[]>();
const mappedFonts = new WeakSet<Element>();

function isFont(n: Node | null): n is Element { return !!n && n.nodeName === 'FONT'; }

/** The wrappers currently standing in for `t` (empty when it is not replaced or they are gone). */
function wrappersOf(t: Node): Element[] {
  if (t.nodeType !== Node.TEXT_NODE || t.parentNode) return [];
  return (replacedBy.get(t as Text) ?? []).filter((f) => f.parentNode);
}

function recordReplacement(text: Text, last: Node | null) {
  const fonts: Element[] = [];
  // Wrappers sit where the text node was; one text can become several (one per sentence).
  for (let n = last; isFont(n) && !mappedFonts.has(n); n = n.previousSibling) fonts.unshift(n);
  if (!fonts.length) return;
  fonts.forEach((f) => mappedFonts.add(f));
  replacedBy.set(text, fonts);
}

/** Put the original text node back where its wrappers are. */
function restore(t: Text) {
  const fonts = wrappersOf(t);
  if (!fonts.length) return;
  const parent = fonts[0].parentNode!;
  nativeInsertBefore.call(parent, t, fonts[0]);
  fonts.forEach((f) => nativeRemoveChild.call(parent, f));
  replacedBy.delete(t);
}

// Captured when the bridge installs (Node does not exist while prerendering).
let nativeRemoveChild: Node['removeChild'];
let nativeInsertBefore: Node['insertBefore'];

function installBridge() {
  const proto = Node.prototype as Node & { __gtBridge?: boolean };
  if (proto.__gtBridge) return;
  proto.__gtBridge = true;
  nativeRemoveChild = proto.removeChild;
  nativeInsertBefore = proto.insertBefore;

  new MutationObserver((records) => {
    for (const r of records) {
      r.removedNodes.forEach((n) => {
        if (n.nodeType !== Node.TEXT_NODE || n.parentNode) return;
        // replaceChild: the wrapper arrives in the same record; insertBefore + removeChild: it is the previous sibling.
        const added = [...r.addedNodes].filter(isFont);
        recordReplacement(n as Text, added.length ? added[added.length - 1] : r.previousSibling);
      });
    }
  }).observe(document.body, { childList: true, subtree: true });

  proto.removeChild = function <T extends Node>(this: Node, child: T): T {
    if (child.parentNode === this) return nativeRemoveChild.call(this, child) as T;
    wrappersOf(child).forEach((f) => { if (f.parentNode === this) nativeRemoveChild.call(this, f); });
    return child;
  };
  proto.insertBefore = function <T extends Node>(this: Node, node: T, ref: Node | null): T {
    if (ref && ref.parentNode !== this) {
      const fonts = wrappersOf(ref);
      ref = fonts[0]?.parentNode === this ? fonts[0] : null;
    }
    return nativeInsertBefore.call(this, node, ref) as T;
  };

  // React writes text updates through nodeValue (and occasionally data) on the node it rendered.
  for (const [owner, key] of [[Node.prototype, 'nodeValue'], [CharacterData.prototype, 'data']] as const) {
    const desc = Object.getOwnPropertyDescriptor(owner, key);
    if (!desc?.set || !desc.get) continue;
    Object.defineProperty(owner, key, {
      ...desc,
      set(this: Node, v: string) {
        desc.set!.call(this, v);
        if (this.nodeType === Node.TEXT_NODE && !this.parentNode) restore(this as Text);
      },
    });
  }
}

let loading: Promise<void> | null = null;

function loadScript(): Promise<void> {
  if (loading) return loading;
  installBridge();
  loading = new Promise<void>((resolve, reject) => {
    let host = document.getElementById('google_translate_element');
    if (!host) {
      host = document.createElement('div');
      host.id = 'google_translate_element';
      host.setAttribute('aria-hidden', 'true');
      document.body.appendChild(host);
    }
    window.__gtInit = () => {
      new window.google!.translate!.TranslateElement(
        { pageLanguage: 'en', includedLanguages: LANGUAGES.map((l) => l.code).join(','), autoDisplay: false },
        'google_translate_element',
      );
      resolve();
    };
    const s = document.createElement('script');
    s.src = SCRIPT_SRC;
    s.async = true;
    s.onerror = () => { loading = null; reject(new Error('Translator failed to load')); };
    document.head.appendChild(s);
  });
  return loading;
}

/** Drive the widget's hidden <select>; it appears a moment after init. */
function selectInWidget(code: string, tries = 40) {
  const combo = document.querySelector<HTMLSelectElement>('select.goog-te-combo');
  if (combo && combo.options.length > 1) {
    combo.value = code;
    combo.dispatchEvent(new Event('change'));
    return;
  }
  if (tries > 0) window.setTimeout(() => selectInWidget(code, tries - 1), 150);
}

/** Switch the whole site to `code`. English restores the original text. */
export async function setLanguage(code: string) {
  if (code === getLanguage()) return;
  if (code === 'en') {
    writeCookie(null);
    // Restoring every translated node in place is unreliable, so reload the original page.
    location.reload();
    return;
  }
  writeCookie(`/en/${code}`);
  document.documentElement.lang = code;
  window.dispatchEvent(new CustomEvent(EVENT, { detail: code }));
  const alreadyLoaded = Boolean(loading);
  await loadScript();
  // On first load the script reads the cookie by itself; afterwards it needs the select nudged.
  if (alreadyLoaded) selectInWidget(code);
}

/** Called once the first page has hydrated: resume a language chosen on an earlier visit. */
let resumed = false;
export function resumeTranslation() {
  if (resumed) return;
  resumed = true;
  if (getLanguage() === 'en') return;
  const start = () => { void loadScript().catch(() => {}); };
  if ('requestIdleCallback' in window) window.requestIdleCallback(start, { timeout: 1500 });
  else setTimeout(start, 300);
}

export function onLanguageChange(fn: (code: string) => void) {
  const h = (e: Event) => fn((e as CustomEvent<string>).detail);
  window.addEventListener(EVENT, h);
  return () => window.removeEventListener(EVENT, h);
}
