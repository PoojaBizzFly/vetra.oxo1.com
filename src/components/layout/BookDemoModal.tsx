import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { AnimatePresence, m as motion } from 'framer-motion';
import { CalendarCheck2, CheckCircle2, ChevronDown, Loader2, X } from 'lucide-react';
import { useModals } from '../../hooks/useModals';
import { useToast } from '../../hooks/useToast';
import { DemoScheduler, pickTz, scheduleInstant, scheduleSummary, whenIn, type Schedule } from '../sections/DemoScheduler';
import { IST_OPTION, IST_TZ, detectTz, tzLabel, validateSchedule, type TzOption } from '../../lib/timezones';
import { validateEmail, validateName } from '../../lib/validation';
import { submitLead } from '../../lib/leads';
import { cn } from '../../lib/utils';
import { TC } from '../../lib/titleCase';

/** Path whose links open this pop-up instead of navigating (see the click handler below). */
export const BOOK_DEMO_PATH = '/book-a-demo';

const TEAM_SIZES = ['1–10', '11–50', '51–200', '201–1,000', '1,000+'];
const ROLES = ['Product', 'Engineering', 'Data & Analytics', 'Marketing & Growth', 'Operations', 'Founder / Executive', 'Other'];

type Field = 'name' | 'email' | 'company' | 'teamSize' | 'role' | 'customRole' | 'date' | 'time';
const ORDER: Field[] = ['date', 'time', 'name', 'email', 'company', 'teamSize', 'role', 'customRole'];
/** Choosing this role reveals a required box for the visitor's own role. */
const OTHER_ROLE = 'Other';
const CUSTOM_ROLE_MAX = 60;
const FIELD_ID: Record<Field, string> = {
  date: 'contact-date', time: 'contact-time', name: 'demo-name', email: 'demo-email', company: 'demo-company', teamSize: 'demo-team', role: 'demo-role', customRole: 'demo-custom-role',
};
const EMPTY = { name: '', email: '', company: '', teamSize: '', role: '', customRole: '', notes: '' };
const EMPTY_SCHEDULE: Schedule = { tz: IST_OPTION, pickIn: 'local', date: '', time: '' };

const inputBase = 'h-11 w-full rounded-xl border bg-bg/60 px-3.5 text-sm text-fg placeholder:text-subtle transition-colors focus:outline-none focus:ring-2';
const inputCls = (invalid?: boolean) => cn(inputBase, invalid
  ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/25 dark:border-rose-400 dark:focus:ring-rose-400/25'
  : 'border-line focus:border-brand focus:ring-brand/30');
const labelCls = 'mb-1.5 block text-xs font-semibold text-muted';
const Req = () => <span className="text-rose-600 dark:text-rose-400" aria-hidden="true"> *</span>;
const ErrorText = ({ id, children }: { id: string; children?: string }) => (
  <span id={id} aria-live="polite" className={cn('block text-xs font-medium text-rose-600 dark:text-rose-400', children && 'mt-1.5')}>{children}</span>
);

function Labeled({ field, label, children, className }: { field: Field; label: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label htmlFor={FIELD_ID[field]} className={labelCls}>{label}<Req /></label>
      {children}
    </div>
  );
}

/**
 * Book a Demo pop-up, available on every page. Any same-site link to /book-a-demo (header, heroes, CTAs,
 * pricing cards, footers, search results, chat answers) opens it in place instead of navigating, and a
 * direct visit to /book-a-demo shows the home page with it open (routes.tsx). Flow: date & time with
 * time-zone detection and IST conversion (DemoScheduler) → attendee details with live validation →
 * confirmation with the booked slot in both clocks.
 */
