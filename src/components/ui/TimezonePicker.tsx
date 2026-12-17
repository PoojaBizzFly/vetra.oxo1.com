import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { ChevronDown, Globe2, Search } from 'lucide-react';
import { TIMEZONES, tzAbbr, tzLabel, utcOffsetLabel, type TzOption } from '../../lib/timezones';
import { cn } from '../../lib/utils';

/**
 * Searchable country / time-zone picker: flag, country (and city for multi-zone countries), IANA zone and the
 * zone's current abbreviation and UTC offset (for the chosen date, so DST is shown correctly).
 * Search matches country, city, IANA name, abbreviation (EST, BST…) or offset ("+5:30").
 */
export function TimezonePicker({ id, value, onChange, at, className, extra }: {
  id: string; value: TzOption; onChange: (o: TzOption) => void;
  /** Instant used for abbreviations and offsets (the selected slot, or now). */
  at: number; className?: string;
  /** A detected zone that is not in the list. */
  extra?: TzOption;
}) {
  const uid = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const all = useMemo(() => (extra && !TIMEZONES.some((o) => o.id === extra.id) ? [extra, ...TIMEZONES] : TIMEZONES), [extra]);
  const meta = (o: TzOption) => `${tzAbbr(at, o.tz)}, ${utcOffsetLabel(at, o.tz)}`;
  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return all;
    return all.filter((o) => `${tzLabel(o)} ${o.tz} ${o.code} ${tzAbbr(at, o.tz)} ${utcOffsetLabel(at, o.tz)}`.toLowerCase().includes(q));
  }, [query, all, at]);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActive(Math.max(0, all.findIndex((o) => o.id === value.id)));
    const t = window.setTimeout(() => searchRef.current?.focus(), 10);
    const onDown = (e: MouseEvent) => { if (!rootRef.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', onDown);
    return () => { window.clearTimeout(t); document.removeEventListener('mousedown', onDown); };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (open && query) setActive(0); }, [query, open]);
  useEffect(() => { if (open) listRef.current?.querySelector<HTMLElement>(`[data-i="${active}"]`)?.scrollIntoView({ block: 'nearest' }); }, [active, open, list]);

  const choose = (o: TzOption) => { onChange(o); setOpen(false); triggerRef.current?.focus(); };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, list.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === 'Enter') { e.preventDefault(); if (list[active]) choose(list[active]); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setOpen(false); triggerRef.current?.focus(); }
    else if (e.key === 'Tab') setOpen(false);
  };
  const optId = (o: TzOption) => `${uid}-${o.id.replace(/[^\w-]/g, '_')}`;

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef} id={id} type="button" onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox" aria-expanded={open} aria-label={`Your country and time zone: ${tzLabel(value)}, ${value.tz}. Change`}
        className={cn(className, 'flex w-full cursor-pointer items-center gap-2.5 text-start', open && 'border-brand ring-2 ring-brand/30')}
      >
        <span aria-hidden="true" className="text-base leading-none">{value.flag}</span>
        <span className="min-w-0 flex-1 truncate">
          <span className="font-medium text-fg">{tzLabel(value)}</span>
          <span className="text-subtle"> · {meta(value)}</span>
        </span>
        <ChevronDown className={cn('h-4 w-4 shrink-0 text-subtle transition-transform', open && 'rotate-180')} aria-hidden="true" />
      </button>

      {open && (
        <div className="absolute start-0 top-full z-40 mt-2 w-[min(420px,calc(100vw-40px))] overflow-hidden rounded-xl border border-line bg-card shadow-xl shadow-black/15 dark:shadow-black/40" onKeyDown={onKey}>
          <div className="flex items-center gap-2 border-b border-line px-3">
            <Search className="h-4 w-4 shrink-0 text-subtle" aria-hidden="true" />
            <input
              ref={searchRef} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search country, city or zone (e.g. New York, BST)"
              role="combobox" aria-expanded="true" aria-controls={`${uid}-list`} aria-activedescendant={list[active] ? optId(list[active]) : undefined}
              aria-label="Search country or time zone" autoComplete="off" spellCheck={false}
              className="h-11 w-full bg-transparent text-sm text-fg placeholder:text-subtle focus:outline-none"
            />
          </div>
          <ul ref={listRef} id={`${uid}-list`} role="listbox" aria-label="Countries and time zones" className="scrollbar-thin max-h-72 overflow-y-auto overscroll-contain py-1" data-lenis-prevent>
            {list.length === 0 && <li className="px-4 py-6 text-center text-sm text-muted">No time zone matches “{query.trim()}”</li>}
            {list.map((o, i) => (
              <li key={o.id} id={optId(o)} data-i={i} role="option" aria-selected={o.id === value.id}
                onMouseDown={(e) => e.preventDefault()} onClick={() => choose(o)} onMouseMove={() => setActive(i)}
                className={cn('flex cursor-pointer items-center gap-2.5 px-3 py-2 text-sm', i === active ? 'bg-brand/10 dark:bg-indigo-500/15' : '')}>
                <span aria-hidden="true" className="w-6 text-base leading-none">{o.flag === '🌐' ? <Globe2 className="h-4 w-4 text-subtle" /> : o.flag}</span>
                <span className="min-w-0 flex-1">
                  <span className={cn('block truncate', o.id === value.id ? 'font-semibold text-brand dark:text-indigo-200' : 'text-fg')}>{tzLabel(o)}</span>
                  <span className="block truncate text-xs text-subtle">{o.tz}</span>
                </span>
                <span className="shrink-0 text-xs tabular-nums text-muted">{meta(o)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
