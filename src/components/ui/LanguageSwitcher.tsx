import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { Check, ChevronDown, Languages } from 'lucide-react';
import { LANGUAGES, setLang, useLang, useT, type LangCode } from '../../i18n';
import { cn } from '../../lib/utils';

/**
 * Language dropdown. `compact` is the header version (icon + code); the default shows the language name
 * (footer). The list opens downwards, or upwards with `up`. The choice is saved in localStorage and
 * applied site-wide at once (Arabic switches the page to right-to-left).
 */
export function LanguageSwitcher({ compact = false, up = false, className }: { compact?: boolean; up?: boolean; className?: string }) {
  const lang = useLang();
  const t = useT();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const uid = useId();
  const current = LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0];

  useEffect(() => {
    if (!open) return;
    setActive(Math.max(0, LANGUAGES.findIndex((l) => l.code === lang)));
    const onDown = (e: PointerEvent) => { if (!rootRef.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', onDown);
    requestAnimationFrame(() => listRef.current?.focus());
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open, lang]);

  const choose = (code: LangCode) => {
    setLang(code);
    setOpen(false);
    btnRef.current?.focus();
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((i) => (i + 1) % LANGUAGES.length); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((i) => (i - 1 + LANGUAGES.length) % LANGUAGES.length); }
    else if (e.key === 'Home') { e.preventDefault(); setActive(0); }
    else if (e.key === 'End') { e.preventDefault(); setActive(LANGUAGES.length - 1); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(LANGUAGES[active].code); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setOpen(false); btnRef.current?.focus(); }
    else if (e.key === 'Tab') setOpen(false);
  };

  return (
    <div ref={rootRef} className={cn('relative', className)}>
      <button
        ref={btnRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${uid}-list` : undefined}
        aria-label={`${t('Language')}: ${current.native}. ${t('Choose language')}`}
        title={t('Choose language')}
        className={cn(
          'focus-ring flex items-center gap-1.5 rounded-full border border-line bg-card/60 text-fg/80 transition hover:border-brand/50 hover:text-fg',
          compact ? 'h-10 min-w-10 justify-center px-2.5 text-xs font-bold uppercase' : 'h-9 px-3 text-sm font-medium',
        )}
      >
        <Languages className="h-4 w-4 shrink-0" aria-hidden="true" />
        {compact ? <span translate="no" className="hidden min-[1600px]:inline">{current.code}</span> : <span translate="no">{current.native}</span>}
        <ChevronDown className={cn('h-3.5 w-3.5 shrink-0 opacity-70 transition-transform', compact && 'hidden min-[1600px]:block', open && 'rotate-180')} aria-hidden="true" />
      </button>
      {open && (
        <ul
          ref={listRef}
          id={`${uid}-list`}
          role="listbox"
          tabIndex={-1}
          aria-label={t('Choose language')}
          aria-activedescendant={`${uid}-${LANGUAGES[active].code}`}
          onKeyDown={onKey}
          className={cn(
            'absolute z-[80] w-52 overflow-hidden rounded-2xl border border-line bg-bg p-1.5 shadow-2xl shadow-black/20 focus:outline-none',
            compact ? 'end-0' : 'start-0',
            up ? 'bottom-full mb-2' : 'top-full mt-2',
          )}
        >
          {LANGUAGES.map((l, i) => {
            const selected = l.code === lang;
            return (
              <li
                key={l.code}
                id={`${uid}-${l.code}`}
                role="option"
                aria-selected={selected}
                lang={l.code}
                dir={l.dir}
                onClick={() => choose(l.code)}
                onMouseEnter={() => setActive(i)}
                className={cn(
                  'flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-sm transition',
                  i === active ? 'bg-brand/10 text-fg' : 'text-muted',
                  selected && 'font-semibold text-fg',
                )}
              >
                <span className="flex-1" translate="no">{l.native}</span>
                <span className="text-[11px] uppercase text-subtle" translate="no">{l.code}</span>
                <Check className={cn('h-4 w-4 text-brand', selected ? 'opacity-100' : 'opacity-0')} aria-hidden="true" />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
