import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Languages } from 'lucide-react';
import { cn } from '../../lib/utils';
import { LANGUAGES, getLanguage, onLanguageChange, setLanguage } from '../../lib/translate';

/** Reads the saved language after mount, so prerendered markup (always English) still hydrates cleanly. */
function useLanguage() {
  const [lang, setLang] = useState('en');
  useEffect(() => { setLang(getLanguage()); return onLanguageChange(setLang); }, []);
  return lang;
}

function choose(code: string, done?: () => void) {
  done?.();
  void setLanguage(code).catch(() => {});
}

/** Header globe button with a dropdown of languages. */
export function LanguageSwitcher() {
  const lang = useLanguage();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);

  const current = LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0];

  return (
    <div ref={ref} className="notranslate relative" translate="no">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Language: ${current.label}. Change language`}
        title="Change language"
        className="focus-ring flex h-10 items-center gap-1 rounded-full border border-line bg-card/60 px-2.5 text-fg/80 transition hover:border-blue-500/50 hover:text-fg"
      >
        <Languages className="h-4 w-4" />
        <span className="hidden text-xs font-semibold uppercase sm:inline">{current.code.slice(0, 2)}</span>
        <ChevronDown className={cn('hidden h-3.5 w-3.5 transition-transform sm:block', open && 'rotate-180')} />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-[80] mt-2 w-60 overflow-hidden rounded-2xl border border-line bg-bg shadow-2xl shadow-black/30">
          <p className="border-b border-line px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-subtle">Choose language</p>
          <ul role="listbox" aria-label="Languages" className="scrollbar-thin max-h-[min(60vh,420px)] overflow-y-auto p-1.5" data-lenis-prevent>
            {LANGUAGES.map((l) => (
              <li key={l.code}>
                <button
                  role="option"
                  aria-selected={l.code === lang}
                  onClick={() => choose(l.code, () => setOpen(false))}
                  className={cn('flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition hover:bg-fg/5', l.code === lang ? 'text-blue-600 dark:text-blue-400' : 'text-fg')}
                >
                  <span className="flex-1 font-medium" lang={l.code}>{l.native}</span>
                  <span className="text-xs text-subtle">{l.label}</span>
                  {l.code === lang && <Check className="h-4 w-4" />}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/** Compact grid for the mobile menu panel. */
export function LanguageGrid({ onPick }: { onPick?: () => void }) {
  const lang = useLanguage();
  return (
    <div className="notranslate border-t border-line p-4" translate="no">
      <p className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-subtle"><Languages className="h-3.5 w-3.5" /> Language</p>
      <div className="grid grid-cols-3 gap-1.5">
        {LANGUAGES.map((l) => (
          <button
            key={l.code}
            onClick={() => choose(l.code, onPick)}
            aria-pressed={l.code === lang}
            title={l.label}
            lang={l.code}
            className={cn('h-9 truncate rounded-lg border px-2 text-sm transition', l.code === lang ? 'border-blue-500 bg-blue-500/10 font-semibold text-blue-600 dark:text-blue-400' : 'border-line text-fg hover:border-fg/30')}
          >
            {l.native}
          </button>
        ))}
      </div>
    </div>
  );
}
