import { useState, type FormEvent } from 'react';
import { m as motion } from 'framer-motion';
import { Loader2, Sparkles } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { PageHero } from '../components/sections/PageHero';
import { AnalyticsShowcase } from '../components/sections/AnalyticsShowcase';
import { LiveSimulator } from '../components/sections/LiveSimulator';
import { CTASection } from '../components/sections/CTASection';
import { SectionHeading } from '../components/ui/SectionHeading';
import { Reveal } from '../components/ui/Reveal';
import { ChartTooltip, useChartTokens } from '../components/ui/ChartTooltip';
import { usePageMeta } from '../hooks/usePageMeta';
import { PageContent } from '../components/sections/PageContent';
import { PAGE_COPY } from '../data/pageContent';

const QUESTIONS = [
  {
    q: 'Which roles were idle most last week?',
    answer: 'Employees had the highest idle ratio (31%), mostly between 2pm and 4pm. Managers were 23% idle and admins 18%.',
    sql: `SELECT user_role, SUM(idle_ms)::float / SUM(active_ms + idle_ms) AS idle_ratio
FROM vozango.active_time WHERE occurred_at > now() - interval '7 days'
GROUP BY 1 ORDER BY 2 DESC;`,
    data: [{ k: 'Employee', v: 31 }, { k: 'Manager', v: 23 }, { k: 'Admin', v: 18 }],
    unit: '%',
  },
  {
    q: 'What is the conversion from sign-in to SAVE_EMPLOYEE?',
    answer: '42.6% of users who signed in saved an employee record. The largest drop (−31%) is between “Opened Employees” and “Started Form”.',
    sql: `SELECT step, users FROM vozango.funnel(
  steps => ARRAY['LOGIN_SUCCESS','OPEN_EMPLOYEES','START_FORM','SAVE_EMPLOYEE'],
  window => '1 day');`,
    data: [{ k: 'Login', v: 100 }, { k: 'Open', v: 81 }, { k: 'Form', v: 56 }, { k: 'Save', v: 43 }],
    unit: '%',
  },
  {
    q: 'Which features grew fastest this month?',
    answer: 'Bulk Import (+64%), Approval Rules (+38%) and Scheduled Reports (+22%) grew fastest by weekly active users.',
    sql: `SELECT feature, growth FROM vozango.feature_adoption
WHERE period = 'month' ORDER BY growth DESC LIMIT 3;`,
    data: [{ k: 'Bulk Import', v: 64 }, { k: 'Approvals', v: 38 }, { k: 'Reports', v: 22 }],
    unit: '%',
  },
];

function NLQuery() {
  const t = useChartTokens();
  const [input, setInput] = useState(QUESTIONS[0].q);
  // Start with the first sample answer showing, so the panel never sits empty.
  const [result, setResult] = useState<(typeof QUESTIONS)[number] | null>(QUESTIONS[0]);
  const [loading, setLoading] = useState(false);
  const ask = (e?: FormEvent, preset?: string) => {
    e?.preventDefault();
    const text = preset ?? input;
    setInput(text);
    setLoading(true);
    setResult(null);
    window.setTimeout(() => {
      const match = QUESTIONS.find((x) => x.q === text) ?? QUESTIONS[Math.abs(text.length) % QUESTIONS.length];
      setResult(match);
      setLoading(false);
    }, 900);
  };
  return (
    <div className="glass p-5 sm:p-6">
      <form onSubmit={ask} className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Sparkles className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-pulse" />
          <input value={input} onChange={(e) => setInput(e.target.value)} aria-label="Ask a question about your data"
            className="h-12 w-full rounded-xl border border-line bg-bg/60 pl-9 pr-3 text-sm text-fg focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30" />
        </div>
        <button type="submit" className="focus-ring inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand to-cobalt px-5 text-sm font-semibold text-white">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} Ask Vozango AI
        </button>
      </form>
      <div className="mt-3 flex flex-wrap gap-2">
        {QUESTIONS.map((x) => (
          <button key={x.q} onClick={() => ask(undefined, x.q)} className="rounded-full border border-line px-3 py-1 text-xs text-muted hover:border-brand/40 hover:text-fg">{x.q}</button>
        ))}
      </div>
      <div className="mt-6 min-h-[220px]">
        {loading && <div className="flex h-[220px] items-center justify-center gap-2 text-sm text-muted"><Loader2 className="h-4 w-4 animate-spin" /> Generating SQL and chart…</div>}
        {result && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="grid gap-5 lg:grid-cols-2">
            <div>
              <p className="text-sm leading-relaxed text-fg">{result.answer}</p>
              <pre translate="no" className="ink notranslate scrollbar-thin mt-4 overflow-x-auto rounded-xl border border-white/10 bg-[#0A0F1F] p-3 font-mono text-[11.5px] text-sky-200">{result.sql}</pre>
            </div>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={result.data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid stroke={t.grid} vertical={false} />
                  <XAxis dataKey="k" stroke={t.axis} fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke={t.axis} fontSize={11} tickLine={false} axisLine={false} unit={result.unit} />
                  <Tooltip content={<ChartTooltip unit={result.unit} />} cursor={{ fill: t.grid }} />
                  <Bar dataKey="v" name="Value" fill={t.series[0]} radius={[4, 4, 0, 0]} maxBarSize={56} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

export default function DemoPage() {
  usePageMeta('Live Interactive Analytics Demo', 'Explore a fully interactive Vozango workspace: dashboards, funnels, user journeys, anomaly alerts and natural-language queries on realistic sample data.', { keywords: ['analytics demo', 'interactive dashboard', 'product analytics demo'] });
  return (
    <>
      <PageHero crumbs={[{ label: 'Live Demo' }]} eyebrow="No Sign-Up Required" title={<>Explore a <span className="text-gradient">live workspace</span></>}
        subtitle="This is a fully interactive demo of an HR portal tracked with Vozango. Switch views, filter by role, ask questions in plain English and send events." />
      <section className="container-x"><Reveal><AnalyticsShowcase /></Reveal></section>
      <section className="container-x mt-24">
        <SectionHeading eyebrow="Natural-Language Analytics" title="Ask your data anything" subtitle="Vozango AI translates questions into verified SQL and charts." />
        <Reveal className="mt-10"><NLQuery /></Reveal>
      </section>
      <section className="container-x mt-24">
        <SectionHeading eyebrow="Pipeline" title="Send events into the demo workspace" />
        <Reveal className="mt-10"><LiveSimulator /></Reveal>
      </section>
      <PageContent copy={PAGE_COPY.demo} />
      <CTASection title="Ready to see your own data?" />
    </>
  );
}
