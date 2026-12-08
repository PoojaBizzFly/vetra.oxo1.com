import { Check } from 'lucide-react';
import { FaqList } from './FaqList';
import { Reveal, Stagger, StaggerItem } from '../ui/Reveal';
import { SectionHeading } from '../ui/SectionHeading';
import type { PageCopy } from '../../data/pageContent';
import { cn } from '../../lib/utils';

/** Wide, page-specific FAQ accordion. Use one per page (it emits FAQPage JSON-LD). */
export function PageFaq({ faqs, title = 'Frequently asked questions', subtitle, className }: {
  faqs: { q: string; a: string }[]; title?: string; subtitle?: string; className?: string;
}) {
  return (
    <section className={cn('container-x mt-24', className)} aria-labelledby="page-faq">
      <SectionHeading eyebrow="FAQ" title={<span id="page-faq">{title}</span>} subtitle={subtitle} />
      <FaqList className="mt-10" items={faqs} />
    </section>
  );
}

/** Long-form article section (intro, highlights, checklist) followed by the page's FAQ. */
export function PageContent({ copy, faqs, showFaq = true, className }: {
  copy: PageCopy; faqs?: { q: string; a: string }[]; showFaq?: boolean; className?: string;
}) {
  return (
    <>
      <section className={cn('container-x mt-24', className)}>
        <div className={cn('grid gap-10', copy.checklist && 'lg:grid-cols-[1.4fr_1fr]')}>
          <Reveal>
            <span className="eyebrow"><span className="h-1.5 w-1.5 rounded-full bg-pulse" />{copy.eyebrow}</span>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-fg sm:text-4xl">{copy.title}</h2>
            <div className="mt-6 max-w-4xl space-y-5 text-[15px] leading-8 text-muted sm:text-base">
              {copy.intro.map((p, i) => <p key={i} className={i === 0 ? 'text-fg/90' : undefined}>{p}</p>)}
            </div>
          </Reveal>
          {copy.checklist && (
            <Reveal delay={0.1} className="flat self-start">
              <h3 className="font-semibold text-fg">{copy.checklistTitle ?? 'Checklist'}</h3>
              <ul className="mt-4 space-y-2.5">
                {copy.checklist.map((c) => <li key={c} className="flex gap-2 text-sm leading-6 text-muted"><Check className="mt-1 h-4 w-4 shrink-0 text-brand" />{c}</li>)}
              </ul>
            </Reveal>
          )}
        </div>
        <Stagger className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {copy.highlights.map((h) => (
            <StaggerItem key={h.title} className="flat h-full">
              <h3 className="font-semibold text-fg">{h.title}</h3>
              <p className="mt-2 text-sm leading-7 text-muted">{h.text}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </section>
      {showFaq && <PageFaq faqs={faqs ?? copy.faqs} title={copy.faqTitle} />}
    </>
  );
}
