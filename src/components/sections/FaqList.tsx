import { useState } from 'react';
import { AnimatePresence, m as motion } from 'framer-motion';
import { Minus, Plus } from 'lucide-react';
import { faqLd, useJsonLd } from '../../lib/seo';
import { cn } from '../../lib/utils';

/**
 * Wide FAQ accordion: two balanced columns on large screens, one column on phones.
 * Emits FAQPage JSON-LD for search engines (one FaqList per page).
 */
export function FaqList({ items, className, structuredData = true }: { items: { q: string; a: string }[]; className?: string; structuredData?: boolean }) {
  const [open, setOpen] = useState<number | null>(0);
  useJsonLd('faq', structuredData ? faqLd(items) : null);
  const half = Math.ceil(items.length / 2);
  const cols = [items.slice(0, half).map((x, i) => ({ ...x, i })), items.slice(half).map((x, i) => ({ ...x, i: i + half }))];

  return (
    <div className={cn('grid gap-x-12 lg:grid-cols-2', className)}>
      {cols.map((col, c) => (
        <div key={c} className="border-t border-line">
          {col.map((x) => {
            const isOpen = open === x.i;
            return (
              <div key={x.q} className="border-b border-line">
                <h3>
                  <button className="focus-ring flex w-full items-center justify-between gap-4 py-5 text-left font-medium text-fg transition-colors hover:text-brand dark:hover:text-blue-300" onClick={() => setOpen(isOpen ? null : x.i)} aria-expanded={isOpen} aria-controls={`faq-${x.i}`} id={`faq-q-${x.i}`}>
                    {x.q}
                    <span className={cn('flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition', isOpen ? 'border-blue-500/50 bg-blue-500/10 text-blue-500' : 'border-line text-subtle')}>
                      {isOpen ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                    </span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div id={`faq-${x.i}`} role="region" aria-labelledby={`faq-q-${x.i}`} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden">
                      <p className="pb-6 pr-10 text-[15px] leading-7 text-muted">{x.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
