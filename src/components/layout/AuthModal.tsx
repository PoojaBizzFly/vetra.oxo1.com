import { useEffect, useState } from 'react';
import { AnimatePresence, m as motion } from 'framer-motion';
import { Activity, BrainCircuit, CalendarCheck, CheckCircle2, Clock, Gauge, ShieldCheck, Sparkles, Star, Workflow, X, Zap } from 'lucide-react';
import { useModals, type AuthMode } from '../../hooks/useModals';
import { BrandLockup } from '../ui/Logo';
import { ParticleField } from '../ui/Media';
import { AuthForm } from '../sections/AuthForm';
import { cn } from '../../lib/utils';

const PANEL: Record<AuthMode, { kicker: string; title: string; points: { icon: typeof Zap; text: string }[] }> = {
  login: {
    kicker: 'Welcome back',
    title: 'Your users did a lot while you were away.',
    points: [
      { icon: BrainCircuit, text: 'AI digests waiting in your workspace' },
      { icon: Activity, text: 'Live dashboards updated every second' },
      { icon: Workflow, text: 'Automations ran on autopilot' },
    ],
  },
  signup: {
    kicker: '14-day free trial',
    title: 'Understand every user action. Automate what comes next.',
    points: [
      { icon: Zap, text: '10M events free — no credit card' },
      { icon: Gauge, text: 'Auto-tracking live in under 5 minutes' },
      { icon: Sparkles, text: 'AI anomaly detection included' },
    ],
  },
  demo: {
    kicker: 'Live product tour',
    title: 'See Vetra on a workspace like yours.',
    points: [
      { icon: Clock, text: '30 minutes, tailored to your stack' },
      { icon: CalendarCheck, text: 'Pick any slot that suits you' },
      { icon: ShieldCheck, text: 'Security & compliance Q&A included' },
    ],
  },
};

function BrandPanel({ mode }: { mode: AuthMode }) {
  const p = PANEL[mode];
  return (
    <div className="relative hidden w-[47%] shrink-0 overflow-hidden bg-[#070B1C] p-8 text-white md:flex md:flex-col md:justify-between lg:p-10">
      <div className="absolute inset-0 bg-gradient-to-br from-brand/60 via-[#0B1238] to-pulse/30" />
      <ParticleField className="opacity-80" />
      <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-pulse/30 blur-3xl" />
      <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-brand/50 blur-3xl" />

      <BrandLockup onDark className="relative" />

      <AnimatePresence mode="wait">
        <motion.div key={mode} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.3 }} className="relative my-8">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-blue-100 backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />{p.kicker}
          </span>
          <h2 className="mt-4 text-2xl font-bold leading-tight lg:text-[1.75rem]">{p.title}</h2>
          <ul className="mt-6 space-y-3">
            {p.points.map((pt, i) => (
              <motion.li key={pt.text} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + i * 0.08 }} className="flex items-center gap-3 text-sm text-blue-100">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/10 text-sky-300 backdrop-blur"><pt.icon className="h-4 w-4" /></span>
                {pt.text}
              </motion.li>
            ))}
          </ul>
        </motion.div>
      </AnimatePresence>

      <div className="relative space-y-4">
        <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/10 p-3.5 backdrop-blur-md">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-400/20 text-blue-300"><CheckCircle2 className="h-5 w-5" /></span>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-blue-200">Event received · 202 Accepted</p>
            <p className="truncate font-mono text-sm font-semibold">SAVE_EMPLOYEE · 4.1ms</p>
          </div>
          <span className="rounded-md bg-blue-400/20 px-2 py-0.5 text-[10px] font-bold text-blue-300">LIVE</span>
        </motion.div>
        <figure className="rounded-2xl border border-white/10 bg-black/20 p-4 backdrop-blur-md">
          <div className="flex gap-0.5 text-amber-300" aria-label="5 out of 5 stars">
            {[0, 1, 2, 3, 4].map((i) => <Star key={i} className="h-3.5 w-3.5 fill-current" />)}
          </div>
          <blockquote className="mt-2 text-sm leading-relaxed text-blue-50">“Setup took four minutes. Insights took four seconds.”</blockquote>
          <figcaption className="mt-2 text-xs text-blue-200">Jordan Blake · Head of Growth, Orbit SaaS</figcaption>
        </figure>
      </div>
    </div>
  );
}

export function AuthModal() {
  const { authMode, closeAuth } = useModals();
  const [mode, setMode] = useState<AuthMode>(authMode ?? 'login');
  useEffect(() => { if (authMode) setMode(authMode); }, [authMode]);

  useEffect(() => {
    if (!authMode) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeAuth();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [authMode, closeAuth]);

  return (
    <AnimatePresence>
      {authMode && (
        <motion.div className="fixed inset-0 z-[95] flex items-end justify-center sm:items-center sm:p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="fixed inset-0 bg-[#030512]/75 backdrop-blur-md" onClick={closeAuth} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={mode === 'login' ? 'Sign in' : mode === 'signup' ? 'Start free trial' : 'Book a demo'}
            initial={{ opacity: 0, y: 60, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 60, scale: 0.98 }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            className="relative flex max-h-[94dvh] w-full overflow-hidden rounded-t-3xl border border-line bg-card shadow-2xl shadow-black/40 sm:max-w-md sm:rounded-3xl md:max-h-[90dvh] md:max-w-4xl"
          >
            <BrandPanel mode={mode} />

            <div className="scrollbar-thin relative min-w-0 flex-1 overflow-y-auto">
              <div className="pointer-events-none absolute -top-24 left-1/2 h-48 w-72 -translate-x-1/2 rounded-full bg-brand/20 blur-3xl" />
              {/* Mobile drag handle */}
              <div className="flex justify-center pt-3 sm:hidden" aria-hidden="true"><span className="h-1.5 w-12 rounded-full bg-line" /></div>
              <button onClick={closeAuth} className="focus-ring absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-line bg-card/80 text-subtle backdrop-blur transition hover:rotate-90 hover:text-fg" aria-label="Close">
                <X className="h-4 w-4" />
              </button>

              <div className="relative px-5 pb-6 pt-4 sm:p-8 lg:p-10">
                <BrandLockup className="md:hidden" />

                {mode !== 'demo' && (
                  <div className="relative mt-5 grid grid-cols-2 rounded-xl border border-line bg-bg/60 p-1 md:mr-12 md:mt-0" role="tablist" aria-label="Account">
                    {(['login', 'signup'] as const).map((m) => (
                      <button key={m} role="tab" aria-selected={mode === m} onClick={() => setMode(m)}
                        className={cn('relative z-10 rounded-lg py-2 text-sm font-semibold transition-colors', mode === m ? 'text-white' : 'text-muted hover:text-fg')}>
                        {mode === m && <motion.span layoutId="auth-tab" className="absolute inset-0 -z-10 rounded-lg bg-gradient-to-r from-brand to-cobalt shadow-md shadow-brand/30" transition={{ type: 'spring', damping: 30, stiffness: 380 }} />}
                        {m === 'login' ? 'Sign in' : 'Sign up'}
                      </button>
                    ))}
                  </div>
                )}

                <AuthForm key={mode} mode={mode} onModeChange={setMode} onDone={closeAuth} />
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
