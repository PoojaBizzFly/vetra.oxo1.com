import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { m as motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { AuthForm } from '../components/sections/AuthForm';
import { BrandLockup } from '../components/ui/Logo';
import { LoopVideo } from '../components/ui/Media';
import { usePageMeta } from '../hooks/usePageMeta';
import type { AuthMode } from '../hooks/useModals';
import { PageContent } from '../components/sections/PageContent';
import { PAGE_COPY } from '../data/pageContent';

export default function AuthPage({ initial }: { initial: AuthMode }) {
  const [mode, setMode] = useState<AuthMode>(initial);
  const navigate = useNavigate();
  usePageMeta(mode === 'login' ? 'Sign In' : 'Start Free Trial', 'Sign in to your Vetra workspace or start a free 14-day trial with 10M events, auto-tracking and AI anomaly detection included.', { noindex: true });
  const change = (m: AuthMode) => { setMode(m); navigate(m === 'login' ? '/login' : '/signup', { replace: true }); };

  return (
    <>
    <section className="container-x py-10 sm:py-16">
      <div className="glass grid overflow-hidden lg:grid-cols-2">
        <div className="relative hidden min-h-[600px] flex-col justify-between overflow-hidden p-10 text-white lg:flex">
          <LoopVideo index={1} overlay={false} />
          <div className="absolute inset-0 bg-gradient-to-br from-brand/60 via-[#060B19]/40 to-pulse/30" />
          <BrandLockup onDark className="relative" />
          <div className="relative">
            <h2 className="text-3xl font-bold leading-tight">Understand every user action. Automate what comes next.</h2>
            <ul className="mt-6 space-y-3 text-sm text-blue-100">
              {['10M events free for 14 days', 'Auto-tracking in under 5 minutes', 'AI anomaly detection included', 'SOC 2 Type II & GDPR compliant'].map((t, i) => (
                <motion.li key={t} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.08 }} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-blue-300" />{t}
                </motion.li>
              ))}
            </ul>
          </div>
          <p className="relative text-xs text-blue-200/80">“Setup took four minutes. Insights took four seconds.” — Jordan Blake, Orbit SaaS</p>
        </div>
        <div className="flex items-center justify-center p-6 sm:p-12">
          <div className="w-full max-w-sm">
            <BrandLockup className="mb-2 lg:hidden" />
            <h1 className="sr-only">{mode === 'login' ? 'Sign in to your Vetra workspace' : 'Start your free Vetra trial'}</h1>
            <AuthForm mode={mode} onModeChange={change} onDone={() => navigate('/demo')} />
          </div>
        </div>
      </div>
    </section>
    <PageContent copy={PAGE_COPY.auth} className="mb-4" />
    </>
  );
}
