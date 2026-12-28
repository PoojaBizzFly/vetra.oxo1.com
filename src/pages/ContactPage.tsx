import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { m as motion } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { CheckCircle2, ChevronDown, Loader2, Mail, MonitorPlay, PhoneCall, Users } from 'lucide-react';
import { PhoneField } from '../components/ui/PhoneField';
import { DEFAULT_COUNTRY, countryByCode, formatPhone, validateEmail, validateName, validatePhone } from '../lib/validation';
import { submitLead } from '../lib/leads';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import { ContactRoutingCanvas } from '../components/sections/ContactRoutingCanvas';
import { Button } from '../components/ui/Button';
import { useToast } from '../hooks/useToast';
import { useModals } from '../hooks/useModals';
import { usePageMeta } from '../hooks/usePageMeta';
import { cn } from '../lib/utils';
import { PageFaq } from '../components/sections/PageContent';
import { ContactBeforeReachOut, ContactHowWeWork } from '../components/sections/ContactSections';
import { PAGE_COPY } from '../data/pageContent';
import { pageStoryFor } from '../data/pageStories';
import { heroExtrasFor } from '../data/heroExtras';
import { TC } from '../lib/titleCase';
import { DemoScheduler, pickTz, scheduleInstant, scheduleSummary, whenIn, type Schedule } from '../components/sections/DemoScheduler';
import { IST_OPTION, IST_TZ, detectTz, tzForCountry, tzLabel, validateSchedule, type TzOption } from '../lib/timezones';

/** Topics for the required "Choose Topic" field. The routing cards further down select these by name. */
const TOPICS = ['General Inquiry', 'Sales & Pricing', 'Product Demo', 'Technical Support', 'Partnership', 'Billing', 'Security & Compliance', 'Other'] as const;
const DEMO_TOPIC = 'Product Demo';
/** Choosing "Other" reveals a required box for the visitor's own topic (sent as "Other: …"). */
const OTHER_TOPIC = 'Other';
const OTHER_MIN = 3;
const OTHER_MAX = 80;
const otherTopicError = (v: string): string | undefined => {
  const t = v.trim();
  if (!t) return v ? 'Your topic cannot be only spaces' : 'Please type your topic';
  if (t.length < OTHER_MIN) return `Please write at least ${OTHER_MIN} characters`;
  return undefined;
};

type Field = 'name' | 'email' | 'phone' | 'date' | 'time' | 'topic' | 'otherTopic' | 'message';
/** Form order: the pre-submit guard focuses the first invalid field in this order (date and time on /book-a-demo only). */
const FIELDS: Field[] = ['name', 'email', 'phone', 'date', 'time', 'topic', 'otherTopic', 'message'];
const EMPTY_SCHEDULE: Schedule = { tz: IST_OPTION, pickIn: 'local', date: '', time: '' };
const fieldId = (f: Field) => `contact-${f}`;
const EMPTY = { name: '', email: '', phone: '', country: DEFAULT_COUNTRY.code, company: '', topic: '', otherTopic: '', message: '' };

/* ---------- live rules ----------
   "Character" errors appear the moment an invalid character is typed, touched or not. Completeness errors
   (empty, too short, bad format) appear once the visitor leaves a field they have used, or submits, and then
   update live on every keystroke. Untouched empty fields stay clean. */
const NAME_CHARS = /[^\p{L}\p{M}\s.'’-]/u;
const nameCharError = (v: string) => (NAME_CHARS.test(v) ? 'Please enter letters only' : undefined);
const EMAIL_FORMAT = 'Please enter a valid email address, for example name@company.com';
const emailCharError = (v: string) => (/\s/.test(v.trim()) || /[^A-Za-z0-9._%+@\s-]/.test(v) || (v.match(/@/g)?.length ?? 0) > 1 ? EMAIL_FORMAT : undefined);
const MIN_MESSAGE = 10;
const messageError = (v: string): string | undefined => {
  const t = v.trim();
  if (!t) return v ? 'Your message cannot be only spaces' : 'Please enter a message';
  if (t.length < MIN_MESSAGE) return `Please write at least ${MIN_MESSAGE} characters (${t.length} so far)`;
  return undefined;
};

const inputBase = 'h-11 w-full rounded-xl border bg-bg/60 px-3.5 text-sm text-fg placeholder:text-subtle transition-colors focus:outline-none focus:ring-2';
const okCls = 'border-line focus:border-brand focus:ring-brand/30';
const badCls = 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/25 dark:border-rose-400 dark:focus:border-rose-400 dark:focus:ring-rose-400/25';
const inputCls = (invalid?: boolean) => cn(inputBase, invalid ? badCls : okCls);
const labelCls = 'mb-1.5 block text-xs font-semibold text-muted';

function FieldError({ id, children }: { id: string; children?: string }) {
  return <span id={id} aria-live="polite" className={cn('block text-xs font-medium text-rose-600 dark:text-rose-400', children && 'mt-1.5')}>{children}</span>;
}
const Req = () => <span className="text-rose-600 dark:text-rose-400" aria-hidden="true"> *</span>;

function InfoCard({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn('flat', className)}>
      <h2 className="text-base font-semibold text-fg"><TC>{title}</TC></h2>
      {children}
    </div>
  );
}

