import { useState } from 'react';
import { BrainCircuit, Check, Gauge, Sparkles, Workflow, Zap } from 'lucide-react';
import { FaqList, type FaqItem } from './FaqList';
import { Reveal, Stagger, StaggerItem } from '../ui/Reveal';
import { SectionHeading } from '../ui/SectionHeading';
import type { PageCopy } from '../../data/pageContent';
import { cn } from '../../lib/utils';
import { Accent, TC } from '../../lib/titleCase';

const HIGHLIGHT_ICONS = [Zap, Gauge, BrainCircuit, Workflow] as const;

/** The FAQ section every page uses: centred eyebrow, title and subtitle over the centred accordion (max-w-3xl).
 *  One per page (it emits FAQPage JSON-LD); pages without one get the general FAQ from SiteFaq. */
export function PageFaq({ faqs, title = 'Frequently asked questions', subtitle = 'Quick answers about setup, pricing, security and support. Can’t find yours? Our team is one message away.', id, className }: {
  faqs: FaqItem[]; title?: string; subtitle?: string; id?: string; className?: string;
}) {
  return (
    <section id={id} className={cn('container-x mt-24', id && 'scroll-mt-28', className)} aria-labelledby="page-faq">
      <SectionHeading eyebrow="FAQ" title={<span id="page-faq">{title}</span>} subtitle={subtitle} />
      <FaqList className="mt-10" items={faqs} />
    </section>
  );
}

