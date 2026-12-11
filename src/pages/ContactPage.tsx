import { useState, type FormEvent } from 'react';
import { m as motion } from 'framer-motion';
import { CheckCircle2, Loader2, MonitorPlay, PhoneCall, Users } from 'lucide-react';
import { PhoneField } from '../components/ui/PhoneField';
import { DEFAULT_COUNTRY, countryByCode, formatPhone, validateEmail, validateName, validatePhone } from '../lib/validation';
import { submitLead } from '../lib/leads';
import { PageHero } from '../components/sections/PageHero';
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
import { TC } from '../lib/titleCase';

const TOPICS = ['Book a demo', 'Sales & pricing', 'Technical support', 'Partnerships', 'Security review'];
const inputCls = 'h-11 w-full rounded-xl border border-line bg-bg/60 px-3.5 text-sm text-fg placeholder:text-subtle focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30';

export default function ContactPage() {
  usePageMeta('Contact Us: Send a Message or Book a Demo', 'Send the Activity Analytics team a message or book a personalised demo of user behaviour analytics, session replay and workflow automation. We reply within one business day.', { keywords: ['book analytics demo', 'contact activity analytics', 'analytics demo request', 'vetra contact'] });
  const { toast } = useToast();
  const { openLead } = useModals();
  const [topic, setTopic] = useState(TOPICS[0]);
  const [form, setForm] = useState({ name: '', email: '', phone: '', country: DEFAULT_COUNTRY.code, company: '', message: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const contactStory = pageStoryFor('/contact-us');

  const selectRoutingTopic = (nextTopic: string) => {
    setTopic(nextTopic);
    setDone(false);
    const el = document.getElementById('contact-form');
    if (el) {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }
  };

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
      toast({ kind: 'error', title: 'Could not send your message', description: 'Please check your connection and try again.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Contact' }]}
        eyebrow="We Reply Within 1 Business Day"
        title={<>Let’s <span className="text-gradient">talk</span></>}
        subtitle="Send a message below or book a demo. Whether you want a tailored walkthrough, need help with an integration or are running a security review, a real person on our team will respond."
        scene={false}
        aside={<ContactRoutingCanvas />}
      />

      <section id="contact-form" className="container-x scroll-mt-24 grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-start">
        <div className="glass p-6 sm:p-8">
          {done ? (
            <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="flex min-h-[380px] flex-col items-center justify-center text-center">
              <CheckCircle2 className="h-14 w-14 text-growth" />
              <h2 className="mt-4 text-2xl font-bold text-fg"><TC>Thanks, {form.name.split(' ')[0]}!</TC></h2>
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
        </div>
      </section>
      <ContactHowWeWork copy={PAGE_COPY.contact} />
      <PageFaq faqs={PAGE_COPY.contact.faqs} />
      {contactStory && (
        <ContactBeforeReachOut
          story={contactStory}
          selectedTopic={topic}
          onSelectTopic={selectRoutingTopic}
        />
      )}
    </>
  );
}
