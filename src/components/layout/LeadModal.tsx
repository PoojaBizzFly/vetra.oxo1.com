import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { AnimatePresence, m as motion } from 'framer-motion';
import { Briefcase, CalendarClock, CheckCircle2, Loader2, MonitorPlay, PhoneCall, X } from 'lucide-react';
import { useModals, type LeadKind } from '../../hooks/useModals';
import { useToast } from '../../hooks/useToast';
import { PhoneField } from '../ui/PhoneField';
import { DEFAULT_COUNTRY, countryByCode, formatPhone, validateEmail, validateName, validatePhone, validateUrl } from '../../lib/validation';
import { submitLead } from '../../lib/leads';
import { cn } from '../../lib/utils';
import { TC } from '../../lib/titleCase';

const KINDS: Record<LeadKind, { title: string; intro: string; icon: typeof PhoneCall; cta: string; done: string }> = {
  'demo-call': { title: 'Request a demo call', intro: 'A solutions engineer will call you at your preferred time and walk through the platform for your use case.', icon: PhoneCall, cta: 'Request demo call', done: 'We will call you at the time you chose. A confirmation is on its way to your inbox.' },
  meeting: { title: 'Request a meeting', intro: 'Book a video meeting with our sales, solutions or partnerships team to discuss your requirements.', icon: CalendarClock, cta: 'Request meeting', done: 'Thanks! We will send a calendar invite for your preferred slot within one business day.' },
  'app-demo': { title: 'Request an application demo', intro: 'See the Activity Analytics application running on a workspace configured for your industry and platforms.', icon: MonitorPlay, cta: 'Request application demo', done: 'Your application demo request is in. We will email you a link to a workspace set up for your use case.' },
  career: { title: 'Apply to join us', intro: 'Tell us about yourself and share a link to your CV or LinkedIn profile. Our talent team replies to every application.', icon: Briefcase, cta: 'Submit application', done: 'Thank you for applying! Our talent team will review your profile and reply within five business days.' },
};

const SLOTS = ['10:00 AM – 11:00 AM IST', '11:00 AM – 12:00 PM IST', '12:00 PM – 1:00 PM IST', '2:00 PM – 3:00 PM IST', '3:00 PM – 4:00 PM IST', '4:00 PM – 5:00 PM IST', '5:00 PM – 6:00 PM IST'];
const EXPERIENCE = ['0–1 years', '1–3 years', '3–5 years', '5–8 years', '8+ years'];
const inputCls = 'h-11 w-full rounded-xl border border-line bg-bg/60 px-3.5 text-sm text-fg placeholder:text-subtle focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30';
const today = () => new Date().toISOString().slice(0, 10);

function Field({ id, label, error, children, className }: { id: string; label: string; error?: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-xs font-medium text-muted">{label}</label>
      {children}
      {error && <p id={`${id}-err`} className="mt-1 text-xs text-rose-500" role="alert">{error}</p>}
    </div>
  );
}

const empty = { name: '', email: '', phone: '', country: DEFAULT_COUNTRY.code, company: '', date: '', slot: SLOTS[0], role: '', experience: EXPERIENCE[1], link: '', message: '' };

