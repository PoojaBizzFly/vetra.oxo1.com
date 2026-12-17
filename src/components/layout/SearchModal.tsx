import { Fragment, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, m as motion } from 'framer-motion';
import { ArrowRight, LayoutGrid, Search, SearchX } from 'lucide-react';
import { useModals } from '../../hooks/useModals';
import { searchPages, PAGE_COUNTS } from '../../data/pagesRegistry';
import type { SearchEntry, SearchType } from '../../data/types';
import { cn } from '../../lib/utils';

/** Shown before the visitor types: the most useful first stops on the site. */
const START_HERE: { title: string; path: string }[] = [
  { title: 'Session Replay', path: '/features/session-replay' },
  { title: 'Auto-Event Tracking', path: '/features/auto-event-tracking' },
  { title: 'Quickstart In 5 Minutes', path: '/docs/quickstart-in-5-minutes' },
  { title: 'Pricing', path: '/pricing' },
  { title: 'React & Next.js SDK', path: '/sdks/react' },
  { title: 'Contact Sales', path: '/contact-us' },
];

const LABEL: Record<SearchType, string> = {
  Page: 'Pages', Feature: 'Features', Solution: 'Solutions', Integration: 'Integrations', Docs: 'Docs', API: 'API',
  'Case Study': 'Case Studies', Changelog: 'Changelog', Blog: 'Blog', Legal: 'Legal',
};

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Wraps every query term in <mark>. */
function highlight(text: string, terms: string[]): ReactNode {
  if (!terms.length) return text;
  const re = new RegExp(`(${terms.map(escapeRe).join('|')})`, 'gi');
  return text.split(re).map((part, i) =>
    i % 2 ? <mark key={i} className="rounded-sm bg-brand/15 px-0.5 text-fg underline decoration-brand/60 underline-offset-2 dark:bg-indigo-400/20">{part}</mark> : <Fragment key={i}>{part}</Fragment>);
}

/** The part of the description around the first match, so the match is visible in two lines. */
function snippet(text: string, terms: string[]): string {
  const lower = text.toLowerCase();
  const at = Math.min(...terms.map((t) => lower.indexOf(t)).filter((i) => i >= 0));
  if (!Number.isFinite(at) || at < 70) return text;
  const start = text.lastIndexOf(' ', at - 45);
  return `…${text.slice(start + 1)}`;
}

/**
 * Site search (opened from the header pill, "/" or Ctrl+K). Before typing it shows "Start here" suggestions;
 * while typing, category chips with counts, results with highlighted snippets and keyboard navigation.
 */
