import { useMemo } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { PageHero } from '../components/sections/PageHero';
import { Reveal } from '../components/ui/Reveal';
import { usePageMeta } from '../hooks/usePageMeta';
import { hash, seeded } from '../lib/utils';
import { PageContent } from '../components/sections/PageContent';
import { PAGE_COPY } from '../data/pageContent';
import { TC } from '../lib/titleCase';

const SERVICES = ['Event Collection API', 'Analytics Query API', 'Dashboard Web App', 'AI Engine', 'Session Replay', 'Workflow Runtime', 'Webhooks & Exports', 'Authentication & SSO'];
const REGIONS = [['EU (Frankfurt)', '3.9ms'], ['US (Virginia)', '4.1ms'], ['India (Mumbai)', '4.6ms'], ['APAC (Singapore)', '5.2ms']];

export default function StatusPage() {
  usePageMeta('System Status', 'Real-time status, uptime history and incident reports for every Vozango service: event collection API, dashboards, alerts, webhooks and warehouse sync.');
  const bars = useMemo(() => SERVICES.map((s) => {
    const rnd = seeded(hash(s));
    return Array.from({ length: 90 }, () => { const r = rnd(); return r > 0.985 ? 'degraded' : 'ok'; });
  }), []);
  return (
    <>
      <PageHero crumbs={[{ label: 'Status' }]} title="System Status" subtitle="Live health of every Vozango service and region. Subscribe in Slack or via RSS for updates." />
      <section className="container-x max-w-5xl">
        <Reveal className="flex items-center gap-4 rounded-2xl border border-growth/30 bg-growth/10 p-5">
          <span className="pulse-dot h-3 w-3 rounded-full bg-growth text-growth" />
          <div>
            <p className="font-semibold text-fg">All Systems Operational</p>
            <p className="text-sm text-muted">99.99% uptime over the last 90 days · Updated just now</p>
          </div>
        </Reveal>
        <div className="glass mt-6 divide-y divide-line">
          {SERVICES.map((s, i) => (
            <div key={s} className="p-5">
              <div className="flex items-center justify-between">
                <p className="flex items-center gap-2 font-medium text-fg"><CheckCircle2 className="h-4 w-4 text-growth" />{s}</p>
                <p className="font-mono text-xs text-muted">{(99.95 + (hash(s) % 5) / 100).toFixed(2)}%</p>
              </div>
              <div className="mt-3 flex h-8 gap-[2px]" role="img" aria-label={`90-day uptime history for ${s}`}>
                {bars[i].map((b, k) => (
                  <span key={k} title={b === 'ok' ? 'No incidents' : 'Minor slowdown'} className={`flex-1 rounded-sm ${b === 'ok' ? 'bg-growth/70' : 'bg-amber-500/80'}`} />
                ))}
              </div>
              <div className="mt-1 flex justify-between text-[10px] text-subtle"><span>90 days ago</span><span>Today</span></div>
            </div>
          ))}
        </div>
        <h2 className="mt-12 text-xl font-bold text-fg"><TC>Regional collection latency (median, p50)</TC></h2>
        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
          {REGIONS.map(([r, l]) => (
            <div key={r} className="flat"><p className="text-xs text-muted">{r}</p><p className="mt-1 font-mono text-xl font-bold text-fg">{l}</p></div>
          ))}
        </div>
      </section>
      <PageContent copy={PAGE_COPY.status} />
    </>
  );
}
