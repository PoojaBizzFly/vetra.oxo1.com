import { useId, useMemo, useState } from 'react';
import { m as motion, type Variants } from 'framer-motion';
import { Plus } from 'lucide-react';
import { faqLd, useJsonLd } from '../../lib/seo';
import { cn } from '../../lib/utils';
import { isFirstPage } from '../../lib/hydration';

export type FaqItem = { q: string; a: string; category?: string };

const EASE = [0.22, 1, 0.36, 1] as const;
const list: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
const card: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } },
};

/**
 * Card-style FAQ accordion shared by every page.
 * - Each question is its own rounded card; the open card glows in the brand colour and its "+" turns into "×".
 * - Answers always stay in the HTML (collapsed with a CSS grid-rows transition), so prerendered pages and
 *   search engines can read them; collapsed answers are `inert` so keyboard users skip them.
 * - Optional category pills appear when the items carry two or more categories.
 * - Emits FAQPage JSON-LD (one FaqList per page). Motion respects prefers-reduced-motion.
 * - Marked data-faq-list, so the layout's general FAQ (SiteFaq) stays hidden on any page that has one.
 */
export function FaqList({ items, className, structuredData = true, multiple = false, align = 'center' }: {
  items: FaqItem[]; className?: string; structuredData?: boolean; multiple?: boolean; align?: 'center' | 'left';
}) {
  useJsonLd('faq', structuredData ? faqLd(items) : null);
  const categories = useMemo(() => [...new Set(items.map((x) => x.category).filter(Boolean) as string[])], [items]);
  const uid = useId();
  const [filter, setFilter] = useState('All');
  const [touched, setTouched] = useState(false);
  const [open, setOpen] = useState<Set<string>>(() => new Set(items[0] ? [items[0].q] : []));
  const shown = filter === 'All' ? items : items.filter((x) => x.category === filter);

  const toggle = (q: string) =>
    setOpen((prev) => {
      const next = new Set(multiple ? prev : prev.has(q) ? [q] : []);
      if (next.has(q)) next.delete(q); else next.add(q);
      return next;
    });

  const pick = (c: string) => {
    setFilter(c);
    setTouched(true);
    const first = c === 'All' ? items[0] : items.find((x) => x.category === c);
    setOpen(new Set(first ? [first.q] : []));
  };

  return (
    <div data-faq-list className={cn('w-full max-w-3xl', align === 'center' && 'mx-auto', className)}>
      {categories.length > 1 && (
        <div role="group" aria-label="Filter questions by topic" className={cn('mb-6 flex flex-wrap gap-2', align === 'center' && 'justify-center')}>
          {['All', ...categories].map((c) => {
            const active = filter === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => pick(c)}
                aria-pressed={active}
                className={cn(
                  'focus-ring relative isolate rounded-full border px-4 py-1.5 text-sm font-medium transition-colors duration-200',
                  active
                    ? 'border-transparent text-white'
                    : 'border-line bg-card/60 text-muted hover:border-brand/40 hover:text-fg dark:border-white/10 dark:bg-white/[0.03]',
                )}
              >
                {active && <motion.span layoutId={`faq-pill-${uid}`} aria-hidden="true" className="absolute -inset-px -z-10 rounded-full bg-brand shadow-[0_6px_18px_-8px_rgb(79_70_229/0.7)]" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
                {c}
              </button>
            );
          })}
        </div>
      )}

      <motion.ul
        key={filter}
        className="space-y-3"
        variants={list}
        initial={isFirstPage() && !touched ? false : 'hidden'}
        whileInView="show"
        viewport={{ once: true, amount: 0.05, margin: '0px 0px -40px 0px' }}
      >
        {shown.map((x) => {
          const i = items.indexOf(x);
          const isOpen = open.has(x.q);
          return (
            <motion.li key={x.q} variants={card}>
              <div
                className={cn(
                  'group rounded-2xl border transition-[border-color,box-shadow,transform,background-color] duration-300 motion-reduce:transition-none',
                  isOpen
                    ? 'border-brand/50 bg-card shadow-[0_0_0_1px_rgb(79_70_229/0.18),0_20px_44px_-22px_rgb(79_70_229/0.55)] dark:border-indigo-400/40 dark:bg-indigo-500/[0.06]'
                    : 'border-line bg-card/60 hover:-translate-y-0.5 hover:border-brand/35 hover:shadow-[0_14px_32px_-20px_rgb(79_70_229/0.45)] motion-reduce:hover:translate-y-0 dark:border-white/10 dark:bg-white/[0.025] dark:hover:border-indigo-400/30',
                )}
              >
                <h3>
                  <button
                    type="button"
                    id={`faq-q-${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`faq-${i}`}
                    onClick={() => toggle(x.q)}
                    className="focus-ring flex w-full items-center justify-between gap-4 rounded-2xl px-5 py-4 text-left sm:px-6 sm:py-5"
                  >
                    <span className={cn('text-[15px] font-semibold leading-snug transition-colors sm:text-base', isOpen ? 'text-fg' : 'text-fg/90 group-hover:text-fg')}>{x.q}</span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-300 motion-reduce:transition-none',
                        isOpen
                          ? 'rotate-45 border-brand bg-brand text-white shadow-[0_6px_16px_-6px_rgb(79_70_229/0.8)]'
                          : 'border-line text-brand group-hover:border-brand/50 dark:border-white/15 dark:text-indigo-300',
                      )}
                    >
                      <Plus className="h-4 w-4" />
                    </span>
                  </button>
                </h3>
                <div
                  id={`faq-${i}`}
                  role="region"
                  aria-labelledby={`faq-q-${i}`}
                  inert={!isOpen}
                  className={cn(
                    'grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none',
                    isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
                  )}
                >
                  <div className="overflow-hidden">
                    <p className="px-5 pb-5 pr-14 text-[15px] leading-7 text-muted sm:px-6 sm:pb-6 sm:pr-16">{x.a}</p>
                  </div>
                </div>
              </div>
            </motion.li>
          );
        })}
      </motion.ul>
    </div>
  );
}
