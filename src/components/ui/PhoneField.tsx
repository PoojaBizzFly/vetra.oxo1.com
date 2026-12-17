import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { ChevronDown, Phone, Search } from 'lucide-react';
import { COUNTRIES, countryByCode, countryForDial, detectDialCode, maxPhoneLength, type Country } from '../../lib/validation';
import { cn } from '../../lib/utils';

/**
 * Phone input with a searchable country-code picker.
 * - Closed, the picker is compact (flag + code); open, it lists every country by full name with a search box.
 * - Typing or pasting a calling code ("+91…", "0044…", or a full number such as "919876543210") selects the
 *   country and keeps only the national digits. Shared codes pick the primary country (+1 → United States),
 *   but a country the visitor picked by hand with the same code (Canada) is kept.
 * - Only digits are stored, never more than the selected country allows. Validation lives in lib/validation.
 * - Letters, symbols and whitespace-only input are rejected as they are typed or pasted: the field keeps its
 *   previous value and `onInputError` reports why, so the form can show it inline. Common separators in a
 *   pasted number (spaces, hyphens, dots, brackets) and a leading "+" are accepted and stripped.
 */
export const PHONE_CHAR_ERROR = 'Only numbers are allowed — letters or words cannot be entered';

/**
 * True when raw input is not a phone number in progress: letters or other symbols, a "+" anywhere but the
 * start, whitespace only, or separators with no digits at all (a lone "-" or "(").
 */
export const hasInvalidPhoneChars = (raw: string) => {
  const t = raw.trim();
  if (!raw) return false;
  if (!t) return true;
  if (/[^\d\s().+-]/.test(t) || t.slice(1).includes('+')) return true;
  return t !== '+' && !/\d/.test(t);
};