/** Long-form bento section (editorial intro, interactive checklist, elevated highlight cards) + optional FAQ. */
export function PageContent({ copy, faqs, showFaq = true, className }: {
  copy: PageCopy; faqs?: FaqItem[]; showFaq?: boolean; className?: string;
}) {
  const [checked, setChecked] = useState<boolean[]>(() => (copy.checklist ?? []).map(() => false));
  const toggleItem = (idx: number) => setChecked((prev) => prev.map((v, i) => (i === idx ? !v : v)));
  const checklistTotal = copy.checklist?.length ?? 0;
  const readyCount = checked.filter(Boolean).length;
  const progressPct = checklistTotal ? Math.round((readyCount / checklistTotal) * 100) : 0;

  return (
    <>
      <section className={cn('container-x mt-24', className)}>
        <div className={cn('grid gap-6 lg:items-stretch', copy.checklist && 'lg:grid-cols-[1.35fr_1fr]')}>
          <Reveal className="glass relative overflow-hidden p-6 sm:p-8">
            <div
              className="pointer-events-none absolute -right-24 -top-24 h-56 w-56 rounded-full bg-brand/10 blur-3xl dark:bg-indigo-500/15"
              aria-hidden="true"
            />
            <div className="relative">
              <span className="eyebrow">
                <span className="h-1.5 w-1.5 rounded-full bg-pulse" />
                <TC>{copy.eyebrow}</TC>
              </span>
              <h2 className="mt-4 text-3xl font-bold tracking-tight text-fg sm:text-4xl">
                <Accent>{copy.title}</Accent>
              </h2>
              <div className="mt-6 max-w-4xl space-y-4 text-[15px] leading-8 text-muted sm:text-base">
                {copy.intro.map((p, i) => (
                  <p
                    key={i}
                    className={cn(
                      i === 0 && 'rounded-xl border-l-2 border-brand/50 bg-brand/[0.035] py-2 pl-4 text-fg/90 dark:border-indigo-400/50 dark:bg-indigo-500/[0.06]',
                    )}
                  >
                    {p}
                  </p>
                ))}
              </div>
            </div>
          </Reveal>

          {copy.checklist && (
            <Reveal
              delay={0.08}
              className="glass relative flex flex-col justify-between overflow-hidden bg-gradient-to-b from-card/90 to-card-2/80 p-6 dark:from-card/85 dark:to-card-2/55 sm:p-7"
            >
              {/* Top progress track */}
              <div className="absolute inset-x-0 top-0 h-[3px] bg-line/70" aria-hidden="true">
                <div
                  className="h-full bg-gradient-to-r from-[#7c3aed] via-[#4f46e5] to-[#3b82f6] transition-[width] duration-300 ease-out motion-reduce:transition-none dark:from-[#a78bfa] dark:via-[#818cf8] dark:to-[#60a5fa]"
                  style={{ width: `${Math.max(12, progressPct)}%` }}
                />
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/80 pb-3.5">
                  <h3 className="flex items-center gap-2 text-sm font-bold tracking-wide text-fg">
                    <Sparkles className="h-4 w-4 text-brand dark:text-indigo-300" aria-hidden="true" />
                    <TC>{copy.checklistTitle ?? 'Checklist'}</TC>
                  </h3>
                  <span className="rounded-full border border-brand/25 bg-brand/[0.07] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-brand dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-200">
                    {readyCount}/{checklistTotal} done
                  </span>
                </div>

                <ul className="mt-4 space-y-2">
                  {copy.checklist.map((c, idx) => {
                    const isChecked = checked[idx];
                    return (
                      <li key={c}>
                        <button
                          type="button"
                          onClick={() => toggleItem(idx)}
                          aria-pressed={isChecked}
                          className={cn(
                            'focus-ring group flex w-full items-start gap-3 rounded-xl border px-3 py-2.5 text-left transition-[border-color,background-color,transform] duration-200 motion-reduce:transition-none',
                            isChecked
                              ? 'border-brand/45 bg-brand/[0.07] dark:border-indigo-400/45 dark:bg-indigo-500/[0.14]'
                              : 'border-transparent bg-card/55 hover:border-line hover:bg-card dark:bg-card/45 dark:hover:bg-card/75',
                          )}
                        >
                          <span
                            className={cn(
                              'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all duration-200 motion-reduce:transition-none',
                              isChecked
                                ? 'border-transparent bg-gradient-to-br from-[#7c3aed] to-[#4f46e5] text-white shadow-sm'
                                : 'border-brand/35 bg-brand/[0.06] text-brand group-hover:border-brand/60 dark:border-indigo-400/40 dark:bg-indigo-500/10 dark:text-indigo-300',
                            )}
                            aria-hidden="true"
                          >
                            <Check className={cn('h-3.5 w-3.5 transition-transform duration-200', isChecked ? 'scale-105' : 'scale-90 opacity-85')} />
                          </span>
                          <span className={cn('text-sm leading-6 transition-colors', isChecked ? 'font-medium text-fg' : 'text-muted group-hover:text-fg/90')}>
                            {c}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <p className="mt-4 border-t border-line/70 pt-3 text-xs text-subtle">
                Click any milestone above to track your rollout progress.
              </p>
            </Reveal>
          )}
        </div>

        <Stagger className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {copy.highlights.map((h, idx) => {
            const Icon = HIGHLIGHT_ICONS[idx % HIGHLIGHT_ICONS.length];
            return (
              <StaggerItem key={h.title} className="h-full">
                <div className="glass group relative flex h-full flex-col overflow-hidden p-5 transition-[transform,border-color,box-shadow,background-color] duration-300 hover:-translate-y-1 hover:border-brand/45 hover:shadow-[0_18px_40px_-22px_rgba(79,70,229,0.35)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 dark:hover:border-indigo-400/45 sm:p-6">
                  <div
                    className="pointer-events-none absolute inset-x-0 top-0 h-[3px] origin-left scale-x-[0.28] bg-gradient-to-r from-[#7c3aed] via-[#4f46e5] to-[#3b82f6] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 motion-reduce:transition-none dark:from-[#a78bfa] dark:via-[#818cf8] dark:to-[#60a5fa]"
                    aria-hidden="true"
                  />
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-brand/20 bg-brand/[0.08] text-brand transition-all duration-300 group-hover:scale-105 group-hover:border-transparent group-hover:bg-gradient-to-br group-hover:from-[#7c3aed] group-hover:to-[#4f46e5] group-hover:text-white group-hover:shadow-sm motion-reduce:transition-none dark:border-indigo-400/25 dark:bg-indigo-500/15 dark:text-indigo-300">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-subtle">0{idx + 1}</span>
                  </div>
                  <h3 className="mt-4 font-semibold text-fg transition-colors group-hover:text-brand dark:group-hover:text-indigo-300">
                    <TC>{h.title}</TC>
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-muted">{h.text}</p>
                </div>
              </StaggerItem>
            );
          })}
        </Stagger>
      </section>
      {showFaq && <PageFaq faqs={faqs ?? copy.faqs} />}
    </>
  );
}
