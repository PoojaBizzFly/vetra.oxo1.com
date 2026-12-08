import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Menu, X } from 'lucide-react';
import { DOC_SECTIONS, docsBySection } from '../../data/docsData';
import type { DocSection, HttpMethod } from '../../data/types';
import { cn } from '../../lib/utils';

export const METHOD_STYLE: Record<HttpMethod, string> = {
  GET: 'bg-blue-500/15 text-blue-700 dark:text-blue-300',
  POST: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
  PUT: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
  PATCH: 'bg-blue-500/15 text-blue-700 dark:text-blue-300',
  DELETE: 'bg-rose-500/15 text-rose-700 dark:text-rose-300',
};

export function DocsSidebar({ current, section }: { current?: string; section?: DocSection }) {
  const [open, setOpen] = useState<DocSection | null>(section ?? 'Getting Started');
  const [mobile, setMobile] = useState(false);
  useEffect(() => { if (section) setOpen(section); setMobile(false); }, [section, current]);

  const nav = (
    <nav aria-label="Documentation" className="space-y-1">
      {DOC_SECTIONS.map((s) => {
        const docs = docsBySection(s);
        const expanded = open === s;
        return (
          <div key={s}>
            <button onClick={() => setOpen(expanded ? null : s)} aria-expanded={expanded}
              className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-sm font-semibold text-fg hover:bg-fg/5">
              {s}<span className="flex items-center gap-1 text-xs font-normal text-subtle">{docs.length}<ChevronRight className={cn('h-3.5 w-3.5 transition-transform', expanded && 'rotate-90')} /></span>
            </button>
            {expanded && (
              <ul className="mb-2 ml-2 space-y-0.5 border-l border-line pl-2">
                {docs.map((d) => (
                  <li key={d.slug}>
                    <Link to={`/docs/${d.slug}`} className={cn('flex items-center gap-2 rounded-md px-2 py-1 text-[13px] transition',
                      d.slug === current ? 'bg-brand/10 font-medium text-fg' : 'text-muted hover:text-fg')}>
                      {d.method && <span className={cn('w-11 shrink-0 rounded px-1 py-px text-center font-mono text-[9px] font-bold', METHOD_STYLE[d.method])}>{d.method}</span>}
                      <span className="truncate">{d.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </nav>
  );

  return (
    <>
      <button onClick={() => setMobile(true)} className="mb-4 flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm text-fg lg:hidden"><Menu className="h-4 w-4" /> Docs menu</button>
      {mobile && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setMobile(false)} />
          <div className="absolute inset-y-0 left-0 w-[85vw] max-w-xs overflow-y-auto border-r border-line bg-bg p-4">
            <button onClick={() => setMobile(false)} className="mb-4 ml-auto flex h-8 w-8 items-center justify-center rounded-lg hover:bg-fg/5" aria-label="Close docs menu"><X className="h-4 w-4" /></button>
            {nav}
          </div>
        </div>
      )}
      <div className="scrollbar-thin hidden max-h-[calc(100vh-7rem)] overflow-y-auto pr-2 lg:sticky lg:top-24 lg:block">{nav}</div>
    </>
  );
}
