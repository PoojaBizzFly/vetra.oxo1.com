import { useState, type FormEvent } from 'react';
import { m as motion } from 'framer-motion';
import { BookOpen, CheckCircle2, Clock, Headphones, Loader2, Mail, MonitorPlay, Phone, PhoneCall, Users } from 'lucide-react';
import { PhoneField } from '../components/ui/PhoneField';
import { DEFAULT_COUNTRY, countryByCode, formatPhone, validateEmail, validateName, validatePhone } from '../lib/validation';
import { submitLead } from '../lib/leads';
import { PageHero } from '../components/sections/PageHero';
import { Button } from '../components/ui/Button';
import { useToast } from '../hooks/useToast';
import { useModals } from '../hooks/useModals';
import { usePageMeta } from '../hooks/usePageMeta';
import { cn } from '../lib/utils';
import { PageContent } from '../components/sections/PageContent';
import { PAGE_COPY } from '../data/pageContent';
import { SmartImage } from '../components/ui/Media';
import { IMAGES } from '../data/media';

const TOPICS = ['Book a demo', 'Sales & pricing', 'Technical support', 'Partnerships', 'Security review'];
const PHONES = [
  { label: 'Sales & general enquiries', number: '+91 20 4855 9210', tel: '+912048559210', note: 'Mon–Fri · 9:00 AM – 7:00 PM IST' },
  { label: 'Customer support & urgent issues', number: '+91 98230 74512', tel: '+919823074512', note: '24×7 for Severity 1 on paid plans' },
];
const inputCls = 'h-11 w-full rounded-xl border border-line bg-bg/60 px-3.5 text-sm text-fg placeholder:text-subtle focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30';

