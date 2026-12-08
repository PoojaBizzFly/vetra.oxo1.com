import { useState, type FormEvent } from 'react';
import { AnimatePresence, m as motion } from 'framer-motion';
import { ArrowLeft, Check, Eye, EyeOff, KeyRound, Loader2, Lock, Mail, ShieldCheck } from 'lucide-react';
import { Button } from '../ui/Button';
import { useToast } from '../../hooks/useToast';
import type { AuthMode } from '../../hooks/useModals';
import { cn } from '../../lib/utils';
import { validateEmail, validateName } from '../../lib/validation';

const ROLES = ['Product / Growth', 'Engineering', 'Data & Analytics', 'Security / IT', 'Operations / HR', 'Executive'];
const VOLUMES = ['< 1M events / mo', '1M – 10M', '10M – 50M', '50M+'];

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-muted">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-rose-500">{error}</span>}
    </label>
  );
}

function PasswordStrength({ value }: { value: string }) {
  const score = [value.length >= 8, /[A-Z]/.test(value) && /[a-z]/.test(value), /\d/.test(value), /[^A-Za-z0-9]/.test(value)].filter(Boolean).length;
  const labels = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong'];
  const colors = ['bg-rose-500', 'bg-rose-500', 'bg-amber-500', 'bg-sky-500', 'bg-blue-500'];
  return (
    <div className="mt-2" aria-live="polite">
      <div className="flex gap-1">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={cn('h-1 flex-1 rounded-full transition-colors duration-300', i < score ? colors[score] : 'bg-line')} />
        ))}
      </div>
      <p className="mt-1 text-[11px] text-subtle">Password strength: <span className="font-medium text-fg">{labels[score]}</span></p>
    </div>
  );
}

const inputCls = 'h-11 w-full rounded-xl border border-line bg-bg/60 px-3.5 text-sm text-fg placeholder:text-subtle transition focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30';

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.24 1.4-1.66 4.1-5.5 4.1-3.3 0-6-2.74-6-6.1s2.7-6.1 6-6.1c1.88 0 3.14.8 3.86 1.49l2.63-2.54C16.8 3.4 14.6 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.54 0 9.2-3.9 9.2-9.38 0-.63-.07-1.11-.15-1.6H12Z" />
    </svg>
  );
}

