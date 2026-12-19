import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { awardAnchor, awardIssuer, type Award } from '../../data/awards';
import { AwardEmblem } from './AwardEmblem';
import { cn } from '../../lib/utils';

/** The award a link asked for: #award-<slug> first, then ?award=<slug>. */
function useSelectedAward(awards: Award[]): string | null {
  const { hash, search } = useLocation();
  const fromHash = decodeURIComponent(hash.slice(1)).replace(/^award-/, '');
  const fromQuery = new URLSearchParams(search).get('award') ?? '';
  const slug = [fromHash, fromQuery].find((s) => s && awards.some((a) => a.slug === s));
  return slug ?? null;
}

/**
 * /recognition: one detailed card per award (issuer, honour, year, verification ID, proof link), each with the
 * id #award-<slug>. The award opened from the home page is highlighted. A #hash is scrolled to by the layout
 * (smooth, header-aware); ?award=<slug> without a hash is scrolled to here.
 */
export function AwardShowcase({ awards }: { awards: Award[] }) {
  const selected = useSelectedAward(awards);
  const { hash } = useLocation();
  // Highlight is applied after hydration so the prerendered HTML (no URL hash on the server) matches.
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => setActive(selected), [selected]);

  useEffect(() => {
    if (!selected || hash) return;
    const el = document.getElementById(awardAnchor(selected));
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t = window.setTimeout(() => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 96, behavior: reduced ? 'auto' : 'smooth' }), 120);
    return () => clearTimeout(t);
  }, [selected, hash]);

  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {awards.map((a) => {
        const on = active === a.slug;
        const issuer = awardIssuer(a);
        return (
          <li key={a.slug} id={awardAnchor(a.slug)} className="scroll-mt-24">
            <article
              aria-current={on ? 'true' : undefined}
              className={cn(
                'aw-card relative flex h-full flex-col overflow-hidden rounded-2xl border border-amber-200/80 bg-white p-6 text-left dark:border-amber-500/25 dark:bg-slate-950/60',
                on && 'is-active',
              )}
            >
              <span className="aw-sheen" aria-hidden="true" />
              {/* The opened award: a tab on the top edge, so every card keeps the same inner layout. */}
              {on && (
                <span className="absolute left-1/2 top-0 z-[2] -translate-x-1/2 rounded-b-lg bg-amber-500 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-white dark:bg-amber-400 dark:text-slate-950">
                  Selected
                </span>
              )}
              <div className="relative flex items-start justify-between gap-3">
                <AwardEmblem award={a} size={60} />
                <div className="flex flex-wrap items-center justify-end gap-1.5">
                  {a.placeholder && <span className="rounded-full border border-dashed border-slate-300 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:border-slate-600 dark:text-slate-400">Sample</span>}
                  <span className="rounded-full border border-amber-300/80 bg-amber-50 px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.1em] text-amber-700 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-300">
                    {a.badge} · {a.year}
                  </span>
                </div>
              </div>
              <p className="relative mt-5 font-mono text-3xl font-bold leading-none tracking-tight text-slate-900 dark:text-white">{a.shortMetric}</p>
              <h3 className="relative mt-3 text-base font-semibold leading-snug text-slate-900 dark:text-white">{a.title}</h3>
              {a.summary && <p className="relative mt-2 flex-1 text-sm leading-6 text-slate-600 dark:text-slate-300">{a.summary}</p>}
              {(issuer || a.verificationId) && (
                <dl className="relative mt-5 grid grid-cols-2 gap-3 border-t border-amber-200/70 pt-4 text-[13px] dark:border-amber-500/20">
                  {issuer && <div><dt className="text-[10.5px] font-bold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">Issued by</dt><dd className="mt-0.5 font-medium text-slate-900 dark:text-white">{issuer}</dd></div>}
                  {a.verificationId && <div><dt className="text-[10.5px] font-bold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">Verification ID</dt><dd className="mt-0.5 font-mono text-amber-700 dark:text-amber-300">{a.verificationId}</dd></div>}
                </dl>
              )}
              {a.proofUrl && (
                <a href={a.proofUrl} target="_blank" rel="noopener noreferrer" className="focus-ring relative mt-4 inline-flex items-center gap-1 self-start rounded text-[13px] font-semibold text-amber-700 hover:underline dark:text-amber-300">
                  {issuer ? `Verify on ${issuer}` : 'Verify this award'} <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </article>
          </li>
        );
      })}
    </ul>
  );
}
