import { useMemo, useState } from 'react';
import { AnimatePresence, m as motion } from 'framer-motion';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Scatter, Tooltip, XAxis, YAxis, Cell, LabelList,
} from 'recharts';
import { AlertTriangle, ArrowDownRight, ArrowUpRight, BarChart3, CheckCircle2, ChevronRight, Table2, ShieldAlert } from 'lucide-react';
import { ChartTooltip, useChartTokens } from '../ui/ChartTooltip';
import { BrowserFrame } from '../ui/BrowserFrame';
import { ALERTS, JOURNEYS, RANGES, ROLES, activeIdleData, anomalyData, funnelData, overviewSeries, type RangeKey, type RoleKey } from '../../lib/mockData';
import { cn, formatNumber } from '../../lib/utils';

const TABS = ['Overview', 'User Journeys', 'Funnels', 'Anomaly Alerts', 'Active vs. Idle'] as const;
type Tab = (typeof TABS)[number];

function Segmented<T extends string>({ options, value, onChange, label }: { options: readonly { key: T; label: string }[]; value: T; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-lg border border-line bg-bg/50 p-0.5">
      {options.map((o) => (
        <button key={o.key} role="radio" aria-checked={value === o.key} onClick={() => onChange(o.key)}
          className={cn('rounded-md px-2.5 py-1 text-xs font-medium transition', value === o.key ? 'bg-card text-fg shadow-sm' : 'text-subtle hover:text-fg')}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

function DataTable({ head, rows }: { head: string[]; rows: (string | number)[][] }) {
  return (
    <div className="scrollbar-thin max-h-72 overflow-auto rounded-xl border border-line">
      <table className="w-full text-left text-xs">
        <thead className="sticky top-0 bg-card-2 text-subtle">
          <tr>{head.map((h) => <th key={h} className="px-3 py-2 font-medium">{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-t border-line">
              {r.map((c, j) => <td key={j} className={cn('px-3 py-2', j > 0 ? 'font-mono text-fg' : 'text-muted')}>{typeof c === 'number' ? c.toLocaleString('en-US') : c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function AnalyticsShowcase({ compact = false }: { compact?: boolean }) {
  const [tab, setTab] = useState<Tab>('Overview');
  const [range, setRange] = useState<RangeKey>('30d');
  const [role, setRole] = useState<RoleKey>('All roles');
  const [asTable, setAsTable] = useState(false);
  const t = useChartTokens();

  const overview = useMemo(() => overviewSeries(range, role), [range, role]);
  const funnel = useMemo(() => funnelData(range, role), [range, role]);
  const activeIdle = useMemo(() => activeIdleData(range, role), [range, role]);
  const anomalies = useMemo(() => anomalyData(range, role), [range, role]);

  const axis = { stroke: t.axis, fontSize: 11, tickLine: false, axisLine: false } as const;
  const legendStyle = { fontSize: 12, color: t.axis, paddingTop: 8 };
  const chartH = compact ? 240 : 280;

  const kpis = [
    { label: 'Active users', value: formatNumber(overview.kpis.activeUsers), delta: overview.kpis.deltas[0] },
    { label: 'Sessions', value: formatNumber(overview.kpis.sessions), delta: overview.kpis.deltas[1] },
    { label: 'Events ingested', value: formatNumber(overview.kpis.events), delta: overview.kpis.deltas[2] },
    { label: 'Avg. active time', value: `${overview.kpis.avgActive}m`, delta: overview.kpis.deltas[3] },
  ];

  return (
    <BrowserFrame url={`app.vetra.oxo1.com/workspace/hr-portal/${tab.toLowerCase().replace(/[^a-z]+/g, '-')}`}>
      <div className="flex flex-col lg:flex-row">
        {/* Tabs */}
        <div className="scrollbar-thin flex gap-1 overflow-x-auto border-b border-line p-2 lg:w-52 lg:flex-col lg:border-b-0 lg:border-r" role="tablist" aria-label="Dashboard views">
          {TABS.map((name) => (
            <button key={name} role="tab" aria-selected={tab === name} onClick={() => setTab(name)}
              className={cn('relative shrink-0 rounded-lg px-3 py-2 text-left text-sm font-medium transition', tab === name ? 'text-fg' : 'text-subtle hover:text-fg')}>
              {tab === name && <motion.span layoutId={compact ? 'tab-pill-c' : 'tab-pill'} className="absolute inset-0 rounded-lg bg-brand/12 ring-1 ring-brand/30" transition={{ type: 'spring', damping: 30, stiffness: 350 }} />}
              <span className="relative">{name}</span>
            </button>
          ))}
        </div>

        <div className="min-w-0 flex-1 p-4 sm:p-5">
          {/* Filters: one row above the charts */}
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <Segmented label="Date range" options={RANGES.map((r) => ({ key: r.key, label: r.key }))} value={range} onChange={setRange} />
            <label className="sr-only" htmlFor={`role-${compact ? 'c' : 'f'}`}>Role</label>
            <select id={`role-${compact ? 'c' : 'f'}`} value={role} onChange={(e) => setRole(e.target.value as RoleKey)}
              className="h-8 rounded-lg border border-line bg-bg/50 px-2 text-xs font-medium text-fg focus:outline-none focus:ring-2 focus:ring-brand/30">
              {ROLES.map((r) => <option key={r}>{r}</option>)}
            </select>
            <span className="hidden items-center gap-1.5 text-xs text-subtle sm:flex">
              <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-growth text-growth" /> Live
            </span>
            {tab !== 'User Journeys' && tab !== 'Anomaly Alerts' && (
              <button onClick={() => setAsTable((v) => !v)} className="ml-auto flex h-8 items-center gap-1.5 rounded-lg border border-line px-2.5 text-xs text-muted hover:text-fg" aria-pressed={asTable}>
                {asTable ? <BarChart3 className="h-3.5 w-3.5" /> : <Table2 className="h-3.5 w-3.5" />}{asTable ? 'Chart' : 'Table'}
              </button>
            )}
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={tab + asTable} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
              {tab === 'Overview' && (
                <>
                  <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {kpis.map((k) => (
                      <div key={k.label} className="rounded-xl border border-line bg-card-2/60 p-3">
                        <p className="text-[11px] text-subtle">{k.label}</p>
                        <p className="mt-1 font-mono text-lg font-semibold text-fg">{k.value}</p>
                        <p className={cn('mt-0.5 flex items-center gap-0.5 text-[11px] font-medium', k.delta >= 0 ? 'text-blue-600 dark:text-blue-400' : 'text-rose-500')}>
                          {k.delta >= 0 ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}{Math.abs(k.delta)}% vs prev.
                        </p>
                      </div>
                    ))}
                  </div>
                  {asTable ? (
                    <DataTable head={['Date', 'Sessions', 'Active users']} rows={overview.points.map((p) => [p.label, p.sessions, p.users])} />
                  ) : (
                    <div style={{ height: chartH }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={overview.points} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                          <defs>
                            {[0, 1].map((i) => (
                              <linearGradient key={i} id={`ov-g${i}-${compact ? 'c' : 'f'}`} x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor={t.series[i === 0 ? 0 : 2]} stopOpacity={0.35} />
                                <stop offset="100%" stopColor={t.series[i === 0 ? 0 : 2]} stopOpacity={0} />
                              </linearGradient>
                            ))}
                          </defs>
                          <CartesianGrid stroke={t.grid} vertical={false} />
                          <XAxis dataKey="label" {...axis} minTickGap={24} />
                          <YAxis {...axis} tickFormatter={(v: number) => formatNumber(v)} width={48} />
                          <Tooltip content={<ChartTooltip />} cursor={{ stroke: t.axis, strokeDasharray: '3 3' }} />
                          <Legend wrapperStyle={legendStyle} iconType="circle" iconSize={8} />
                          <Area type="monotone" dataKey="sessions" name="Sessions" stroke={t.series[0]} strokeWidth={2} fill={`url(#ov-g0-${compact ? 'c' : 'f'})`} activeDot={{ r: 4, strokeWidth: 2, stroke: t.surface }} />
                          <Area type="monotone" dataKey="users" name="Active users" stroke={t.series[2]} strokeWidth={2} fill={`url(#ov-g1-${compact ? 'c' : 'f'})`} activeDot={{ r: 4, strokeWidth: 2, stroke: t.surface }} />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </>
              )}

              {tab === 'User Journeys' && (
                <div className="space-y-3">
                  <p className="text-xs text-subtle">Top paths for <span className="font-medium text-fg">{role}</span> · {RANGES.find((r) => r.key === range)!.label}</p>
                  {JOURNEYS.map((j, idx) => (
                    <motion.div key={j.path.join()} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.06 }}
                      className="rounded-xl border border-line bg-card-2/50 p-3">
                      <div className="flex flex-wrap items-center gap-1">
                        {j.path.map((p, i) => (
                          <span key={p + i} className="flex items-center gap-1">
                            <span className={cn('rounded-md px-2 py-0.5 font-mono text-[11px]',
                              p === 'SAVE_EMPLOYEE' || p === 'Approve Run' ? 'bg-growth/15 text-blue-700 dark:text-blue-300'
                                : p.startsWith('Idle') ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300' : 'bg-fg/5 text-muted')}>{p}</span>
                            {i < j.path.length - 1 && <ChevronRight className="h-3 w-3 text-subtle" />}
                          </span>
                        ))}
                      </div>
                      <div className="mt-2 flex items-center gap-3">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                          <motion.div className="h-full rounded-full bg-gradient-to-r from-brand to-pulse" initial={{ width: 0 }} animate={{ width: `${j.share * 2.6}%` }} transition={{ duration: 0.8, delay: idx * 0.06 }} />
                        </div>
                        <span className="w-10 text-right font-mono text-xs text-fg">{j.share}%</span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}

              {tab === 'Funnels' && (asTable ? (
                <DataTable head={['Step', 'Users', 'Conversion %']} rows={funnel.map((f) => [f.step, f.users, `${f.rate}%`])} />
              ) : (
                <div style={{ height: chartH + 40 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={funnel} margin={{ top: 24, right: 8, left: -12, bottom: 0 }} barCategoryGap="22%">
                      <CartesianGrid stroke={t.grid} vertical={false} />
                      <XAxis dataKey="step" {...axis} interval={0} tick={{ fontSize: 10, fill: t.axis }} />
                      <YAxis {...axis} tickFormatter={(v: number) => formatNumber(v)} width={48} />
                      <Tooltip content={<ChartTooltip />} cursor={{ fill: t.grid }} />
                      <Bar dataKey="users" name="Users" radius={[4, 4, 0, 0]} fill={t.series[0]}>
                        {funnel.map((f, i) => <Cell key={f.step} fill={t.series[0]} fillOpacity={1 - i * 0.12} />)}
                        <LabelList dataKey="rate" position="top" formatter={(v: unknown) => `${v}%`} style={{ fill: t.text, fontSize: 11, fontWeight: 600 }} />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ))}

              {tab === 'Anomaly Alerts' && (
                <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
                  <div style={{ height: chartH }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart data={anomalies} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                        <CartesianGrid stroke={t.grid} vertical={false} />
                        <XAxis dataKey="label" {...axis} minTickGap={24} />
                        <YAxis {...axis} width={48} tickFormatter={(v: number) => formatNumber(v)} />
                        <Tooltip content={<ChartTooltip />} />
                        <Legend wrapperStyle={legendStyle} iconType="circle" iconSize={8} />
                        <Area dataKey="range" name="Expected band" stroke="none" fill={t.series[2]} fillOpacity={0.15} />
                        <Line dataKey="expected" name="Baseline" stroke={t.axis} strokeDasharray="4 4" strokeWidth={1.5} dot={false} />
                        <Line dataKey="actual" name="Actual" stroke={t.series[0]} strokeWidth={2} dot={false} />
                        <Scatter dataKey="anomaly" name="Anomaly" fill="#F43F5E" shape="diamond" />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>
                  <ul className="space-y-2">
                    {ALERTS.map((a) => (
                      <li key={a.title} className="flex gap-3 rounded-xl border border-line bg-card-2/50 p-3">
                        {a.tone === 'rose' ? <ShieldAlert className="h-4 w-4 shrink-0 text-rose-500" /> : a.tone === 'amber' ? <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" /> : <CheckCircle2 className="h-4 w-4 shrink-0 text-blue-500" />}
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-fg">{a.title}</p>
                          <p className="mt-0.5 text-[11px] text-subtle"><span className="font-semibold">{a.severity}</span> · {a.meta}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {tab === 'Active vs. Idle' && (asTable ? (
                <DataTable head={[role === 'All roles' ? 'Team' : 'Day', 'Active min', 'Idle min', 'Active %']} rows={activeIdle.map((r) => [r.team, r.active, r.idle, `${Math.round((r.active / (r.active + r.idle)) * 100)}%`])} />
              ) : (
                <div style={{ height: chartH + 20 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={activeIdle} margin={{ top: 8, right: 8, left: -12, bottom: 0 }} barCategoryGap="28%">
                      <CartesianGrid stroke={t.grid} vertical={false} />
                      <XAxis dataKey="team" {...axis} />
                      <YAxis {...axis} width={48} unit="m" />
                      <Tooltip content={<ChartTooltip unit=" min" />} cursor={{ fill: t.grid }} />
                      <Legend wrapperStyle={legendStyle} iconType="circle" iconSize={8} />
                      <Bar dataKey="active" name="Active" stackId="a" fill={t.series[0]} stroke={t.surface} strokeWidth={2} />
                      <Bar dataKey="idle" name="Idle" stackId="a" fill={t.series[1]} stroke={t.surface} strokeWidth={2} radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </BrowserFrame>
  );
}