export function AuthForm({ mode, onModeChange, onDone }: { mode: AuthMode; onModeChange: (m: AuthMode) => void; onDone?: () => void }) {
  const { toast } = useToast();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', company: '', role: ROLES[0], volume: VOLUMES[1] });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const validate = () => {
    const e: Record<string, string> = {};
    const emailErr = validateEmail(form.email); if (emailErr) e.email = emailErr;
    if (mode !== 'demo' && form.password.length < 8) e.password = 'At least 8 characters';
    if (mode !== 'login' && step === 0) { const nameErr = validateName(form.name); if (nameErr) e.name = nameErr; }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (step === 0 && !validate()) return;
    if (mode === 'signup' && step === 0) { setStep(1); return; }
    setLoading(true);
    window.setTimeout(() => {
      setLoading(false);
      if (mode === 'login') {
        toast({ kind: 'success', title: 'Welcome back!', description: 'Signed in to the demo workspace (frontend only).' });
        onDone?.();
      } else {
        setStep(2);
        toast({ kind: 'success', title: mode === 'demo' ? 'Demo booked' : 'Workspace created', description: mode === 'demo' ? 'Check your inbox for the calendar invite.' : 'Your 14-day trial has started.' });
      }
    }, 1100);
  };

  const switchMode = (m: AuthMode) => { setStep(0); setErrors({}); onModeChange(m); };

  const titles: Record<AuthMode, [string, string]> = {
    login: ['Welcome back', 'Sign in to your Vetra workspace'],
    signup: ['Start your free trial', '14 days · no credit card · 10M events included'],
    demo: ['Book a live demo', 'A 30-minute tour tailored to your stack'],
  };

  if (step === 2) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="py-6 text-center">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.1 }} className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-growth/15 text-growth">
          <Check className="h-8 w-8" />
        </motion.div>
        <h3 className="mt-5 text-xl font-bold text-fg">{mode === 'demo' ? 'You’re booked!' : 'Your workspace is ready'}</h3>
        <p className="mt-2 text-sm text-muted">
          {mode === 'demo' ? `We sent a calendar invite to ${form.email}.` : `We sent a verification link to ${form.email}. Install the SDK to send your first event.`}
        </p>
        {mode === 'signup' && (
          <div className="mt-5 rounded-xl border border-white/10 bg-[#0A0F1F] p-3 text-left font-mono text-xs text-slate-200">
            <span className="text-slate-500">$ </span>npm install @vetra/analytics-sdk
          </div>
        )}
        <Button className="mt-6 w-full" onClick={onDone}>Continue</Button>
      </motion.div>
    );
  }

  return (
    <div>
      <h3 className="mt-5 text-2xl font-bold tracking-tight text-fg">{titles[mode][0]}</h3>
      <p className="mt-1 text-sm text-muted">{titles[mode][1]}</p>

      {mode === 'signup' && (
        <div className="mt-5 flex gap-2" aria-label={`Step ${step + 1} of 2`}>
          {[0, 1].map((s) => <span key={s} className={cn('h-1 flex-1 rounded-full transition-colors', s <= step ? 'bg-gradient-to-r from-brand to-pulse' : 'bg-line')} />)}
        </div>
      )}

      {mode !== 'demo' && step === 0 && (
        <>
          <div className="mt-5 grid grid-cols-2 gap-2">
            <Button variant="secondary" onClick={() => toast({ kind: 'info', title: 'Google sign-in', description: 'OAuth is simulated in this frontend demo.' })}><GoogleIcon />Google</Button>
            <Button variant="secondary" onClick={() => toast({ kind: 'info', title: 'SSO', description: 'SAML SSO is simulated in this frontend demo.' })}><KeyRound className="h-4 w-4 text-pulse" />SSO / SAML</Button>
          </div>
          <div className="my-5 flex items-center gap-3 text-xs text-subtle"><span className="h-px flex-1 bg-line" />or with email<span className="h-px flex-1 bg-line" /></div>
        </>
      )}

      <form onSubmit={submit} noValidate className={cn('space-y-3.5', mode === 'demo' && 'mt-5')}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-3.5">
            {step === 0 ? (
              <>
                {mode !== 'login' && (
                  <Field label="Full name" error={errors.name}>
                    <input className={inputCls} value={form.name} onChange={set('name')} autoComplete="name" />
                  </Field>
                )}
                <Field label="Work email" error={errors.email}>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" />
                    <input className={cn(inputCls, 'pl-9')} type="email" value={form.email} onChange={set('email')} autoComplete="email" />
                  </div>
                </Field>
                {mode !== 'demo' ? (
                  <Field label="Password" error={errors.password}>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" />
                      <input className={cn(inputCls, 'pl-9 pr-10')} type={showPw ? 'text' : 'password'} value={form.password} onChange={set('password')} placeholder={mode === "login" ? "Enter your password" : "Create a password (8+ characters)"} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
                      <button type="button" onClick={() => setShowPw((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-subtle hover:text-fg" aria-label={showPw ? 'Hide password' : 'Show password'}>
                        {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    {mode === 'signup' && form.password.length > 0 && <PasswordStrength value={form.password} />}
                  </Field>
                ) : (
                  <>
                    <Field label="Company"><input className={inputCls} value={form.company} onChange={set('company')} /></Field>
                    <Field label="Monthly event volume">
                      <select className={inputCls} value={form.volume} onChange={set('volume')}>{VOLUMES.map((v) => <option key={v}>{v}</option>)}</select>
                    </Field>
                  </>
                )}
              </>
            ) : (
              <>
                <Field label="Company name"><input className={inputCls} value={form.company} onChange={set('company')} autoFocus /></Field>
                <Field label="Your role">
                  <select className={inputCls} value={form.role} onChange={set('role')}>{ROLES.map((r) => <option key={r}>{r}</option>)}</select>
                </Field>
                <Field label="Expected monthly events">
                  <div className="grid grid-cols-2 gap-2">
                    {VOLUMES.map((v) => (
                      <button type="button" key={v} onClick={() => setForm((f) => ({ ...f, volume: v }))}
                        className={cn('rounded-xl border px-3 py-2 text-xs font-medium transition', form.volume === v ? 'border-brand bg-brand/10 text-fg' : 'border-line text-muted hover:border-brand/40')}>
                        {v}
                      </button>
                    ))}
                  </div>
                </Field>
              </>
            )}
          </motion.div>
        </AnimatePresence>

        {mode === 'login' && (
          <div className="flex items-center justify-between text-xs">
            <label className="flex items-center gap-2 text-muted"><input type="checkbox" className="accent-brand" defaultChecked /> Remember me</label>
            <button type="button" className="text-brand hover:underline" onClick={() => toast({ kind: 'info', title: 'Reset link sent', description: 'If the account exists, you’ll receive an email shortly.' })}>Forgot password?</button>
          </div>
        )}

        <div className="flex gap-2 pt-1">
          {step === 1 && <Button variant="secondary" onClick={() => setStep(0)} aria-label="Back"><ArrowLeft className="h-4 w-4" /></Button>}
          <Button type="submit" className="flex-1" disabled={loading}>
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {mode === 'login' ? 'Sign in' : mode === 'demo' ? 'Book my demo' : step === 0 ? 'Continue' : 'Create workspace'}
          </Button>
        </div>
      </form>

      <p className="mt-5 text-center text-xs text-muted">
        {mode === 'login' ? (
          <>New to Vetra? <button className="font-semibold text-brand hover:underline" onClick={() => switchMode('signup')}>Start a free trial</button></>
        ) : (
          <>Already have an account? <button className="font-semibold text-brand hover:underline" onClick={() => switchMode('login')}>Sign in</button></>
        )}
      </p>
      <p className="mt-4 flex items-center justify-center gap-1.5 border-t border-line pt-4 text-[11px] text-subtle">
        <ShieldCheck className="h-3.5 w-3.5 text-growth" /> SOC 2 Type II · GDPR · 256-bit encryption
      </p>
    </div>
  );
}
