import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { ArrowRight, Calendar } from 'lucide-react';
import { Reveal } from '../ui/Reveal';
import { LoopVideo } from '../ui/Media';
import { useModals } from '../../hooks/useModals';
import { cn, hash } from '../../lib/utils';
import { Accent } from '../../lib/titleCase';
import { TRIAL_LABEL } from '../../data/plans.config';

/** Each page gets its own CTA tint and background clip, chosen from its path. No floating decorations. */
const TINTS = [
  'from-brand/50 via-cobalt/30 to-pulse/30',
  'from-blue-600/50 via-sky-700/30 to-sky-500/30',
  'from-blue-600/55 via-indigo-700/25 to-blue-500/35',
  'from-amber-600/45 via-rose-700/30 to-indigo-600/30',
  'from-sky-600/50 via-blue-800/30 to-blue-500/30',
];

export function CTASection({ title = 'See your users clearly. Act instantly.', subtitle = `Start with a ${TRIAL_LABEL}. Set up in under five minutes.` }: { title?: ReactNode; subtitle?: string }) {
  const { openAuth } = useModals();
  const { pathname } = useLocation();
  const h = hash(pathname + '#cta');
  const tint = TINTS[(h >>> 3) % TINTS.length];

  return (
    <section className="container-x mt-24">
      <Reveal>
        <div className="ink relative overflow-hidden rounded-3xl border border-white/10 bg-[#0A0F1F] px-6 py-14 text-center sm:px-12 sm:py-20">
          <LoopVideo index={(h >>> 6) % 5} overlay={false} />
          <div className={cn('absolute inset-0 bg-gradient-to-br', tint)} />
          <div className="relative">
            <h2 className="mx-auto max-w-3xl text-3xl font-bold tracking-tight text-white sm:text-5xl"><Accent light>{title}</Accent></h2>
            <p className="mx-auto mt-4 max-w-xl text-base text-blue-100/90 sm:text-lg">{subtitle}</p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => openAuth('signup')}
                className="focus-ring inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-white px-6 text-base font-semibold text-slate-900 shadow-lg shadow-black/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-50"
              >
                Start free trial <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => openAuth('demo')}
                className="focus-ring inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/40 px-6 text-base font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/10"
              >
                <Calendar className="h-4 w-4" /> Book a demo
              </button>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