export function SearchModal() {
  const { searchOpen, closeSearch } = useModals();
  const [q, setQ] = useState('');
  const [type, setType] = useState<SearchType | 'All'>('All');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const uid = useId();

  const query = q.trim().toLowerCase();
  const terms = useMemo(() => query.split(/\s+/).filter(Boolean), [query]);
  const all: SearchEntry[] = useMemo(() => (query ? searchPages(query, 500) : []), [query]);
  const counts = useMemo(() => {
    const c = new Map<SearchType, number>();
    all.forEach((r) => c.set(r.type, (c.get(r.type) ?? 0) + 1));
    return [...c.entries()].sort((a, b) => b[1] - a[1]);
  }, [all]);
  const results = useMemo(() => (type === 'All' ? all : all.filter((r) => r.type === type)).slice(0, 50), [all, type]);
  const rows: { title: string; path: string }[] = query ? results : START_HERE;

  useEffect(() => {
    if (!searchOpen) return;
    setQ(''); setType('All'); setActive(0);
    const t = window.setTimeout(() => inputRef.current?.focus(), 30);
    return () => window.clearTimeout(t);
  }, [searchOpen]);
  useEffect(() => { setActive(0); }, [query, type]);
  useEffect(() => { if (type !== 'All' && !counts.some(([t]) => t === type)) setType('All'); }, [counts, type]);
  useEffect(() => { listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' }); }, [active]);

  const go = (path?: string) => { if (!path) return; closeSearch(); navigate(path); };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, rows.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === 'Enter') { e.preventDefault(); go(rows[active]?.path); }
    else if (e.key === 'Escape') { e.preventDefault(); closeSearch(); }
  };
  const optId = (i: number) => `${uid}-opt-${i}`;

  return (
    <AnimatePresence>
      {searchOpen && (
        <motion.div className="fixed inset-0 z-[90] flex items-start justify-center px-3 pt-3 sm:px-4 sm:pt-14" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
          <div className="absolute inset-0 bg-slate-900/45 backdrop-blur-[3px] dark:bg-black/60" onClick={closeSearch} aria-hidden="true" />
          <motion.div
            role="dialog" aria-modal="true" aria-label="Search the website"
            initial={{ opacity: 0, y: -12, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex max-h-[calc(100svh-24px)] w-full max-w-[704px] flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-[0_30px_80px_-20px_rgba(0,0,0,0.45)] sm:max-h-[calc(100svh-112px)]"
            onKeyDown={onKey}
          >
            <form role="search" onSubmit={(e) => { e.preventDefault(); go(rows[active]?.path); }}
              className="flex h-14 shrink-0 items-center gap-3 rounded-t-2xl px-4 shadow-[inset_0_0_0_2px_var(--color-brand)] dark:shadow-[inset_0_0_0_2px_rgb(129_140_248)]">
              <Search className="h-[18px] w-[18px] shrink-0 text-subtle" aria-hidden="true" />
              <label htmlFor={`${uid}-in`} className="sr-only">Search {PAGE_COUNTS.total} pages</label>
              <input
                id={`${uid}-in`} ref={inputRef} type="search" value={q} onChange={(e) => setQ(e.target.value)}
                autoComplete="off" spellCheck={false} enterKeyHint="search" placeholder="Search features, solutions, guides…"
                role="combobox" aria-expanded={rows.length > 0} aria-controls={`${uid}-list`} aria-activedescendant={rows[active] ? optId(active) : undefined}
                className="h-full min-w-0 flex-1 bg-transparent text-[17px] text-fg placeholder:text-subtle focus:outline-none [&::-webkit-search-cancel-button]:hidden"
              />
              {q && <button type="button" onClick={() => { setQ(''); inputRef.current?.focus(); }} className="focus-ring rounded-md px-2 py-1 text-sm text-muted transition hover:text-fg">Clear</button>}
              <button type="button" onClick={closeSearch} aria-label="Close search"
                className="focus-ring rounded-lg border border-line bg-fg/[.04] px-2 py-1 font-mono text-xs font-semibold text-muted transition hover:text-fg">Esc</button>
            </form>

            {query && all.length > 0 && (
              <div role="group" aria-label="Filter results by category" className="scrollbar-thin flex shrink-0 gap-2 overflow-x-auto border-b border-line px-4 py-3">
                {([['All', all.length], ...counts] as [SearchType | 'All', number][]).map(([t, n]) => (
                  <button key={t} type="button" aria-pressed={type === t} onClick={() => setType(t)}
                    className={cn('focus-ring inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[13px] font-semibold transition',
                      type === t ? 'border-brand bg-brand text-white' : 'border-line text-fg hover:border-brand/50')}>
                    {t === 'All' ? 'All' : LABEL[t]}<span className={type === t ? 'text-white/80' : 'font-medium text-subtle'}>{n}</span>
                  </button>
                ))}
              </div>
            )}

            <div ref={listRef} className="scrollbar-thin min-h-0 flex-1 overflow-y-auto overscroll-contain">
              {!query && <p className="px-6 pb-1 pt-5 text-[11px] font-bold uppercase tracking-[0.14em] text-brand dark:text-indigo-300">Start Here</p>}
              {query && (
                <p role="status" aria-live="polite" className="px-4 pt-3 text-xs text-subtle">
                  {all.length ? `${all.length} result${all.length === 1 ? '' : 's'} for “${q.trim()}”${results.length < (type === 'All' ? all.length : counts.find(([t]) => t === type)?.[1] ?? 0) ? `, showing the first ${results.length}` : ''}` : ''}
                </p>
              )}
              <ul id={`${uid}-list`} role="listbox" aria-label="Search results" className="p-2">
                {rows.map((r, i) => {
                  const entry = query ? (r as SearchEntry) : null;
                  return (
                    <li key={r.path}>
                      <Link id={optId(i)} data-index={i} role="option" aria-selected={i === active} to={r.path}
                        onClick={(e) => { e.preventDefault(); go(r.path); }} onMouseMove={() => setActive(i)}
                        className={cn('block rounded-xl px-3.5 transition-colors', entry ? 'py-3' : 'py-3', i === active ? 'bg-brand/10 dark:bg-indigo-500/15' : 'hover:bg-fg/[.04]')}>
                        {entry ? (
                          <>
                            <span className="flex items-baseline justify-between gap-3">
                              <span className="min-w-0 truncate text-[15px] font-semibold leading-snug text-fg">{highlight(entry.title, terms)}</span>
                              <span className="shrink-0 text-[11px] text-subtle">{LABEL[entry.type]}</span>
                            </span>
                            <span className="mt-0.5 line-clamp-2 text-sm leading-6 text-muted">{highlight(snippet(entry.description, terms), terms)}</span>
                          </>
                        ) : (
                          <span className={cn('flex items-center justify-between gap-3 text-[15px] font-semibold', i === active ? 'text-brand dark:text-indigo-200' : 'text-fg')}>
                            {r.title}<ArrowRight className={cn('h-4 w-4 shrink-0', i === active ? 'text-brand dark:text-indigo-300' : 'text-subtle')} aria-hidden="true" />
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
              {!query && <p className="px-6 pb-5 text-sm text-subtle">Type to search every page on the site. Use ↑ ↓ to move, Enter to open.</p>}
              {query && all.length === 0 && (
                <div className="flex flex-col items-center gap-2 px-6 pb-10 pt-6 text-center">
                  <SearchX className="h-7 w-7 text-subtle" aria-hidden="true" />
                  <p className="text-sm font-semibold text-fg">No pages match “{q.trim()}”</p>
                  <p className="text-sm text-muted">Try a feature, SDK, industry or API endpoint name.</p>
                </div>
              )}
            </div>

            <Link to="/resources/sitemap" onClick={(e) => { e.preventDefault(); go('/resources/sitemap'); }}
              className="focus-ring group flex shrink-0 items-center gap-2.5 border-t border-line px-5 py-3.5 text-sm transition hover:bg-fg/[.03]">
              <LayoutGrid className="h-4 w-4 text-brand dark:text-indigo-300" aria-hidden="true" />
              <b className="font-semibold text-fg">Explore All Pages</b>
              <span className="ml-auto inline-flex items-center gap-1 text-muted">{PAGE_COUNTS.total} Pages <ArrowRight className="h-3.5 w-3.5 text-brand transition-transform group-hover:translate-x-0.5 dark:text-indigo-300" aria-hidden="true" /></span>
            </Link>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
