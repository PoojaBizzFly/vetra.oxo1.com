import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, m as motion } from 'framer-motion';
import { ArrowRight, CornerDownLeft, FileText, Search, X } from 'lucide-react';
import { useModals } from '../../hooks/useModals';
import { searchPages, PAGE_COUNTS, CORE_PAGES } from '../../data/pagesRegistry';
import type { SearchEntry, SearchType } from '../../data/types';
import { cn } from '../../lib/utils';

const TYPE_STYLE: Record<SearchType, string> = {
  Page: 'bg-brand/15 text-brand dark:text-blue-300',
  Feature: 'bg-pulse/15 text-sky-700 dark:text-sky-300',
  Solution: 'bg-growth/15 text-blue-700 dark:text-blue-300',
  Integration: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
  Docs: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
  API: 'bg-blue-500/15 text-blue-700 dark:text-blue-300',
  'Case Study': 'bg-pink-500/15 text-pink-700 dark:text-pink-300',
  Changelog: 'bg-slate-500/15 text-slate-700 dark:text-slate-300',
  Blog: 'bg-orange-500/15 text-orange-700 dark:text-orange-300',
  Legal: 'bg-slate-500/15 text-slate-700 dark:text-slate-300',
};

const SUGGESTED = ['Session Replay', 'React', 'events/batch', 'Pricing', 'Healthcare', 'Slack', 'Active vs. Idle', '429'];

export function SearchModal() {
  const { searchOpen, closeSearch } = useModals();
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const navigate = useNavigate();

  const results: SearchEntry[] = useMemo(() => {
    if (q.trim()) return searchPages(q);
    return CORE_PAGES.slice(0, 8).map((p) => ({ title: p.title, path: p.path, type: 'Page' as const, description: p.description }));
  }, [q]);

  useEffect(() => {
    if (searchOpen) {
      setQ('');
      setActive(0);
      window.setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [searchOpen]);
  useEffect(() => setActive(0), [q]);

  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const go = (entry?: SearchEntry) => {
    if (!entry) return;
    closeSearch();
    navigate(entry.path);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === 'Enter') { e.preventDefault(); go(results[active]); }
    else if (e.key === 'Escape') closeSearch();
  };

  return (
    <AnimatePresence>
      {searchOpen && (
        <motion.div className="fixed inset-0 z-[90] flex items-start justify-center px-4 pt-[10vh]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={closeSearch} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Search vetra.oxo1.com"
            initial={{ opacity: 0, y: -16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-line bg-card shadow-2xl"
            onKeyDown={onKey}
          >
            <div className="flex items-center gap-3 border-b border-line px-4">
              <Search className="h-5 w-5 text-subtle" />
              <input
                ref={inputRef}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={`Search ${PAGE_COUNTS.total} pages — features, SDKs, API endpoints…`}
                className="h-14 flex-1 bg-transparent text-base text-fg placeholder:text-subtle focus:outline-none"
                aria-label="Search query"
                aria-controls="search-results"
                aria-activedescendant={results[active] ? `search-item-${active}` : undefined}
              />
              <button onClick={closeSearch} className="rounded-md border border-line px-1.5 py-0.5 font-mono text-[10px] text-subtle hover:text-fg" aria-label="Close search">ESC</button>
            </div>

            {!q && (
              <div className="flex flex-wrap gap-2 border-b border-line px-4 py-3">
                <span className="text-xs text-subtle">Try:</span>
                {SUGGESTED.map((s) => (
                  <button key={s} onClick={() => setQ(s)} className="rounded-full border border-line px-2.5 py-0.5 text-xs text-muted transition hover:border-brand/50 hover:text-fg">{s}</button>
                ))}
              </div>
            )}

            <ul ref={listRef} id="search-results" role="listbox" className="scrollbar-thin max-h-[55vh] overflow-y-auto p-2">
              {results.length === 0 && (
                <li className="flex flex-col items-center gap-2 px-4 py-12 text-center text-sm text-muted">
                  <X className="h-6 w-6 text-subtle" />
                  No pages match “{q}”. Try a feature, SDK or endpoint name.
                </li>
              )}
              {results.map((r, i) => (
                <li key={r.path} id={`search-item-${i}`} data-index={i} role="option" aria-selected={i === active}>
                  <button
                    onMouseMove={() => setActive(i)}
                    onClick={() => go(r)}
                    className={cn('flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition', i === active ? 'bg-brand/10' : 'hover:bg-fg/5')}
                  >
                    <FileText className="h-4 w-4 shrink-0 text-subtle" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-fg">{r.title}</span>
                      <span className="block truncate text-xs text-subtle">{r.description}</span>
                    </span>
                    <span className={cn('shrink-0 rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide', TYPE_STYLE[r.type])}>{r.type}</span>
                    {i === active ? <CornerDownLeft className="h-4 w-4 shrink-0 text-brand" /> : <ArrowRight className="h-4 w-4 shrink-0 text-transparent" />}
                  </button>
                </li>
              ))}
            </ul>
            <div className="flex items-center justify-between border-t border-line px-4 py-2 text-[11px] text-subtle">
              <span>↑↓ navigate · ↵ open · esc close</span>
              <span>{PAGE_COUNTS.total} pages indexed</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