/** Pop-up form for demo calls, meetings, application demos and job applications. */
export function LeadModal() {
  const { lead, closeLead } = useModals();
  const { toast } = useToast();
  const [f, setF] = useState(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!lead) return;
    setF({ ...empty, role: lead.role ?? '' });
    setErrors({}); setDone(false); setLoading(false);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeLead();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lead, closeLead]);

  if (!lead) return <AnimatePresence />;
  const k = KINDS[lead.kind];
  const isCareer = lead.kind === 'career';
  const set = (key: keyof typeof empty) => (e: { target: { value: string } }) => setF((p) => ({ ...p, [key]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const er: Record<string, string | undefined> = {
      name: validateName(f.name),
      email: validateEmail(f.email),
      phone: validatePhone(countryByCode(f.country), f.phone),
    };
    if (isCareer) {
      if (!f.role.trim()) er.role = 'Please tell us which role you are applying for';
      er.link = validateUrl(f.link);
    } else {
      if (f.company.trim().length < 2) er.company = 'Please enter your company name';
      if (!f.date) er.date = 'Please choose a preferred date';
      else if (f.date < today()) er.date = 'Please choose today or a future date';
    }
    const clean = Object.fromEntries(Object.entries(er).filter(([, v]) => v)) as Record<string, string>;
    setErrors(clean);
    if (Object.keys(clean).length) return;
    setLoading(true);
    try {
      await submitLead(lead.kind, {
        name: f.name.trim(), email: f.email.trim(), phone: formatPhone(countryByCode(f.country), f.phone),
        ...(isCareer ? { role: f.role, experience: f.experience, link: f.link } : { company: f.company, preferredDate: f.date, preferredSlot: f.slot }),
        message: f.message,
      });
      setDone(true);
    } catch {
      toast({ kind: 'error', title: 'Could not send your request', description: 'Please try again, or email support@vetra.oxo1.com.' });
    } finally {
      setLoading(false);
    }
  };

  const err = (key: string) => errors[key];
  const aria = (key: string) => ({ 'aria-invalid': err(key) ? true : undefined, 'aria-describedby': err(key) ? `lead-${key}-err` : undefined });

  return (
    <AnimatePresence>
      <motion.div key={lead.kind} className="fixed inset-0 z-[96] flex items-end justify-center sm:items-center sm:p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
        <div className="fixed inset-0 bg-[#030512]/75 backdrop-blur-md" onClick={closeLead} />
        <motion.div role="dialog" aria-modal="true" aria-labelledby="lead-title"
          initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 50 }} transition={{ type: 'spring', damping: 28, stiffness: 300 }}
          className="scrollbar-thin relative max-h-[94dvh] w-full overflow-y-auto rounded-t-3xl border border-line bg-card p-5 shadow-2xl shadow-black/40 sm:max-w-xl sm:rounded-3xl sm:p-8" data-lenis-prevent>
          <button onClick={closeLead} className="focus-ring absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-line text-subtle transition hover:rotate-90 hover:text-fg" aria-label="Close">
            <X className="h-4 w-4" />
          </button>

          {done ? (
            <div className="py-6 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
              <h2 id="lead-title" className="mt-4 text-xl font-bold text-fg"><TC>Request received</TC></h2>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">{k.done}</p>
              <button onClick={closeLead} className="focus-ring mt-6 rounded-xl bg-gradient-to-r from-brand to-cobalt px-5 py-2.5 text-sm font-semibold text-white">Close</button>
            </div>
          ) : (
            <>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/15 text-brand ring-1 ring-brand/30 dark:text-blue-300"><k.icon className="h-5 w-5" /></span>
              <h2 id="lead-title" className="mt-4 text-2xl font-bold tracking-tight text-fg"><TC>{k.title}</TC></h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{k.intro}</p>

              <form onSubmit={submit} noValidate className="mt-6 grid gap-4 sm:grid-cols-2">
                <Field id="lead-name" label="Full name" error={err('name')}>
                  <input id="lead-name" className={inputCls} value={f.name} onChange={set('name')} autoComplete="name" {...aria('name')} />
                </Field>
                <Field id="lead-email" label={isCareer ? 'Email' : 'Work email'} error={err('email')}>
                  <input id="lead-email" type="email" className={inputCls} value={f.email} onChange={set('email')} autoComplete="email" {...aria('email')} />
                </Field>
                <Field id="lead-phone" label="Contact number" error={err('phone')} className="sm:col-span-2">
                  <PhoneField id="lead-phone" country={f.country} value={f.phone} onCountry={(c) => setF((p) => ({ ...p, country: c }))} onChange={(d) => setF((p) => ({ ...p, phone: d }))} invalid={Boolean(err('phone'))} inputClassName={inputCls} />
                </Field>

                {isCareer ? (
                  <>
                    <Field id="lead-role" label="Role you are applying for" error={err('role')}>
                      <input id="lead-role" className={inputCls} value={f.role} onChange={set('role')} {...aria('role')} />
                    </Field>
                    <Field id="lead-exp" label="Experience">
                      <select id="lead-exp" className={inputCls} value={f.experience} onChange={set('experience')}>{EXPERIENCE.map((x) => <option key={x}>{x}</option>)}</select>
                    </Field>
                    <Field id="lead-link" label="Link to your CV or LinkedIn profile" error={err('link')} className="sm:col-span-2">
                      <input id="lead-link" type="url" className={inputCls} value={f.link} onChange={set('link')} {...aria('link')} />
                    </Field>
                  </>
                ) : (
                  <>
                    <Field id="lead-company" label="Company" error={err('company')} className="sm:col-span-2">
                      <input id="lead-company" className={inputCls} value={f.company} onChange={set('company')} autoComplete="organization" {...aria('company')} />
                    </Field>
                    <Field id="lead-date" label="Preferred date" error={err('date')}>
                      <input id="lead-date" type="date" min={today()} className={inputCls} value={f.date} onChange={set('date')} {...aria('date')} />
                    </Field>
                    <Field id="lead-slot" label="Preferred time">
                      <select id="lead-slot" className={inputCls} value={f.slot} onChange={set('slot')}>{SLOTS.map((x) => <option key={x}>{x}</option>)}</select>
                    </Field>
                  </>
                )}

                <Field id="lead-msg" label={isCareer ? 'Why would you like to join us? (optional)' : 'What would you like to cover? (optional)'} className="sm:col-span-2">
                  <textarea id="lead-msg" rows={3} className={cn(inputCls, 'h-auto py-3')} value={f.message} onChange={set('message')} />
                </Field>

                <button type="submit" disabled={loading} className="focus-ring inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand to-cobalt px-6 text-sm font-semibold text-white shadow-lg shadow-brand/25 transition hover:brightness-110 disabled:opacity-70 sm:col-span-2">
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}{k.cta}
                </button>
                <p className="text-center text-xs text-subtle sm:col-span-2">We use your details only to respond to this request. See our <a href="/legal/privacy" className="underline hover:text-fg">privacy policy</a>.</p>
              </form>
            </>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