export function PhoneField({ id, country, value, onCountry, onChange, onInputError, onBlur, invalid, errorId, inputClassName }: {
  id: string; country: string; value: string; onCountry: (code: string) => void; onChange: (digits: string) => void;
  /** Called with a message when typed or pasted input is rejected, and with undefined once input is accepted. */
  onInputError?: (message: string | undefined) => void;
  onBlur?: () => void;
  invalid?: boolean; errorId?: string; inputClassName: string;
}) {
  const c = countryByCode(country);
  const uid = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  /** A calling code still being typed ("+1", "+44"), shown in the field until it is complete. */
  const [pending, setPending] = useState('');
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COUNTRIES;
    const digits = q.replace(/\D/g, '');
    const hits = COUNTRIES.filter((x) => x.name.toLowerCase().includes(q) || x.code.toLowerCase() === q || (digits && x.dial.slice(1).startsWith(digits)));
    // Names that start with the query, then exact codes, come first.
    const rank = (x: Country) => (x.name.toLowerCase().startsWith(q) ? 0 : digits && x.dial.slice(1) === digits ? 0 : 1);
    return hits.sort((a, b) => rank(a) - rank(b));
  }, [query]);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActive(Math.max(0, COUNTRIES.findIndex((x) => x.code === c.code)));
    const t = window.setTimeout(() => searchRef.current?.focus(), 10);
    const onDown = (e: MouseEvent) => { if (!rootRef.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', onDown);
    return () => { window.clearTimeout(t); document.removeEventListener('mousedown', onDown); };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (open && query) setActive(0); }, [query, open]);
  useEffect(() => { if (open) listRef.current?.querySelector<HTMLElement>(`[data-i="${active}"]`)?.scrollIntoView({ block: 'nearest' }); }, [active, open, list]);

  const choose = (next: Country) => {
    onCountry(next.code);
    onChange(value.slice(0, maxPhoneLength(next)));
    setPending('');
    setOpen(false);
    phoneRef.current?.focus();
  };

  /**
   * Search box: typing a complete calling code ("91", "+91", "0044") selects that country at once, so the
   * trigger and the number's length rule update while the list stays open to confirm or change it.
   */
  const onSearch = (raw: string) => {
    setQuery(raw);
    const t = raw.trim();
    if (!/^(\+|00)?\d{1,6}$/.test(t)) return;
    const exact = countryForDial(t.startsWith('00') ? t.slice(2) : t.replace(/\D/g, ''));
    if (!exact) return;
    const next = select(exact);
    if (next.code !== c.code) { onCountry(next.code); onChange(value.slice(0, maxPhoneLength(next))); }
  };

  /** Keeps a hand-picked country when it shares the detected code (Canada for +1), otherwise switches. */
  const select = (detected: Country) => (detected.dial === c.dial ? c : detected);

  const onPhone = (raw: string) => {
    if (hasInvalidPhoneChars(raw)) { onInputError?.(PHONE_CHAR_ERROR); return; }
    onInputError?.(undefined);
    const t = raw.trim();
    if (t.startsWith('+') || t.startsWith('00')) {
      // "+44…" and the international prefix "0044…" mean the same thing.
      const digits = t.startsWith('00') ? t.replace(/\D/g, '').slice(2) : t.replace(/\D/g, '');
      const r = detectDialCode(digits);
      if (r === 'pending' || r === null) {
        // Still typing the code: show it, and preview the country if the digits already form a code (+1 → US).
        setPending(`+${digits}`);
        const exact = countryForDial(digits);
        if (exact && exact.dial !== c.dial) onCountry(exact.code);
        onChange('');
        return;
      }
      const next = select(r.country);
      if (next.code !== c.code) onCountry(next.code);
      setPending('');
      onChange(r.rest.slice(0, maxPhoneLength(next)));
      return;
    }
    setPending('');
    const digits = t.replace(/\D/g, '');
    // A full international number pasted without "+" (e.g. 919876543210): read the code when it is too long for the country.
    if (digits.length > maxPhoneLength(c)) {
      const r = detectDialCode(digits);
      if (r && r !== 'pending' && r.country.lengths.includes(r.rest.length)) {
        const next = select(r.country);
        if (next.code !== c.code) onCountry(next.code);
        onChange(r.rest);
        return;
      }
    }
    onChange(digits.slice(0, maxPhoneLength(c)));
  };

  const onListKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, list.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === 'Enter') { e.preventDefault(); if (list[active]) choose(list[active]); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setOpen(false); triggerRef.current?.focus(); }
    else if (e.key === 'Tab') setOpen(false);
  };

  const base = inputClassName.replace(/\bw-full\b/g, '');
  const optId = (code: string) => `${uid}-${code}`;

  return (
    <div ref={rootRef} className="relative flex gap-2">
      <button
        ref={triggerRef} type="button" onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox" aria-expanded={open} aria-label={`Country code: ${c.name} ${c.dial}. Change`}
        className={cn(base, 'flex shrink-0 cursor-pointer items-center gap-1.5 !px-3', open && 'border-brand ring-2 ring-brand/30')}
      >
        <span aria-hidden="true" className="text-base leading-none">{c.flag}</span>
        <span className="tabular-nums">{c.dial}</span>
        <ChevronDown className={cn('h-4 w-4 text-subtle transition-transform', open && 'rotate-180')} aria-hidden="true" />
      </button>

      {open && (
        <div className="absolute left-0 top-full z-40 mt-2 w-[min(340px,calc(100vw-40px))] overflow-hidden rounded-xl border border-line bg-card shadow-xl shadow-black/15 dark:shadow-black/40" onKeyDown={onListKey}>
          <div className="flex items-center gap-2 border-b border-line px-3">
            <Search className="h-4 w-4 shrink-0 text-subtle" aria-hidden="true" />
            <input
              ref={searchRef} value={query} onChange={(e) => onSearch(e.target.value)} placeholder="Search country or code (e.g. India, 91)"
              role="combobox" aria-expanded="true" aria-controls={`${uid}-list`} aria-activedescendant={list[active] ? optId(list[active].code) : undefined}
              aria-label="Search country or code" autoComplete="off" spellCheck={false}
              className="h-11 w-full bg-transparent text-sm text-fg placeholder:text-subtle focus:outline-none"
            />
          </div>
          <ul ref={listRef} id={`${uid}-list`} role="listbox" aria-label="Country calling codes" className="scrollbar-thin max-h-64 overflow-y-auto overscroll-contain py-1">
            {list.length === 0 && <li className="px-4 py-6 text-center text-sm text-muted">No country matches “{query.trim()}”</li>}
            {list.map((x, i) => (
              <li key={x.code} id={optId(x.code)} data-i={i} role="option" aria-selected={x.code === c.code}
                onMouseDown={(e) => e.preventDefault()} onClick={() => choose(x)} onMouseMove={() => setActive(i)}
                className={cn('flex cursor-pointer items-center gap-2.5 px-3 py-2.5 text-sm', i === active ? 'bg-brand/10 dark:bg-indigo-500/15' : '', x.code === c.code ? 'font-semibold text-brand dark:text-indigo-200' : 'text-fg')}>
                <span aria-hidden="true" className="w-6 text-base leading-none">{x.flag}</span>
                <span className="min-w-0 flex-1 truncate">{x.name}</span>
                <span className="shrink-0 tabular-nums text-muted">{x.dial}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="relative min-w-0 flex-1">
        <Phone className={cn('pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2', invalid ? 'text-rose-500 dark:text-rose-400' : 'text-subtle')} aria-hidden="true" />
        <input
          ref={phoneRef} id={id} type="tel" inputMode="tel" autoComplete="tel" maxLength={18}
          value={pending || value} onChange={(e) => onPhone(e.target.value)} onBlur={onBlur} placeholder="Phone number"
          aria-invalid={invalid || undefined} aria-describedby={cn(`${id}-hint`, invalid && errorId)}
          className={cn(inputClassName, 'pl-9 tabular-nums', invalid && 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/25 dark:border-rose-400 dark:focus:border-rose-400 dark:focus:ring-rose-400/25')}
        />
      </div>
      <span id={`${id}-hint`} className="sr-only">{c.name} {c.dial}: {c.hint}. You can also type the country code, starting with +.</span>
    </div>
  );
}