export default function ContactPage() {
  // /book-a-demo is this page with demo wording and the "Product Demo" topic chosen.
  const { pathname } = useLocation();
  const isDemo = pathname === '/book-a-demo';
  usePageMeta(
    isDemo ? 'Book a Demo: A Guided Walkthrough of Vozango' : 'Contact Us: Send a Message or Book a Demo',
    isDemo
      ? 'Book a personalised 30-minute demo of Vozango user behaviour analytics, session replay and workflow automation with a solutions engineer. We reply within one business day.'
      : 'Send the Activity Analytics team a message or book a personalised demo of user behaviour analytics, session replay and workflow automation. We reply within one business day.',
    { keywords: ['book analytics demo', 'contact activity analytics', 'analytics demo request', 'vozango contact'] },
  );
  const { toast } = useToast();
  const { openLead } = useModals();
  const initial = { ...EMPTY, topic: isDemo ? DEMO_TOPIC : '' };
  const [form, setForm] = useState(initial);
  // /contact-us?topic=sales (the Custom plan's Contact Sales button) preselects that topic. Read after mount so prerendered HTML matches.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('topic')?.toLowerCase();
    const map: Record<string, (typeof TOPICS)[number]> = { sales: 'Sales & Pricing', demo: 'Product Demo', support: 'Technical Support', partnership: 'Partnership', billing: 'Billing', security: 'Security & Compliance' };
    if (q && map[q]) setForm((f) => (f.topic ? f : { ...f, topic: map[q] }));
  }, []);
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  /** A rejected keystroke in the number field (letters, symbols, spaces only), shown at once. */
  const [phoneCharError, setPhoneCharError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const contactStory = pageStoryFor('/contact-us');

  // Demo booking (/book-a-demo). The scheduler renders after mount only: its slots depend on the current time,
  // which the prerendered HTML cannot know. The clock ticks every 30 s so passed slots drop off while the page is open.
  const [schedule, setSchedule] = useState<Schedule>(EMPTY_SCHEDULE);
  const [tzChosen, setTzChosen] = useState(false);
  const [detected, setDetected] = useState<TzOption>();
  const [now, setNow] = useState(() => Date.now());
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
    const d = detectTz();
    setDetected(d);
    setSchedule((s) => ({ ...s, tz: d }));
    const t = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(t);
  }, []);
  // Until the visitor picks a zone themselves, choosing a phone country moves the zone to that country.
  const onPhoneCountry = (code: string) => {
    set('country', code);
    const z = tzForCountry(code);
    if (isDemo && !tzChosen && z) setSchedule((s) => (s.tz.code === code ? s : { ...s, tz: z, pickIn: z.tz === IST_TZ ? 'local' : s.pickIn }));
  };
  const onSchedule = (next: Schedule) => { if (next.tz.id !== schedule.tz.id) setTzChosen(true); setSchedule(next); };
  const sched = isDemo ? validateSchedule(schedule.date, schedule.time, pickTz(schedule), now) : {};
  const instant = isDemo ? scheduleInstant(schedule) : null;
  const expect = heroExtrasFor('/contact-us')?.points ?? [];

  const country = countryByCode(form.country);
  const set = <K extends keyof typeof EMPTY>(k: K, v: (typeof EMPTY)[K]) => setForm((p) => ({ ...p, [k]: v }));
  const touch = (f: Field) => setTouched((t) => (t[f] ? t : { ...t, [f]: true }));
  /** Leaving a field marks it touched only if it was used, so tabbing through empty fields shows no errors. */
  const blur = (f: Field, used: boolean) => { if (used) touch(f); };

  const fullErrors = (): Record<Field, string | undefined> => ({
    name: validateName(form.name),
    email: emailCharError(form.email) ?? validateEmail(form.email),
    phone: validatePhone(country, form.phone),
    topic: form.topic ? undefined : 'Please choose a topic',
    otherTopic: form.topic === OTHER_TOPIC ? otherTopicError(form.otherTopic) : undefined,
    message: messageError(form.message),
    date: sched.date,
    time: sched.date ? undefined : sched.time,
  });
  const full = fullErrors();
  const errors: Record<Field, string | undefined> = {
    name: nameCharError(form.name) ?? (touched.name ? full.name : undefined),
    email: emailCharError(form.email) ?? (touched.email ? full.email : undefined),
    phone: phoneCharError ?? (touched.phone ? full.phone : undefined),
    topic: touched.topic ? full.topic : undefined,
    otherTopic: (form.otherTopic && !form.otherTopic.trim() ? full.otherTopic : undefined) ?? (touched.otherTopic ? full.otherTopic : undefined),
    message: (form.message && !form.message.trim() ? full.message : undefined) ?? (touched.message ? full.message : undefined),
    // A past or invalid date or time shows at once; a missing one only after the field is used or on submit.
    date: schedule.date || touched.date ? full.date : undefined,
    time: schedule.time || touched.time ? full.time : undefined,
  };
  /** The topic as submitted and shown back: the visitor's own words when they chose "Other". */
  const topicLabel = form.topic === OTHER_TOPIC ? `${OTHER_TOPIC}: ${form.otherTopic.trim()}` : form.topic;
  const a11y = (f: Field) => ({ id: fieldId(f), 'aria-invalid': errors[f] ? true : undefined, 'aria-describedby': errors[f] ? `${fieldId(f)}-error` : undefined, 'aria-required': true as const });

  const reset = () => { setDone(false); setForm(initial); setTouched({}); setPhoneCharError(undefined); setSchedule((s) => ({ ...EMPTY_SCHEDULE, tz: s.tz })); };

  const goToForm = () => {
    const el = document.getElementById('contact-form');
    el?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  };
  const selectRoutingTopic = (nextTopic: string) => { setDone(false); set('topic', nextTopic); touch('topic'); goToForm(); };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    // Pre-submit guard: every required field is checked; all problems show at once and the first one gets focus.
    setTouched({ name: true, email: true, phone: true, topic: true, otherTopic: true, message: true, date: true, time: true });
    setPhoneCharError(undefined);
    const first = FIELDS.find((f) => full[f]);
    if (first) {
      requestAnimationFrame(() => {
        const el = document.getElementById(fieldId(first));
        el?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
        el?.focus({ preventScroll: true });
      });
      return;
    }
    setLoading(true);
    try {
      // Demo bookings carry the slot in both clocks: the visitor's zone and India (IST), plus the exact UTC instant.
      const booking = isDemo && instant != null ? {
        preferredSlot: scheduleSummary(instant, schedule.tz),
        visitorTime: whenIn(instant, schedule.tz.tz),
        visitorTimeZone: `${tzLabel(schedule.tz)} (${schedule.tz.tz})`,
        istTime: whenIn(instant, IST_TZ),
        slotUtc: new Date(instant).toISOString(),
      } : {};
      await submitLead('contact', { topic: topicLabel, name: form.name.trim(), email: form.email.trim(), phone: formatPhone(country, form.phone), company: form.company.trim(), message: form.message.trim(), ...booking });
      setDone(true);
      toast({ kind: 'success', title: 'Message sent', description: 'Our team will reply within one business day.' });
    } catch {
      toast({ kind: 'error', title: 'Could not send your message', description: 'Please check your connection and try again.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* 1. The form comes first, directly under the header. */}
      <section id="contact-form" className="container-x scroll-mt-24 pb-6 pt-6 sm:pt-8">
        <div className="mx-auto max-w-4xl">
          <Breadcrumbs items={[{ label: isDemo ? 'Book a Demo' : 'Contact' }]} />
          <div className="mt-4">
            <h1 className="text-3xl font-bold tracking-tight text-fg sm:text-4xl">
              {isDemo ? <>Book a <span className="text-gradient">demo</span></> : <>Contact <span className="text-gradient">us</span></>}
            </h1>
            <p className="mt-2 max-w-2xl text-[15px] leading-7 text-muted">
              Send us a message and a real person on our team will reply within one business day.
            </p>
          </div>

          <div className="glass mt-6 p-5 sm:p-8">
            {done ? (
              <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="flex min-h-[380px] flex-col items-center justify-center text-center">
                <CheckCircle2 className="h-14 w-14 text-growth" />
                <h2 className="mt-4 text-2xl font-bold text-fg"><TC>Thanks, {form.name.trim().split(' ')[0]}!</TC></h2>
                <p className="mt-2 max-w-md text-muted">We received your “{topicLabel}” request and will reach out to {form.email} or call you on {formatPhone(country, form.phone)} shortly.</p>
                {isDemo && instant != null && (
                  <div className="mt-5 w-full max-w-md rounded-xl border border-brand/25 bg-brand/[0.06] p-4 text-start text-sm dark:border-indigo-400/25 dark:bg-indigo-500/10">
                    <p className="text-xs font-semibold uppercase tracking-wider text-subtle">Requested demo slot</p>
                    <p className="mt-1 font-semibold text-fg">{scheduleSummary(instant, schedule.tz)}</p>
                    <dl className="mt-3 grid gap-1 text-xs text-muted">
                      <div className="flex justify-between gap-3"><dt>{tzLabel(schedule.tz)}</dt><dd className="text-end text-fg">{whenIn(instant, schedule.tz.tz)}</dd></div>
                      {schedule.tz.tz !== IST_TZ && <div className="flex justify-between gap-3"><dt>India (IST)</dt><dd className="text-end text-fg">{whenIn(instant, IST_TZ)}</dd></div>}
                    </dl>
                  </div>
                )}
                <Button variant="secondary" className="mt-6" onClick={reset}>Send another message</Button>
              </motion.div>
            ) : (
              <form onSubmit={submit} noValidate className="space-y-5" aria-describedby="contact-required-note">
                <p id="contact-required-note" className="text-xs text-subtle">Fields marked <span className="text-rose-600 dark:text-rose-400">*</span> are required.</p>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor={fieldId('name')} className={labelCls}>Full name<Req /></label>
                    <input {...a11y('name')} className={inputCls(!!errors.name)} value={form.name} autoComplete="name" placeholder="e.g. Asha Patel"
                      onChange={(e) => set('name', e.target.value)} onBlur={() => blur('name', !!form.name)} />
                    <FieldError id={`${fieldId('name')}-error`}>{errors.name}</FieldError>
                  </div>
                  <div>
                    <label htmlFor={fieldId('email')} className={labelCls}>Work email<Req /></label>
                    <input {...a11y('email')} type="email" inputMode="email" className={inputCls(!!errors.email)} value={form.email} autoComplete="email" placeholder="name@company.com"
                      onChange={(e) => set('email', e.target.value)} onBlur={() => blur('email', !!form.email)} />
                    <FieldError id={`${fieldId('email')}-error`}>{errors.email}</FieldError>
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor={fieldId('phone')} className={labelCls}>Contact number<Req /></label>
                    <PhoneField
                      id={fieldId('phone')} country={form.country} value={form.phone} inputClassName={inputCls(false)}
                      onCountry={onPhoneCountry}
                      onChange={(d) => { set('phone', d); setPhoneCharError(undefined); }}
                      onInputError={(msg) => { if (msg) setPhoneCharError(msg); }}
                      onBlur={() => { blur('phone', !!form.phone || !!phoneCharError); setPhoneCharError(undefined); }}
                      invalid={!!errors.phone} errorId={`${fieldId('phone')}-error`}
                    />
                    <FieldError id={`${fieldId('phone')}-error`}>{errors.phone}</FieldError>
                  </div>
                  <div>
                    <label htmlFor="contact-company" className={labelCls}>Company <span className="font-normal text-subtle">(optional)</span></label>
                    <input id="contact-company" className={inputCls(false)} value={form.company} autoComplete="organization" placeholder="Your company"
                      onChange={(e) => set('company', e.target.value)} />
                  </div>
                </div>

                {isDemo && (mounted ? (
                  <DemoScheduler value={schedule} onChange={onSchedule} now={now} detected={detected}
                    errors={{ date: errors.date, time: errors.time }} onBlurField={(f) => blur(f, f === 'date' ? !!schedule.date : !!schedule.time)}
                    inputCls={inputCls} labelCls={labelCls} errorSlot={(id, msg) => <FieldError id={id}>{msg}</FieldError>} />
                ) : <div className="h-64 animate-pulse rounded-2xl border border-line bg-card-2/40" aria-hidden="true" />)}

                {/* Choose Topic sits directly above the message box. */}
                <div>
                  <label htmlFor={fieldId('topic')} className={labelCls}>Choose topic<Req /></label>
                  <div className="relative">
                    <select {...a11y('topic')} value={form.topic}
                      onChange={(e) => { set('topic', e.target.value); touch('topic'); }}
                      onBlur={() => blur('topic', !!form.topic)}
                      className={cn(inputCls(!!errors.topic), 'cursor-pointer appearance-none pe-10', !form.topic && 'text-subtle')}>
                      <option value="" disabled>Select a topic…</option>
                      {TOPICS.map((t) => <option key={t} value={t} className="text-fg">{t}</option>)}
                    </select>
                    <ChevronDown className="pointer-events-none absolute end-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" aria-hidden="true" />
                  </div>
                  <FieldError id={`${fieldId('topic')}-error`}>{errors.topic}</FieldError>
                  {form.topic === OTHER_TOPIC && (
                    <div className="mt-3">
                      <label htmlFor={fieldId('otherTopic')} className={labelCls}>Your topic<Req /></label>
                      <input {...a11y('otherTopic')} className={inputCls(!!errors.otherTopic)} value={form.otherTopic} maxLength={OTHER_MAX} autoComplete="off"
                        placeholder="e.g. Data migration from another tool"
                        onChange={(e) => set('otherTopic', e.target.value)} onBlur={() => blur('otherTopic', !!form.otherTopic)} />
                      <FieldError id={`${fieldId('otherTopic')}-error`}>{errors.otherTopic}</FieldError>
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex items-baseline justify-between gap-3">
                    <label htmlFor={fieldId('message')} className={labelCls}>Message<Req /></label>
                    <span className={cn('text-xs tabular-nums', form.message.trim().length >= MIN_MESSAGE ? 'text-subtle' : 'text-muted')} aria-hidden="true">
                      {form.message.trim().length}/{MIN_MESSAGE}+
                    </span>
                  </div>
                  <textarea {...a11y('message')} rows={5} className={cn(inputCls(!!errors.message), 'h-auto py-3')} value={form.message}
                    placeholder="Tell us what you need help with"
                    onChange={(e) => set('message', e.target.value)} onBlur={() => blur('message', !!form.message)} />
                  <FieldError id={`${fieldId('message')}-error`}>{errors.message}</FieldError>
                </div>

                <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={loading}>{loading && <Loader2 className="h-4 w-4 animate-spin" />}Send message</Button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* 2. Secondary contact details, all below the form. */}
      <section className="container-x mt-10 grid gap-5 lg:grid-cols-3" aria-label="Other ways to reach us">
        <InfoCard title="Request a demo or meeting">
          <p className="mt-1 text-sm text-muted">Choose the format that suits you and pick a preferred date and time.</p>
          <div className="mt-4 space-y-2">
            {([
              ['demo-call', PhoneCall, 'Request a demo call', '30-minute guided call with a solutions engineer'],
              ['meeting', Users, 'Request a meeting', 'Online or in person with sales and implementation'],
              ['app-demo', MonitorPlay, 'Request an application demo', 'Live walkthrough using your own use case'],
            ] as const).map(([kind, I, t, d]) => (
              <button key={kind} type="button" onClick={() => openLead(kind)} className="focus-ring group flex w-full items-center gap-4 rounded-xl px-2 py-2.5 text-start transition hover:bg-brand/5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand to-pulse text-white"><I className="h-5 w-5" /></span>
                <span><span className="block font-semibold text-fg group-hover:text-brand">{t}</span><span className="text-sm text-muted">{d}</span></span>
              </button>
            ))}
          </div>
        </InfoCard>
        <InfoCard title="Email us directly">
          <p className="mt-1 text-sm text-muted">Prefer email? Write to the right team and we will reply within one business day.</p>
          <ul className="mt-4 space-y-3 text-sm">
            {[['Sales', 'sales@vetra.oxo1.com'], ['Support', 'support@vetra.oxo1.com'], ['General', 'contact@vetra.oxo1.com']].map(([who, mail]) => (
              <li key={mail} className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line text-brand dark:text-indigo-300"><Mail className="h-4 w-4" /></span>
                <span className="min-w-0"><span className="block text-xs text-subtle">{who}</span><a href={`mailto:${mail}`} className="font-medium text-fg hover:text-brand hover:underline">{mail}</a></span>
              </li>
            ))}
          </ul>
        </InfoCard>
        <InfoCard title="What to expect">
          <ul className="mt-3 space-y-2.5 text-sm text-muted">
            {expect.map((p) => <li key={p} className="flex gap-2.5"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-growth" aria-hidden="true" />{p}</li>)}
          </ul>
        </InfoCard>
      </section>
      <div className="container-x mt-5">
        <ContactRoutingCanvas />
      </div>

      <ContactHowWeWork copy={PAGE_COPY.contact} />
      <PageFaq faqs={PAGE_COPY.contact.faqs} />
      {contactStory && (
        <ContactBeforeReachOut
          story={contactStory}
          selectedTopic={form.topic}
          onSelectTopic={selectRoutingTopic}
        />
      )}
    </>
  );
}
