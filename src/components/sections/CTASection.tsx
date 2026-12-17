import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { Reveal } from '../ui/Reveal';
import { LoopVideo } from '../ui/Media';
import { cn, hash } from '../../lib/utils';
import { Accent } from '../../lib/titleCase';
import { TRIAL_DAYS } from '../../data/plans.config';
import { useT } from '../../i18n';

/** Each page gets its own CTA tint and background clip, chosen from its path. No floating decorations. */
const TINTS = [
  'from-brand/50 via-cobalt/30 to-pulse/30',
  'from-blue-600/50 via-sky-700/30 to-sky-500/30',
  'from-blue-600/55 via-indigo-700/25 to-blue-500/35',
  'from-amber-600/45 via-rose-700/30 to-indigo-600/30',
  'from-sky-600/50 via-blue-800/30 to-blue-500/30',
];

export function CTASection({
  title = 'See your users clearly. Act instantly.',
  subtitle,
}: {
  title?: ReactNode;
  subtitle?: string;
}) {
  const t = useT();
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
            <h2 className="mx-auto max-w-3xl text-3xl font-bold tracking-tight text-white sm:text-5xl">
              <Accent light>{title}</Accent>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base text-blue-100/90 sm:text-lg">
              {t(subtitle ?? 'Start with a {n}-day free trial. Set up in under five minutes.', { n: TRIAL_DAYS })}
            </p>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