export default function ContactPage() {
  usePageMeta('Contact Us — Phone, Email & Book a Demo', 'Call +91 20 4855 9210, email support@vetra.oxo1.com or book a personalised demo of Activity Analytics: user behaviour analytics, session replay and workflow automation.', { keywords: ['book analytics demo', 'contact activity analytics', 'analytics support phone number', 'vetra contact number'] });
  const { toast } = useToast();
  const { openLead } = useModals();
  const [topic, setTopic] = useState(TOPICS[0]);
  const [form, setForm] = useState({ name: '', email: '', phone: '', country: DEFAULT_COUNTRY.code, company: '', message: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const country = countryByCode(form.country);
    const er: Record<string, string | undefined> = {
      name: validateName(form.name),
      email: validateEmail(form.email),
      phone: validatePhone(country, form.phone),
      message: form.message.trim().length < 10 ? 'Tell us a little more (10+ characters)' : undefined,
    };
    const clean = Object.fromEntries(Object.entries(er).filter(([, v]) => v)) as Record<string, string>;
    setErrors(clean);
    if (Object.keys(clean).length) return;
    setLoading(true);
    try {
      await submitLead('contact', { topic, name: form.name.trim(), email: form.email.trim(), phone: formatPhone(country, form.phone), company: form.company.trim(), message: form.message.trim() });
      setDone(true);
      toast({ kind: 'success', title: 'Message sent', description: 'Our team will reply within one business day.' });
    } catch {
      toast({ kind: 'error', title: 'Could not send your message', description: 'Please try again, or call +91 20 4855 9210.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PageHero crumbs={[{ label: 'Contact' }]} eyebrow="We reply within 1 business day" title={<>Let’s <span className="text-gradient">talk</span></>}
        subtitle="Call us, email us or send a message below. Whether you want a tailored demo, need help with an integration or are running a security review, a real person on our team will respond." />

      <section className="container-x mb-8" aria-labelledby="call-us">
        <div className="relative overflow-hidden rounded-2xl border border-blue-500/30 bg-gradient-to-br from-[#0b132b] via-[#0e1d4a] to-[#1d4ed8] p-6 text-white shadow-xl shadow-blue-900/20 sm:p-8">
          <div className="grid-bg pointer-events-none absolute inset-0 opacity-30" aria-hidden="true" />
          <div className="relative grid gap-6 lg:grid-cols-[1fr_1.6fr] lg:items-center">
            <div>
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-blue-200"><PhoneCall className="h-4 w-4" /> Call us directly</p>
              <h2 id="call-us" className="mt-2 text-2xl font-bold sm:text-3xl">Speak to our team now</h2>
              <p className="mt-2 text-sm leading-7 text-blue-100/90">Our India-based team answers calls in English and Hindi. Tap a number on mobile to call instantly.</p>
              <p className="mt-3 flex items-center gap-2 text-sm text-blue-100"><Clock className="h-4 w-4" /> Monday – Friday, 9:00 AM – 7:00 PM IST</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {PHONES.map((p) => (
                <a key={p.tel} href={`tel:${p.tel}`} className="focus-ring group flex items-start gap-4 rounded-xl border border-white/15 bg-white/10 p-5 backdrop-blur transition hover:border-white/40 hover:bg-white/15">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-blue-700 shadow-lg"><Phone className="h-5 w-5" /></span>
                  <span className="min-w-0">
                    <span className="block text-xs font-medium text-blue-200">{p.label}</span>
                    <span className="mt-0.5 block font-mono text-lg font-bold tracking-tight sm:text-xl">{p.number}</span>
                    <span className="mt-1 block text-xs text-blue-100/80">{p.note}</span>
                  </span>
                </a>
              ))}
              <a href="mailto:support@vetra.oxo1.com" className="focus-ring flex items-center gap-4 rounded-xl border border-white/15 bg-white/10 p-5 backdrop-blur transition hover:border-white/40 hover:bg-white/15 sm:col-span-2">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-blue-700 shadow-lg"><Mail className="h-5 w-5" /></span>
                <span><span className="block text-xs font-medium text-blue-200">Direct support email</span><span className="block font-semibold sm:text-lg">support@vetra.oxo1.com</span><span className="block text-xs text-blue-100/80">Acknowledged within 4 business hours</span></span>
              </a>
            </div>
          </div>
        </div>
      </section>
      <section className="container-x grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div className="glass p-6 sm:p-8">
          {done ? (
            <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="flex min-h-[380px] flex-col items-center justify-center text-center">
              <CheckCircle2 className="h-14 w-14 text-growth" />
              <h2 className="mt-4 text-2xl font-bold text-fg">Thanks, {form.name.split(' ')[0]}!</h2>
              <p className="mt-2 max-w-sm text-muted">We received your “{topic}” request and will reach out to {form.email} or call you on {formatPhone(countryByCode(form.country), form.phone)} shortly.</p>
              <Button variant="secondary" className="mt-6" onClick={() => { setDone(false); setForm({ name: '', email: '', phone: '', country: DEFAULT_COUNTRY.code, company: '', message: '' }); }}>Send another message</Button>
            </motion.div>
          ) : (
            <form onSubmit={submit} noValidate className="space-y-4">
              <fieldset>
                <legend className="mb-2 text-xs font-medium text-muted">What can we help with?</legend>
                <div className="flex flex-wrap gap-2">
                  {TOPICS.map((t) => (
                    <button type="button" key={t} onClick={() => setTopic(t)} aria-pressed={topic === t}
                      className={cn('rounded-full border px-3 py-1.5 text-xs font-medium transition', topic === t ? 'border-brand bg-brand/10 text-fg' : 'border-line text-muted hover:text-fg')}>{t}</button>
                  ))}
                </div>
              </fieldset>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block"><span className="mb-1.5 block text-xs font-medium text-muted">Full name</span>
                  <input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="name" aria-invalid={!!errors.name} />
                  {errors.name && <span className="mt-1 block text-xs text-rose-500">{errors.name}</span>}
                </label>
                <label className="block"><span className="mb-1.5 block text-xs font-medium text-muted">Work email</span>
                  <input className={inputCls} type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="email" />
                  {errors.email && <span className="mt-1 block text-xs text-rose-500">{errors.email}</span>}
                </label>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="block"><label htmlFor="contact-phone" className="mb-1.5 block text-xs font-medium text-muted">Contact number</label>
                  <PhoneField id="contact-phone" country={form.country} value={form.phone} onCountry={(c) => setForm((p) => ({ ...p, country: c }))} onChange={(d) => setForm((p) => ({ ...p, phone: d }))} invalid={!!errors.phone} inputClassName={inputCls} />
                  {errors.phone && <span className="mt-1 block text-xs text-rose-500">{errors.phone}</span>}
                </div>
                <label className="block"><span className="mb-1.5 block text-xs font-medium text-muted">Company</span>
                  <input className={inputCls} value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} autoComplete="organization" />
                </label>
              </div>
              <label className="block"><span className="mb-1.5 block text-xs font-medium text-muted">Message</span>
                <textarea rows={5} className={cn(inputCls, 'h-auto py-3')} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
                {errors.message && <span className="mt-1 block text-xs text-rose-500">{errors.message}</span>}
              </label>
              <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={loading}>{loading && <Loader2 className="h-4 w-4 animate-spin" />}Send message</Button>
            </form>
          )}
        </div>
        <div className="space-y-4">
          <figure className="glass overflow-hidden">
            <SmartImage src={IMAGES.supportCall} alt="Smartphone showing an incoming support call next to a laptop" className="h-56 w-full sm:h-60" position="object-[50%_75%]" sizes="(min-width: 1024px) 30vw, 100vw" />
            <figcaption className="p-4 text-sm leading-6 text-muted"><span className="font-semibold text-fg">Real people, real answers.</span> Our support engineers in India handle every call and ticket personally.</figcaption>
          </figure>
          <div className="flat">
            <p className="font-semibold text-fg">Request a demo or meeting</p>
            <p className="mt-1 text-sm text-muted">Choose the format that suits you and pick a preferred date and time.</p>
            <div className="mt-4 space-y-2">
              {([
                ['demo-call', PhoneCall, 'Request a demo call', '30-minute guided call with a solutions engineer'],
                ['meeting', Users, 'Request a meeting', 'Online or in person with sales and implementation'],
                ['app-demo', MonitorPlay, 'Request an application demo', 'Live walkthrough using your own use case'],
              ] as const).map(([kind, I, t, d]) => (
                <button key={kind} type="button" onClick={() => openLead(kind)} className="focus-ring group flex w-full items-center gap-4 rounded-xl px-2 py-2.5 text-left transition hover:bg-brand/5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand to-pulse text-white"><I className="h-5 w-5" /></span>
                  <span><span className="block font-semibold text-fg group-hover:text-brand">{t}</span><span className="text-sm text-muted">{d}</span></span>
                </button>
              ))}
            </div>
          </div>
          {[
            [Phone, 'Phone', '+91 20 4855 9210', 'tel:+912048559210'],
            [Mail, 'Sales', 'sales@vetra.oxo1.com', 'mailto:sales@vetra.oxo1.com'],
            [Headphones, 'Support', 'support@vetra.oxo1.com', 'mailto:support@vetra.oxo1.com'],
            [BookOpen, 'Developer docs', 'Guides, API reference and integrations', '/docs'],
          ].map(([I, t, d, href]) => {
            const C = I as typeof Mail;
            return (
              <a key={t as string} href={href as string} className="flat flex items-center gap-4 transition hover:border-brand/50">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand"><C className="h-5 w-5" /></span>
                <div><p className="font-semibold text-fg">{t as string}</p><p className="text-sm text-muted">{d as string}</p></div>
              </a>
            );
          })}
          <div className="flat">
            <p className="flex items-center gap-2 font-semibold text-fg"><Clock className="h-4 w-4 text-brand" /> Support hours (IST)</p>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between gap-4"><dt className="text-muted">Monday – Friday</dt><dd className="font-medium text-fg">9:00 AM – 7:00 PM</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-muted">Saturday</dt><dd className="font-medium text-fg">10:00 AM – 2:00 PM</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-muted">Severity 1 incidents</dt><dd className="font-medium text-fg">24×7 on paid plans</dd></div>
            </dl>
          </div>
        </div>
      </section>
      <PageContent copy={PAGE_COPY.contact} />
    </>
  );
}
