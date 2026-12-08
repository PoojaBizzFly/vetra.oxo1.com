import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, m as motion } from 'framer-motion';
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Code2, Cpu, LayoutDashboard, Loader2, Radio, Send, Server } from 'lucide-react';
import { Button } from '../ui/Button';
import { ChartTooltip, useChartTokens } from '../ui/ChartTooltip';
import { cn } from '../../lib/utils';

const ACTIONS = ['SAVE_EMPLOYEE', 'APPROVE_PAYROLL', 'EXPORT_REPORT', 'LOGIN_SUCCESS'] as const;
type Action = (typeof ACTIONS)[number];

const STAGES = [
  { icon: Code2, title: 'SDK captures', detail: 'tracker.track()' },
  { icon: Server, title: 'Edge ingest', detail: 'POST /events/batch' },
  { icon: Cpu, title: 'Queue + AI', detail: 'enrich · score · route' },
  { icon: LayoutDashboard, title: 'Dashboard', detail: 'live in < 1s' },
];

interface LogLine { id: number; text: string; tone: 'muted' | 'ok' | 'info' }

let logId = 0;

export function LiveSimulator() {
  const t = useChartTokens();
  const [action, setAction] = useState<Action>('SAVE_EMPLOYEE');
  const [stage, setStage] = useState(-1);
  const [busy, setBusy] = useState(false);
  const [counts, setCounts] = useState<Record<Action, number>>({ SAVE_EMPLOYEE: 1284, APPROVE_PAYROLL: 312, EXPORT_REPORT: 547, LOGIN_SUCCESS: 9821 });
  const [total, setTotal] = useState(18_420_391);
  const [sent, setSent] = useState(0);
  const [lastLatency, setLastLatency] = useState<number | null>(null);
  const [logs, setLogs] = useState<LogLine[]>([{ id: logId++, text: '› vetra relay connected · region=eu-central · ws=live', tone: 'muted' }]);
  const [series, setSeries] = useState(() => Array.from({ length: 24 }, (_, i) => ({ t: `${i}s`, eps: 40 + ((i * 37 + 11) % 21) })));
  // Rendered markup must be identical at build time and in the browser: start from a fixed timestamp
  // and switch to the live clock after mount.
  const [stamp, setStamp] = useState('2026-01-01T09:00:00');
  useEffect(() => { setStamp(new Date().toISOString().slice(0, 19)); }, [action, sent]);
  const timers = useRef<number[]>([]);

  // Background traffic keeps the chart alive
  useEffect(() => {
    const id = window.setInterval(() => {
      setSeries((s) => [...s.slice(1), { t: `${Number(s[s.length - 1].t.replace('s', '')) + 1}s`, eps: 38 + Math.round(Math.random() * 24) }]);
      setTotal((n) => n + 40 + Math.round(Math.random() * 20));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);
  useEffect(() => () => timers.current.forEach((x) => window.clearTimeout(x)), []);

  const log = (text: string, tone: LogLine['tone'] = 'muted') => setLogs((l) => [...l.slice(-7), { id: logId++, text, tone }]);

  const send = () => {
    if (busy) return;
    setBusy(true);
    setSent((n) => n + 1);
    const latency = +(3.6 + Math.random() * 1.1).toFixed(1);
    const at = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
    setStage(0);
    log(`› tracker.track({ action: '${action}' })`, 'info');
    at(650, () => { setStage(1); log('→ POST /api/v1/events/batch  (1 event, 412 B gzip)'); });
    at(1300, () => {
      setStage(2);
      setLastLatency(latency);
      log(`← 202 Accepted (${latency}ms) · requestId=req_${Math.random().toString(36).slice(2, 8)}`, 'ok');
      log('⚙ enriched: geo, device, role=admin · anomaly score 0.03');
    });
    at(2000, () => {
      setStage(3);
      setCounts((c) => ({ ...c, [action]: c[action] + 1 }));
      setTotal((n) => n + 1);
      setSeries((s) => s.map((p, i) => (i === s.length - 1 ? { ...p, eps: p.eps + 28 } : p)));
      log(`✓ dashboard updated · ${action} +1`, 'ok');
    });
    at(2900, () => { setBusy(false); setStage(-1); });
  };

  const payload = `{
  "action": "${action}",
  "userId": "u_8f2a",
  "properties": { "role": "admin", "dept": "finance" },
  "timestamp": "${stamp}Z"
}`;

  return (
    <div className="glass overflow-hidden">
      {/* Controls */}
      <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex items-center gap-2">
          <Radio className="h-4 w-4 text-pulse" />
          <p className="text-sm font-semibold text-fg">Live pipeline simulator</p>
          <span className="rounded-md bg-growth/15 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700 dark:text-blue-300">LIVE</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="sim-action" className="sr-only">Event action</label>
          <select id="sim-action" value={action} onChange={(e) => setAction(e.target.value as Action)} disabled={busy}
            className="h-10 rounded-xl border border-line bg-bg/60 px-3 font-mono text-xs text-fg focus:outline-none focus:ring-2 focus:ring-brand/30">
            {ACTIONS.map((a) => <option key={a}>{a}</option>)}
          </select>
          <Button onClick={send} disabled={busy}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            Send Test Event
          </Button>
        </div>
      </div>

      {/* Stages */}
      <div className="relative grid grid-cols-2 gap-3 p-4 sm:p-5 md:grid-cols-4">
        <div className="pointer-events-none absolute left-[12%] right-[12%] top-[46px] hidden h-px bg-gradient-to-r from-brand/40 via-pulse/40 to-growth/40 md:block sm:top-[50px]" />
        {STAGES.map((s, i) => {
          const done = stage > i;
          const activeNow = stage === i;
          return (
            <div key={s.title} className="relative flex flex-col items-center text-center">
              <motion.div
                animate={activeNow ? { scale: [1, 1.12, 1], boxShadow: ['0 0 0 0 rgba(59,130,246,0)', '0 0 0 10px rgba(59,130,246,.15)', '0 0 0 0 rgba(59,130,246,0)'] } : { scale: 1 }}
                transition={{ duration: 0.6 }}
                className={cn('relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl border transition-colors',
                  activeNow ? 'border-pulse bg-pulse/15 text-pulse' : done ? 'border-growth/50 bg-growth/10 text-growth' : 'border-line bg-card-2 text-subtle')}
              >
                <s.icon className="h-6 w-6" />
              </motion.div>
              <p className="mt-2 text-sm font-semibold text-fg">{i + 1}. {s.title}</p>
              <p className="font-mono text-[11px] text-subtle">{s.detail}</p>
              {i === 2 && lastLatency !== null && stage >= 2 && (
                <motion.span initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-1.5 rounded-md bg-growth/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-blue-700 dark:text-blue-300">
                  202 Accepted ({lastLatency}ms)
                </motion.span>
              )}
            </div>
          );
        })}

        {/* Travelling payload */}
        <AnimatePresence>
          {stage >= 0 && stage < 3 && (
            <motion.div
              key="packet"
              className="pointer-events-none absolute top-[34px] z-20 hidden md:block"
              initial={{ left: '8%', opacity: 0 }}
              animate={{ left: `${8 + stage * 25}%`, opacity: 1 }}
              exit={{ left: '83%', opacity: 0 }}
              transition={{ duration: 0.55, ease: 'easeInOut' }}
            >
              <div className="h-3 w-3 rounded-full bg-pulse shadow-[0_0_18px_6px_rgba(59,130,246,.6)]" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="grid gap-4 border-t border-line p-4 sm:p-5 lg:grid-cols-3">
        {/* Payload */}
        <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0A0F1F]">
          <p className="border-b border-white/10 px-3 py-2 font-mono text-[11px] text-slate-400">payload.json</p>
          <motion.pre key={sent} initial={{ opacity: 0.4 }} animate={{ opacity: 1 }} className="scrollbar-thin overflow-x-auto p-3 font-mono text-[11.5px] leading-relaxed text-blue-300">{payload}</motion.pre>
        </div>
        {/* Log */}
        <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0A0F1F]" aria-live="polite">
          <p className="border-b border-white/10 px-3 py-2 font-mono text-[11px] text-slate-400">relay.log</p>
          <div className="h-[150px] space-y-1 overflow-hidden p-3 font-mono text-[11px]">
            <AnimatePresence initial={false}>
              {logs.map((l) => (
                <motion.p key={l.id} layout initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} className={cn('truncate', l.tone === 'ok' ? 'text-blue-300' : l.tone === 'info' ? 'text-sky-300' : 'text-slate-400')}>
                  {l.text}
                </motion.p>
              ))}
            </AnimatePresence>
          </div>
        </div>
        {/* Live counters */}
        <div className="rounded-xl border border-line bg-card-2/50 p-3">
          <div className="flex items-baseline justify-between">
            <p className="text-[11px] text-subtle">Events ingested (today)</p>
            <p className="font-mono text-[11px] text-subtle">you sent <span className="font-semibold text-fg">{sent}</span></p>
          </div>
          <p className="font-mono text-xl font-semibold text-fg">{total.toLocaleString('en-US')}</p>
          <div className="mt-1 h-16">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="sim-g" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={t.series[2]} stopOpacity={0.4} />
                    <stop offset="100%" stopColor={t.series[2]} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="t" hide />
                <YAxis hide domain={[0, 'dataMax + 10']} />
                <Tooltip content={<ChartTooltip unit=" ev/s" />} />
                <Area type="monotone" dataKey="eps" name="Throughput" stroke={t.series[2]} strokeWidth={2} fill="url(#sim-g)" isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <ul className="mt-2 space-y-1">
            {ACTIONS.map((a) => (
              <li key={a} className={cn('flex items-center justify-between rounded-md px-2 py-1 font-mono text-[11px] transition-colors', a === action && stage === 3 ? 'bg-growth/15' : '')}>
                <span className="text-muted">{a}</span>
                <motion.span key={counts[a]} initial={{ scale: 1.4, color: '#3B82F6' }} animate={{ scale: 1, color: 'var(--fg)' }} className="font-semibold">{counts[a].toLocaleString('en-US')}</motion.span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