export function BookDemoModal() {
  const { demoOpen, openDemo, closeDemo } = useModals();
  const { toast } = useToast();
  const [form, setForm] = useState(EMPTY);
  const [schedule, setSchedule] = useState<Schedule>(EMPTY_SCHEDULE);
  const [detected, setDetected] = useState<TzOption>();
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [now, setNow] = useState(() => Date.now());
  const [loading, setLoading] = useState(false);
  const [booked, setBooked] = useState<number | null>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  // Every same-site link to /book-a-demo opens the pop-up. Capture phase, so it runs before the router's
  // own click handling; modified clicks (new tab / window) keep their normal behaviour.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a || (a.target && a.target !== '_self')) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname.replace(/\/+$/, '') !== BOOK_DEMO_PATH) return;
      e.preventDefault();
      lastFocus.current = a;
      openDemo();
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [openDemo]);

  // Fresh form, detected time zone and a ticking clock (passed slots drop off) while open; Escape closes.
  useEffect(() => {
    if (!demoOpen) return;
    if (!lastFocus.current) lastFocus.current = document.activeElement as HTMLElement | null;
    const d = detectTz();
    setDetected(d);
    setForm(EMPTY); setTouched({}); setBooked(null); setLoading(false);
    setSchedule({ ...EMPTY_SCHEDULE, tz: d });
    setNow(Date.now());
    const tick = window.setInterval(() => setNow(Date.now()), 30_000);
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closeDemo(); };
    window.addEventListener('keydown', onKey);
    requestAnimationFrame(() => closeRef.current?.focus());
    return () => {
      window.clearInterval(tick);
      window.removeEventListener('keydown', onKey);
      lastFocus.current?.focus?.();
      lastFocus.current = null;
    };
  }, [demoOpen, closeDemo]);

  const sched = validateSchedule(schedule.date, schedule.time, pickTz(schedule), now);
  const full: Record<Field, string | undefined> = {
    name: validateName(form.name),
    email: validateEmail(form.email),
    company: form.company.trim().length >= 2 ? undefined : form.company.trim() ? 'Please enter at least 2 characters' : 'Please enter your company name',
    teamSize: form.teamSize ? undefined : 'Please choose your team size',
    role: form.role ? undefined : 'Please choose your role',
    customRole: form.role !== OTHER_ROLE ? undefined
      : !form.customRole.trim() ? (form.customRole ? 'Your role cannot be only spaces' : 'Please enter your role')
        : form.customRole.trim().length < 2 ? 'Please enter at least 2 characters' : undefined,
    date: sched.date,
    time: sched.date ? undefined : sched.time,
  };
  // Errors show once a field has been used (and update live as the visitor types), or after submit.
  const errors: Record<Field, string | undefined> = {
    ...(Object.fromEntries((Object.keys(full) as Field[]).map((f) => [f, touched[f] ? full[f] : undefined])) as Record<Field, string | undefined>),
    date: schedule.date || touched.date ? full.date : undefined,
    time: schedule.time || touched.time ? full.time : undefined,
  };
  const touch = (f: Field) => setTouched((t) => (t[f] ? t : { ...t, [f]: true }));
  const set = (k: keyof typeof EMPTY, v: string) => setForm((p) => ({ ...p, [k]: v }));
  const customRoleRef = useRef<HTMLInputElement>(null);
  /** Picking a role: "Other" focuses the custom role box; any other role hides and clears it. */
  const pick = (f: 'teamSize' | 'role', v: string) => {
    if (f !== 'role') return set(f, v);
    setForm((p) => ({ ...p, role: v, customRole: v === OTHER_ROLE ? p.customRole : '' }));
    if (v === OTHER_ROLE) requestAnimationFrame(() => customRoleRef.current?.focus());
    else setTouched((t) => ({ ...t, customRole: false }));
  };
  const a11y = (f: Field) => ({
    id: FIELD_ID[f], 'aria-required': true as const, 'aria-invalid': errors[f] ? true : undefined,
    'aria-describedby': errors[f] ? `${FIELD_ID[f]}-error` : undefined,
  });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched({ name: true, email: true, company: true, teamSize: true, role: true, customRole: true, date: true, time: true });
    const first = ORDER.find((f) => full[f]);
    const ms = scheduleInstant(schedule);
    if (first || ms == null) {
      requestAnimationFrame(() => {
        const el = document.getElementById(FIELD_ID[first ?? 'date']);
        el?.scrollIntoView({ block: 'center', behavior: 'smooth' });
        el?.focus({ preventScroll: true });
      });
      return;
    }
    setLoading(true);
    try {
      await submitLead('demo-call', {
        // "Other" is never sent on its own: the typed role goes in `role`, and also in `customRole`.
        name: form.name.trim(), email: form.email.trim(), company: form.company.trim(), teamSize: form.teamSize,
        role: form.role === OTHER_ROLE ? form.customRole.trim() : form.role,
        customRole: form.role === OTHER_ROLE ? form.customRole.trim() : undefined,
        message: form.notes.trim() || undefined,
        preferredSlot: scheduleSummary(ms, schedule.tz),
        visitorTime: whenIn(ms, schedule.tz.tz),
        visitorTimeZone: `${tzLabel(schedule.tz)} (${schedule.tz.tz})`,
        istTime: whenIn(ms, IST_TZ),
        slotUtc: new Date(ms).toISOString(),
      });
      setBooked(ms);
    } catch {
      toast({ kind: 'error', title: 'Could not book your demo', description: 'Please check your connection and try again.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {demoOpen && (
        <motion.div key="book-demo" className="fixed inset-0 z-[96] flex items-end justify-center sm:items-center sm:p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="fixed inset-0 bg-slate-900/45 backdrop-blur-md dark:bg-[#030512]/75" onClick={closeDemo} aria-hidden="true" />
          <motion.div
            role="dialog" aria-modal="true" aria-labelledby="book-demo-title" aria-describedby="book-demo-desc"
            initial={{ opacity: 0, y: 40, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 40, scale: 0.98 }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            className="scrollbar-thin relative max-h-[94dvh] w-full overflow-y-auto rounded-t-3xl border border-line bg-card shadow-2xl shadow-black/30 sm:max-w-3xl sm:rounded-3xl"
            data-lenis-prevent
          >
            <button ref={closeRef} type="button" onClick={closeDemo} aria-label="Close"
              className="focus-ring absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-line bg-card text-subtle transition hover:rotate-90 hover:text-fg">
              <X className="h-4 w-4" />
            </button>

            {booked != null ? (
              <div className="px-6 py-10 text-center sm:px-10">
                <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-500" aria-hidden="true" />
                <h2 id="book-demo-title" className="mt-4 text-2xl font-bold text-fg"><TC>Your demo is booked</TC></h2>
                <p id="book-demo-desc" className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
                  Thanks, {form.name.trim().split(' ')[0]}! A calendar invite is on its way to <span className="font-semibold text-fg">{form.email.trim()}</span>.
                </p>
                <dl className="mx-auto mt-6 grid max-w-md gap-2 rounded-2xl border border-brand/25 bg-brand/[0.06] p-4 text-start text-sm dark:border-indigo-400/25 dark:bg-indigo-500/10">
                  <div className="flex justify-between gap-3"><dt className="text-muted">Your time · {tzLabel(schedule.tz)}</dt><dd className="text-end font-semibold text-fg">{whenIn(booked, schedule.tz.tz)}</dd></div>
                  {schedule.tz.tz !== IST_TZ && <div className="flex justify-between gap-3"><dt className="text-muted">Our team · India (IST)</dt><dd className="text-end font-semibold text-fg">{whenIn(booked, IST_TZ)}</dd></div>}
                  <div className="flex justify-between gap-3"><dt className="text-muted">Length</dt><dd className="text-end font-semibold text-fg">30 minutes · video call</dd></div>
                </dl>
                <button type="button" onClick={closeDemo} className="focus-ring mt-7 inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-brand to-cobalt px-8 text-sm font-semibold text-white shadow-lg shadow-brand/25 transition hover:brightness-110">
                  Done
                </button>
              </div>
            ) : (
              <div className="p-5 sm:p-8">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/15 text-brand ring-1 ring-brand/30 dark:text-indigo-300"><CalendarCheck2 className="h-5 w-5" aria-hidden="true" /></span>
                <h2 id="book-demo-title" className="mt-4 pr-10 text-2xl font-bold tracking-tight text-fg"><TC>Book a demo</TC></h2>
                <p id="book-demo-desc" className="mt-1.5 text-sm leading-relaxed text-muted">
                  A 30-minute walkthrough of Vozango with a solutions engineer. Pick a time in your own time zone; we show it in India time (IST) too.
                </p>

                <form onSubmit={submit} noValidate className="mt-6 space-y-5">
                  <DemoScheduler
                    value={schedule} onChange={setSchedule} now={now} detected={detected}
                    errors={{ date: errors.date, time: errors.time }}
                    onBlurField={(f) => { if (f === 'date' ? schedule.date : schedule.time) touch(f); }}
                    inputCls={inputCls} labelCls={labelCls} errorSlot={(id, msg) => <ErrorText id={id}>{msg}</ErrorText>}
                  />

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Labeled field="name" label="Full name">
                      <input {...a11y('name')} className={inputCls(!!errors.name)} value={form.name} autoComplete="name" placeholder="e.g. Asha Patel"
                        onChange={(e) => set('name', e.target.value)} onBlur={() => form.name && touch('name')} />
                      <ErrorText id="demo-name-error">{errors.name}</ErrorText>
                    </Labeled>
                    <Labeled field="email" label="Work email">
                      <input {...a11y('email')} type="email" inputMode="email" className={inputCls(!!errors.email)} value={form.email} autoComplete="email" placeholder="name@company.com"
                        onChange={(e) => set('email', e.target.value)} onBlur={() => form.email && touch('email')} />
                      <ErrorText id="demo-email-error">{errors.email}</ErrorText>
                    </Labeled>
                    <Labeled field="company" label="Company name" className="sm:col-span-2">
                      <input {...a11y('company')} className={inputCls(!!errors.company)} value={form.company} autoComplete="organization" placeholder="Your company"
                        onChange={(e) => set('company', e.target.value)} onBlur={() => form.company && touch('company')} />
                      <ErrorText id="demo-company-error">{errors.company}</ErrorText>
                    </Labeled>
                    {([['teamSize', 'Team size', TEAM_SIZES, 'Select team size…'], ['role', 'Your role', ROLES, 'Select your role…']] as const).map(([f, label, opts, ph]) => (
                      <Labeled key={f} field={f} label={label}>
                        <div className="relative">
                          <select {...a11y(f)} value={form[f]} onChange={(e) => { pick(f, e.target.value); touch(f); }} onBlur={() => form[f] && touch(f)}
                            className={cn(inputCls(!!errors[f]), 'cursor-pointer appearance-none pe-10', !form[f] && 'text-subtle')}>
                            <option value="" disabled>{ph}</option>
                            {opts.map((o) => <option key={o} value={o} className="text-fg">{o}</option>)}
                          </select>
                          <ChevronDown className="pointer-events-none absolute end-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" aria-hidden="true" />
                        </div>
                        <ErrorText id={`${FIELD_ID[f]}-error`}>{errors[f]}</ErrorText>
                        {f === 'role' && form.role === OTHER_ROLE && (
                          <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.18 }} className="mt-3">
                            <label htmlFor={FIELD_ID.customRole} className="sr-only">Your role</label>
                            <input {...a11y('customRole')} ref={customRoleRef} className={inputCls(!!errors.customRole)} value={form.customRole} maxLength={CUSTOM_ROLE_MAX}
                              autoComplete="organization-title" placeholder="Enter your role (e.g., DevOps Lead, Growth Manager)"
                              onChange={(e) => set('customRole', e.target.value)} onBlur={() => form.customRole && touch('customRole')} />
                            <ErrorText id={`${FIELD_ID.customRole}-error`}>{errors.customRole}</ErrorText>
                          </motion.div>
                        )}
                      </Labeled>
                    ))}
                    <div className="sm:col-span-2">
                      <label htmlFor="demo-notes" className={labelCls}>Notes or goals <span className="font-normal text-subtle">(optional)</span></label>
                      <textarea id="demo-notes" rows={3} maxLength={1000} className={cn(inputCls(false), 'h-auto py-3')} value={form.notes}
                        placeholder="What would you like to see? e.g. funnels for our onboarding flow" onChange={(e) => set('notes', e.target.value)} />
                    </div>
                  </div>

                  <button type="submit" disabled={loading}
                    className="focus-ring inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand to-cobalt px-6 text-sm font-semibold text-white shadow-lg shadow-brand/25 transition hover:brightness-110 disabled:opacity-70">
                    {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}Book my demo
                  </button>
                  <p className="text-center text-xs text-subtle">Fields marked <span className="text-rose-600 dark:text-rose-400">*</span> are required. We use your details only to arrange this demo. See our <a href="/legal/privacy" className="underline hover:text-fg">privacy policy</a>.</p>
                </form>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
