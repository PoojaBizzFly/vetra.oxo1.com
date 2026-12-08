import type { CSSProperties } from 'react';
import { useLocation } from 'react-router-dom';
import { ArrowRight, Calendar } from 'lucide-react';
import { Reveal } from '../ui/Reveal';
import { LoopVideo } from '../ui/Media';
import { Orbit3D } from '../ui/Scenes3D';
import { Scene3D, sceneFor } from '../ui/Scenes';
import { useModals } from '../../hooks/useModals';
import { cn, hash } from '../../lib/utils';

/** Each page gets its own CTA backdrop: shape style, tint and background clip vary with the path. */
const SPOTS = [
  { at: 'left-[6%] top-[14%]', s: 64, delay: '0s', dur: '9s' },
  { at: 'right-[8%] top-[18%]', s: 48, delay: '-3s', dur: '11s' },
  { at: 'left-[14%] bottom-[12%]', s: 40, delay: '-5s', dur: '8s' },
  { at: 'right-[16%] bottom-[14%]', s: 76, delay: '-1.5s', dur: '12s' },
];
const TINTS = [
  'from-brand/50 via-cobalt/30 to-pulse/30',
  'from-blue-600/50 via-sky-700/30 to-sky-500/30',
  'from-blue-600/55 via-fuchsia-700/25 to-blue-500/35',
  'from-amber-600/45 via-rose-700/30 to-fuchsia-600/30',
  'from-sky-600/50 via-blue-800/30 to-blue-500/30',
];

function MiniCube({ s }: { s: number }) {
  const faces = [`translateZ(${s / 2}px)`, `rotateY(180deg) translateZ(${s / 2}px)`, `rotateY(90deg) translateZ(${s / 2}px)`, `rotateY(-90deg) translateZ(${s / 2}px)`, `rotateX(90deg) translateZ(${s / 2}px)`, `rotateX(-90deg) translateZ(${s / 2}px)`];
  return (
    <span className="spin-3d relative block" style={{ width: s, height: s }}>
      {faces.map((t) => <span key={t} className="absolute inset-0 rounded-md border border-white/40 bg-white/10" style={{ transform: t }} />)}
    </span>
  );
}

function Shapes({ variant }: { variant: number }) {
  return (
    <>
      {SPOTS.map((p) => {
        const style = { animationDelay: p.delay, animationDuration: p.dur } as CSSProperties;
        if (variant === 1) return <span key={p.at} className={cn('float-3d absolute', p.at)} style={style}><MiniCube s={p.s * 0.7} /></span>;
        if (variant === 2) return <span key={p.at} className={cn('float-3d absolute rounded-full bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,.75),rgba(255,255,255,.12)_45%,rgba(255,255,255,.02)_70%)] shadow-[0_20px_40px_-10px_rgba(0,0,0,.45)]', p.at)} style={{ ...style, width: p.s, height: p.s }} />;
        if (variant === 3) return <span key={p.at} className={cn('spin-3d absolute rounded-full border-[3px] border-white/40', p.at)} style={{ ...style, width: p.s, height: p.s }} />;
        return <span key={p.at} className={cn('float-3d absolute rounded-2xl border border-white/30 bg-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,.4),0_20px_40px_-10px_rgba(0,0,0,.4)] backdrop-blur-sm', p.at)} style={{ ...style, width: p.s, height: p.s }} />;
      })}
      {variant !== 2 && <Orbit3D size={520} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-40" />}
    </>
  );
}

export function CTASection({ title = 'See your users clearly. Act instantly.', subtitle = 'Start free with 10M events. Set up in under five minutes — no credit card required.' }: { title?: string; subtitle?: string }) {
  const { openAuth } = useModals();
  const { pathname } = useLocation();
  const h = hash(pathname + '#cta');
  const variant = h % 5;
  const tint = TINTS[(h >>> 3) % TINTS.length];
  const left = sceneFor(pathname + '#cta', 3);
  const right = sceneFor(pathname + '#cta2', 2);

  return (
    <section className="container-x mt-24">
      <Reveal>
        <div className="relative overflow-hidden rounded-3xl border border-white/10 px-6 py-14 text-center sm:px-12 sm:py-20">
          <LoopVideo index={(h >>> 6) % 5} overlay={false} />
          <div className={cn('absolute inset-0 bg-gradient-to-br', tint)} />
          <div className="pointer-events-none absolute inset-0 hidden [perspective:800px] sm:block" aria-hidden="true">
            {variant === 4 ? (
              <>
                <div className="absolute -left-20 top-1/2 w-[380px] -translate-y-1/2 opacity-75"><Scene3D scene={left.scene} palette={left.palette} /></div>
                <div className="absolute -right-20 top-1/2 hidden w-[380px] -translate-y-1/2 opacity-75 lg:block"><Scene3D scene={right.scene} palette={right.palette} /></div>
              </>
            ) : <Shapes variant={variant} />}
          </div>
          <div className="relative">
            <h2 className="mx-auto max-w-3xl text-3xl font-bold tracking-tight text-white sm:text-5xl">{title}</h2>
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
