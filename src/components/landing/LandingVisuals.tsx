import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon as SiteIcon, type IconName } from '../ui/Icon';
import { LogoMark } from '../ui/Logo';
import { cn } from '../../lib/utils';

export type DemoPhase = 'idle' | 'zoom' | 'scan' | 'done';

interface IntegrationPreviewItem {
  slug: string;
  name: string;
  category: string;
  icon: IconName;
  color: string;
  summary: string;
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  return reduced;
}

/* ============================================================================
   1. Interactive Demo Visual: Regional Action Telemetry Canvas
   ============================================================================ */

const DEMO_REGIONS = [
  {
    id: 'in-mum',
    label: 'India · Mumbai',
    short: 'ap-south-1',
    compliance: 'DPDP Ready',
    latency: '4.1 ms',
    vault: 'Mumbai Edge Vault',
  },
  {
    id: 'eu-fra',
    label: 'EU · Frankfurt',
    short: 'eu-central-1',
    compliance: 'GDPR Strict',
    latency: '5.4 ms',
    vault: 'Frankfurt Edge Vault',
  },
  {
    id: 'us-iad',
    label: 'US · Virginia',
    short: 'us-east-1',
    compliance: 'SOC 2 Type II',
    latency: '3.8 ms',
    vault: 'Virginia Edge Vault',
  },
] as const;

const DEMO_ACTIONS = [
  {
    name: 'SAVE_EMPLOYEE',
    tag: 'Auto-Captured',
    workflow: 'Notify #hr-ops & sync HRIS',
    fields: 'email ••• masked',
  },
  {
    name: 'CHECKOUT_FAIL',
    tag: 'AI Anomaly',
    workflow: 'Trigger #oncall alert & replay',
    fields: 'card ••• masked',
  },
  {
    name: 'EXPORT_REPORT',
    tag: 'Audit Policy',
    workflow: 'Log compliance trail to vault',
    fields: 'token ••• masked',
  },
] as const;

export function LandingDemoVisual({
  phase,
  onRun,
}: {
  phase: DemoPhase;
  onRun?: () => void;
}) {
  const reducedMotion = usePrefersReducedMotion();
  const [regionIdx, setRegionIdx] = useState(0);
  const [actionIdx, setActionIdx] = useState(0);

  const region = DEMO_REGIONS[regionIdx];
  const action = DEMO_ACTIONS[actionIdx];

  const stepIdx = phase === 'idle' ? 0 : phase === 'zoom' ? 1 : phase === 'scan' ? 2 : 3;

  const statusText =
    phase === 'idle'
      ? 'Ready to trace action'
      : phase === 'zoom'
        ? `Locating ${region.label}`
        : phase === 'scan'
          ? 'Masking PII & ingesting stream'
          : `Workflow active in ${region.short}`;

  return (
    <div className="relative flex flex-col justify-between overflow-hidden rounded-[28px] border border-indigo-200/80 bg-gradient-to-br from-white via-indigo-50/55 to-violet-50/75 p-4 shadow-lg shadow-indigo-950/5 sm:p-6 dark:border-indigo-400/20 dark:from-[#0b1128] dark:via-[#0e1636] dark:to-[#08091d] dark:shadow-black/40 lg:min-h-[490px]">
      {/* Subtle architectural backdrop grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-45 dark:opacity-25"
        style={{
          backgroundImage:
            'radial-gradient(circle at 18% 18%, rgba(99,102,241,0.16), transparent 44%), radial-gradient(circle at 84% 82%, rgba(124,58,237,0.15), transparent 46%)',
        }}
      />

      {/* Top Bar: Status & Region Selector */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2.5">
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-white/90 px-3 py-1 text-[11.5px] font-semibold text-slate-700 shadow-xs dark:border-indigo-400/25 dark:bg-slate-900/80 dark:text-slate-200">
          <span
            className={cn(
              'h-2 w-2 rounded-full',
              phase === 'idle'
                ? 'bg-slate-400'
                : phase === 'done'
                  ? 'bg-emerald-500'
                  : 'bg-indigo-500',
              phase !== 'idle' && phase !== 'done' && !reducedMotion && 'animate-pulse',
            )}
          />
          <span>{statusText}</span>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-200/80 bg-violet-50/90 px-2.5 py-1 text-[11px] font-semibold text-violet-700 dark:border-violet-400/25 dark:bg-violet-500/10 dark:text-violet-300">
          {region.compliance} · {region.latency}
        </span>
      </div>

      {/* Action Picker Pills */}
      <div className="relative z-10 mt-4">
        <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          <span>Sample User Action</span>
          <span>Click to switch & replay</span>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {DEMO_ACTIONS.map((item, idx) => {
            const active = idx === actionIdx;
            return (
              <button
                key={item.name}
                type="button"
                onClick={() => {
                  setActionIdx(idx);
                  onRun?.();
                }}
                className={cn(
                  'rounded-xl border px-3 py-2 text-left transition-all',
                  active
                    ? 'border-indigo-500/70 bg-indigo-600 text-white shadow-sm shadow-indigo-600/25 dark:border-indigo-400 dark:bg-indigo-500/90'
                    : 'border-slate-200/90 bg-white/85 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/70 dark:border-slate-700/80 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:border-indigo-400/40',
                )}
              >
                <div className="truncate font-mono text-[11px] font-bold">{item.name}</div>
                <div
                  className={cn(
                    'mt-0.5 truncate text-[10.5px]',
                    active ? 'text-indigo-100' : 'text-slate-500 dark:text-slate-400',
                  )}
                >
                  {item.tag}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Center Interactive Flow Canvas: Browser -> Residency Vault -> Workflow */}
      <div className="relative z-10 my-5 flex flex-col gap-3">
        {/* Stage 1: Browser SDK Capture */}
        <div
          className={cn(
            'rounded-2xl border p-3.5 transition-all duration-300',
            stepIdx >= 0
              ? 'border-indigo-300/80 bg-white/95 shadow-sm dark:border-indigo-400/35 dark:bg-slate-900/85'
              : 'border-slate-200/80 bg-white/70 dark:border-slate-800 dark:bg-slate-900/60',
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-500/12 text-indigo-600 dark:bg-indigo-400/15 dark:text-indigo-300">
                <SiteIcon name="code" className="h-4 w-4" />
              </span>
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  1. Browser SDK Capture
                </div>
                <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                  {action.name} · {action.fields}
                </div>
              </div>
            </div>
            <span className="rounded-md bg-emerald-500/12 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300">
              PII Masked
            </span>
          </div>
        </div>

        {/* Animated Flow Connector 1 -> 2 */}
        <div className="flex items-center justify-center">
          <div className="relative h-6 w-px bg-indigo-300/80 dark:bg-indigo-500/40">
            {phase !== 'idle' && !reducedMotion && (
              <span className="absolute left-1/2 top-0 h-2.5 w-2.5 -translate-x-1/2 animate-bounce rounded-full bg-indigo-500 shadow-sm shadow-indigo-500/50 dark:bg-indigo-400" />
            )}
          </div>
        </div>

        {/* Stage 2: Edge Routing & Region Pin */}
        <div
          className={cn(
            'rounded-2xl border p-3.5 transition-all duration-300',
            stepIdx >= 1
              ? 'border-indigo-500/70 bg-gradient-to-r from-indigo-50/90 to-violet-50/90 shadow-sm dark:border-indigo-400/50 dark:from-indigo-500/15 dark:to-violet-500/15'
              : 'border-slate-200/80 bg-white/75 dark:border-slate-800 dark:bg-slate-900/65',
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-violet-500/15 text-violet-600 dark:bg-violet-400/20 dark:text-violet-300">
                <SiteIcon name="globe" className="h-4 w-4" />
              </span>
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  2. {region.vault}
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-300">
                  Zero cross-border replication · {region.label}
                </div>
              </div>
            </div>
            <span className="font-mono text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
              {stepIdx >= 2 ? 'Verified' : stepIdx === 1 ? 'Routing...' : 'Standby'}
            </span>
          </div>
        </div>

        {/* Animated Flow Connector 2 -> 3 */}
        <div className="flex items-center justify-center">
          <div className="relative h-6 w-px bg-violet-300/80 dark:bg-violet-500/40">
            {stepIdx >= 2 && !reducedMotion && (
              <span className="absolute left-1/2 top-0 h-2.5 w-2.5 -translate-x-1/2 animate-bounce rounded-full bg-violet-500 shadow-sm shadow-violet-500/50 dark:bg-violet-400" />
            )}
          </div>
        </div>

        {/* Stage 3: Live Workflow Execution */}
        <div
          className={cn(
            'rounded-2xl border p-3.5 transition-all duration-300',
            stepIdx >= 3
              ? 'border-emerald-400/80 bg-emerald-50/70 shadow-sm dark:border-emerald-400/40 dark:bg-emerald-500/10'
              : 'border-slate-200/80 bg-white/75 dark:border-slate-800 dark:bg-slate-900/65',
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span
                className={cn(
                  'flex h-8 w-8 shrink-0 items-center justify-center rounded-xl',
                  stepIdx >= 3
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400',
                )}
              >
                <SiteIcon name="zap" className="h-4 w-4" />
              </span>
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  3. Automated Response
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-300">
                  {action.workflow}
                </div>
              </div>
            </div>
            <span
              className={cn(
                'rounded-full px-2.5 py-0.5 text-[10.5px] font-bold',
                stepIdx >= 3
                  ? 'bg-emerald-600 text-white dark:bg-emerald-500'
                  : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400',
              )}
            >
              {stepIdx >= 3 ? 'Triggered' : 'Waiting'}
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Bar: Data Residency Selector */}
      <div className="relative z-10 border-t border-indigo-200/70 pt-3 dark:border-slate-800">
        <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Data Residency Pin
        </div>
        <div className="flex flex-wrap gap-2">
          {DEMO_REGIONS.map((item, idx) => {
            const active = idx === regionIdx;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setRegionIdx(idx);
                  onRun?.();
                }}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-all',
                  active
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:border-indigo-400 dark:bg-indigo-500/20 dark:text-indigo-200'
                    : 'border-slate-200 bg-white/80 text-slate-600 hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-300',
                )}
              >
                <span
                  className={cn(
                    'h-1.5 w-1.5 rounded-full',
                    active ? 'bg-indigo-600 dark:bg-indigo-300' : 'bg-slate-400',
                  )}
                />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   2. Engine Visual: 4-Stage Morphing Pipeline Core
   ============================================================================ */

const ENGINE_META = [
  {
    key: 'capture',
    step: '01',
    title: 'Edge Auto-Capture',
    subtitle: 'Zero manual tagging across clicks, inputs & routes',
    metricLabel: 'Ingest Latency',
    metricValue: '4.1 ms',
    accent: 'from-indigo-500 to-blue-500',
  },
  {
    key: 'analyze',
    step: '02',
    title: 'Real-Time Funnels & Cohorts',
    subtitle: 'Query conversion drop-offs without writing SQL',
    metricLabel: 'Step Retention',
    metricValue: '41.8%',
    accent: 'from-violet-500 to-indigo-500',
  },
  {
    key: 'ai',
    step: '03',
    title: 'AI Anomaly & Root Cause',
    subtitle: 'Detects spikes and pinpoints the exact UI failure',
    metricLabel: 'Confidence',
    metricValue: '96%',
    accent: 'from-purple-500 to-indigo-500',
  },
  {
    key: 'automate',
    step: '04',
    title: 'Instant Workflow Dispatch',
    subtitle: 'Routes alerts, webhooks and CRM actions in real time',
    metricLabel: 'Execution Time',
    metricValue: '180 ms',
    accent: 'from-indigo-600 to-violet-600',
  },
] as const;

export function LandingEngineVisual({
  stage,
  onSelectStage,
}: {
  stage: number;
  onSelectStage?: (index: number) => void;
}) {
  const reducedMotion = usePrefersReducedMotion();
  const safeStage = Math.max(0, Math.min(ENGINE_META.length - 1, stage));
  const meta = ENGINE_META[safeStage];

  return (
    <div className="relative flex flex-1 min-h-0 flex-col justify-between overflow-hidden rounded-[28px] border border-indigo-200/80 bg-gradient-to-br from-white via-indigo-50/60 to-violet-50/75 p-4 shadow-lg shadow-indigo-950/5 sm:p-6 dark:border-indigo-400/20 dark:from-[#0b1128] dark:via-[#0e173a] dark:to-[#07071a] dark:shadow-black/40">
      {/* Ambient Radial Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 35%, rgba(99,102,241,0.16), transparent 60%)',
        }}
      />

      {/* Top Header & Stage Switcher */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              'inline-flex h-7 items-center rounded-full bg-gradient-to-r px-2.5 text-[11px] font-bold text-white shadow-xs',
              meta.accent,
            )}
          >
            Stage {meta.step}
          </span>
          <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
            {meta.title}
          </span>
        </div>
        <div className="rounded-lg border border-indigo-200/80 bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 dark:border-indigo-400/25 dark:bg-slate-900/80 dark:text-indigo-300">
          {meta.metricLabel}: <span className="font-mono font-bold">{meta.metricValue}</span>
        </div>
      </div>

      {/* Stage Body — Morphs smoothly by `safeStage` */}
      <div className="relative z-10 my-3 flex flex-1 flex-col justify-center">
        {safeStage === 0 && (
          <div
            className={cn(
              'space-y-2.5',
              !reducedMotion && 'transition-all duration-300',
            )}
          >
            <div className="text-xs text-slate-600 dark:text-slate-300">{meta.subtitle}</div>
            <div className="grid grid-cols-2 gap-2">
              {[
                { ev: 'route_change', detail: '/checkout/payment', badge: 'Auto' },
                { ev: 'button_click', detail: '#pay-now-cta', badge: 'Auto' },
                { ev: 'api_response', detail: 'POST /orders 200', badge: '42 ms' },
                { ev: 'field_masked', detail: 'email -> [redacted]', badge: 'Edge PII' },
              ].map((row, idx) => (
                <div
                  key={row.ev}
                  className="rounded-xl border border-indigo-200/80 bg-white/95 p-2.5 shadow-xs dark:border-indigo-400/20 dark:bg-slate-900/85"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-mono text-[11px] font-bold text-indigo-600 dark:text-indigo-300">
                      {row.ev}
                    </span>
                    <span
                      className={cn(
                        'rounded px-1.5 py-0.5 text-[10px] font-semibold',
                        idx === 3
                          ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                          : 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300',
                      )}
                    >
                      {row.badge}
                    </span>
                  </div>
                  <div className="mt-1 truncate font-mono text-[10.5px] text-slate-500 dark:text-slate-400">
                    {row.detail}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {safeStage === 1 && (
          <div className="space-y-3">
            <div className="text-xs text-slate-600 dark:text-slate-300">{meta.subtitle}</div>
            <div className="space-y-2 rounded-2xl border border-indigo-200/80 bg-white/95 p-3.5 shadow-xs dark:border-indigo-400/20 dark:bg-slate-900/85">
              {[
                { label: '1. Product Page Viewed', pct: 100, count: '24,810' },
                { label: '2. Started Trial Form', pct: 68, count: '16,870' },
                { label: '3. SDK Key Generated', pct: 49, count: '12,156' },
                { label: '4. First Event Verified', pct: 41.8, count: '10,370' },
              ].map((step) => (
                <div key={step.label} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                    <span>{step.label}</span>
                    <span className="font-mono text-indigo-600 dark:text-indigo-300">
                      {step.pct}% ({step.count})
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-500"
                      style={{ width: `${step.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {safeStage === 2 && (
          <div className="space-y-3">
            <div className="text-xs text-slate-600 dark:text-slate-300">{meta.subtitle}</div>
            <div className="rounded-2xl border border-violet-300/80 bg-white/95 p-3.5 shadow-xs dark:border-violet-400/25 dark:bg-slate-900/85">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-rose-600 dark:text-rose-400">
                  <SiteIcon name="sparkles" className="h-3.5 w-3.5" />
                  Anomaly Detected (+210% drop-off)
                </span>
                <span className="font-mono text-[10.5px] text-slate-500 dark:text-slate-400">
                  iOS Safari · Viewport &lt; 390px
                </span>
              </div>
              <svg
                viewBox="0 0 320 74"
                className="mt-2 h-16 w-full"
                role="img"
                aria-label="Anomaly spike detection chart"
              >
                <defs>
                  <linearGradient id="engineSpikeFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity="0.32" />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M 8 56 C 48 54, 72 52, 112 50 C 148 49, 170 46, 196 14 C 218 44, 250 48, 312 46 L 312 70 L 8 70 Z"
                  fill="url(#engineSpikeFill)"
                />
                <path
                  d="M 8 56 C 48 54, 72 52, 112 50 C 148 49, 170 46, 196 14 C 218 44, 250 48, 312 46"
                  fill="none"
                  stroke="#6366f1"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <circle cx="196" cy="14" r="5" fill="#7c3aed" stroke="#fff" strokeWidth="2" />
              </svg>
              <p className="mt-1.5 rounded-lg bg-indigo-50/90 px-2.5 py-1.5 text-[11px] font-medium text-slate-700 dark:bg-indigo-500/10 dark:text-slate-200">
                Summary: Pay CTA overlapped by sticky footer on small iOS screens after deploy v2.14.
              </p>
            </div>
          </div>
        )}

        {safeStage === 3 && (
          <div className="space-y-3">
            <div className="text-xs text-slate-600 dark:text-slate-300">{meta.subtitle}</div>
            <div className="space-y-2">
              <div className="flex items-center justify-between rounded-xl border border-indigo-300/80 bg-indigo-50/90 px-3 py-2 text-xs font-bold text-indigo-800 dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-200">
                <span>Trigger: Checkout Anomaly &gt; 2σ</span>
                <span className="font-mono text-[10.5px]">Rule #14</span>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {[
                  { target: 'Slack #ops', status: 'Posted in 90ms' },
                  { target: 'Webhook', status: '200 OK signed' },
                  { target: 'Salesforce', status: 'Account flagged' },
                ].map((dest) => (
                  <div
                    key={dest.target}
                    className="rounded-xl border border-emerald-300/70 bg-white/95 p-2.5 shadow-xs dark:border-emerald-400/30 dark:bg-slate-900/85"
                  >
                    <div className="flex items-center gap-1.5 text-[11.5px] font-bold text-slate-900 dark:text-slate-100">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      {dest.target}
                    </div>
                    <div className="mt-1 font-mono text-[10.5px] text-emerald-700 dark:text-emerald-300">
                      {dest.status}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Interactive Stage Pills */}
      <div className="relative z-10 flex flex-wrap items-center gap-1.5 border-t border-indigo-200/70 pt-3 dark:border-slate-800">
        {ENGINE_META.map((item, idx) => {
          const active = idx === safeStage;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => onSelectStage?.(idx)}
              className={cn(
                'rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-all',
                active
                  ? 'border-indigo-500 bg-indigo-600 text-white dark:border-indigo-400 dark:bg-indigo-500'
                  : 'border-slate-200/90 bg-white/80 text-slate-600 hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-300',
              )}
            >
              {item.step} · {item.key.toUpperCase()}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ============================================================================
   3. Integrations Hub Visual: Interactive SDKs -> Vetra Core -> Destinations
   ============================================================================ */

interface Point {
  x: number;
  y: number;
}

export function LandingHubVisual({ items }: { items: IntegrationPreviewItem[] }) {
  const reducedMotion = usePrefersReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const coreRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<Record<string, HTMLElement | null>>({});

  const sources = useMemo(() => items.slice(0, 3), [items]);
  const destinations = useMemo(() => items.slice(3, 6), [items]);

  const [activeSlug, setActiveSlug] = useState<string | null>(items[0]?.slug ?? null);
  const [paths, setPaths] = useState<{ slug: string; d: string; side: 'left' | 'right' }[]>([]);
  const svgBaseId = useId();

  const recomputePaths = useCallback(() => {
    const container = containerRef.current;
    const core = coreRef.current;
    if (!container || !core) return;
    const cRect = container.getBoundingClientRect();
    const hubRect = core.getBoundingClientRect();
    if (cRect.width === 0 || hubRect.width === 0) return;

    const hubLeft: Point = {
      x: hubRect.left - cRect.left,
      y: hubRect.top + hubRect.height / 2 - cRect.top,
    };
    const hubRight: Point = {
      x: hubRect.right - cRect.left,
      y: hubRect.top + hubRect.height / 2 - cRect.top,
    };

    const nextPaths: { slug: string; d: string; side: 'left' | 'right' }[] = [];

    sources.forEach((item) => {
      const el = nodeRefs.current[item.slug];
      if (!el) return;
      const r = el.getBoundingClientRect();
      const start: Point = {
        x: r.right - cRect.left,
        y: r.top + r.height / 2 - cRect.top,
      };
      const midX = (start.x + hubLeft.x) / 2;
      nextPaths.push({
        slug: item.slug,
        side: 'left',
        d: `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} C ${midX.toFixed(1)} ${start.y.toFixed(1)}, ${midX.toFixed(1)} ${hubLeft.y.toFixed(1)}, ${hubLeft.x.toFixed(1)} ${hubLeft.y.toFixed(1)}`,
      });
    });

    destinations.forEach((item) => {
      const el = nodeRefs.current[item.slug];
      if (!el) return;
      const r = el.getBoundingClientRect();
      const end: Point = {
        x: r.left - cRect.left,
        y: r.top + r.height / 2 - cRect.top,
      };
      const midX = (hubRight.x + end.x) / 2;
      nextPaths.push({
        slug: item.slug,
        side: 'right',
        d: `M ${hubRight.x.toFixed(1)} ${hubRight.y.toFixed(1)} C ${midX.toFixed(1)} ${hubRight.y.toFixed(1)}, ${midX.toFixed(1)} ${end.y.toFixed(1)}, ${end.x.toFixed(1)} ${end.y.toFixed(1)}`,
      });
    });

    setPaths(nextPaths);
  }, [sources, destinations]);

  useEffect(() => {
    recomputePaths();
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => recomputePaths());
    ro.observe(container);
    return () => ro.disconnect();
  }, [recomputePaths]);

  const activeItem = items.find((i) => i.slug === activeSlug) ?? items[0];

  return (
    <div className="lpx-container">
      <div
        ref={containerRef}
        className="relative overflow-hidden rounded-[28px] border border-indigo-200/80 bg-gradient-to-br from-white via-indigo-50/50 to-violet-50/70 p-5 shadow-xl shadow-indigo-950/5 sm:p-8 dark:border-indigo-400/20 dark:from-[#0b1128] dark:via-[#0d1536] dark:to-[#07071a] dark:shadow-black/45"
      >
        {/* Subtle radial glow behind Vetra Core */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 48%, rgba(99,102,241,0.16), transparent 55%)',
          }}
        />

        {/* Desktop Curved Connection Beams */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden h-full w-full md:block"
        >
          {paths.map((p) => {
            const highlighted = !activeSlug || p.slug === activeSlug;
            const pathId = `${svgBaseId}-${p.slug}`;
            return (
              <g key={p.slug}>
                <path
                  id={pathId}
                  d={p.d}
                  fill="none"
                  stroke={highlighted ? '#6366f1' : '#94a3b8'}
                  strokeWidth={p.slug === activeSlug ? 2.5 : 1.5}
                  strokeOpacity={p.slug === activeSlug ? 0.9 : highlighted ? 0.45 : 0.22}
                  strokeDasharray={p.slug === activeSlug ? undefined : '5 5'}
                  className="transition-all duration-300"
                />
                {!reducedMotion && p.slug === activeSlug && (
                  <circle r="4" fill="#7c3aed">
                    <animateMotion dur="1.9s" repeatCount="indefinite" path={p.d} />
                  </circle>
                )}
              </g>
            );
          })}
        </svg>

        {/* 3-Column Topology Grid */}
        <div className="relative z-10 grid grid-cols-1 items-center gap-6 md:grid-cols-3 md:gap-8">
          {/* Left: Capture SDKs */}
          <div className="space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
              SDK Sources
            </div>
            {sources.map((item) => {
              const active = item.slug === activeSlug;
              return (
                <button
                  key={item.slug}
                  ref={(el) => {
                    nodeRefs.current[item.slug] = el;
                  }}
                  type="button"
                  onMouseEnter={() => setActiveSlug(item.slug)}
                  onFocus={() => setActiveSlug(item.slug)}
                  onClick={() => setActiveSlug(item.slug)}
                  className={cn(
                    'flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition-all',
                    active
                      ? 'border-indigo-500 bg-white shadow-md shadow-indigo-500/15 dark:border-indigo-400 dark:bg-slate-900'
                      : 'border-slate-200/90 bg-white/85 hover:border-indigo-300 dark:border-slate-700/80 dark:bg-slate-900/75',
                  )}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200/80 bg-slate-50 dark:border-slate-700 dark:bg-slate-800"
                      style={{ color: item.color }}
                    >
                      <SiteIcon name={item.icon} className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-bold text-slate-900 dark:text-slate-100">
                        {item.name}
                      </div>
                      <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                        {item.category}
                      </div>
                    </div>
                  </div>
                  <span
                    className={cn(
                      'h-2 w-2 shrink-0 rounded-full',
                      active ? 'bg-indigo-600 dark:bg-indigo-400' : 'bg-slate-300 dark:bg-slate-600',
                    )}
                  />
                </button>
              );
            })}
          </div>

          {/* Center: Vetra Hub Core */}
          <div className="flex flex-col items-center justify-center">
            <div
              ref={coreRef}
              className="relative flex w-full max-w-[260px] flex-col items-center rounded-3xl border border-indigo-400/50 bg-white/95 p-5 text-center shadow-lg shadow-indigo-600/10 dark:border-indigo-400/35 dark:bg-slate-900/95"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-600/30">
                <LogoMark className="h-7 w-7" />
              </div>
              <div className="mt-3 text-sm font-extrabold tracking-tight text-slate-900 dark:text-white">
                VETRA EVENT HUB
              </div>
              <div className="mt-1 text-[11.5px] text-slate-600 dark:text-slate-300">
                Mask PII · Enrich Context · Route Live
              </div>
              <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                {['Schema Check', 'Retry Queue', '< 1s'].map((chip) => (
                  <span
                    key={chip}
                    className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Connected Destinations */}
          <div className="space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
              Sync Destinations
            </div>
            {destinations.map((item) => {
              const active = item.slug === activeSlug;
              return (
                <button
                  key={item.slug}
                  ref={(el) => {
                    nodeRefs.current[item.slug] = el;
                  }}
                  type="button"
                  onMouseEnter={() => setActiveSlug(item.slug)}
                  onFocus={() => setActiveSlug(item.slug)}
                  onClick={() => setActiveSlug(item.slug)}
                  className={cn(
                    'flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition-all',
                    active
                      ? 'border-violet-500 bg-white shadow-md shadow-violet-500/15 dark:border-violet-400 dark:bg-slate-900'
                      : 'border-slate-200/90 bg-white/85 hover:border-violet-300 dark:border-slate-700/80 dark:bg-slate-900/75',
                  )}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200/80 bg-slate-50 dark:border-slate-700 dark:bg-slate-800"
                      style={{ color: item.color }}
                    >
                      <SiteIcon name={item.icon} className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-bold text-slate-900 dark:text-slate-100">
                        {item.name}
                      </div>
                      <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                        {item.category}
                      </div>
                    </div>
                  </div>
                  <span
                    className={cn(
                      'h-2 w-2 shrink-0 rounded-full',
                      active ? 'bg-violet-600 dark:bg-violet-400' : 'bg-slate-300 dark:bg-slate-600',
                    )}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Highlighted Integration Preview Strip */}
        {activeItem && (
          <div className="relative z-10 mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-200/80 bg-white/90 px-4 py-3 text-xs dark:border-slate-700/80 dark:bg-slate-900/85">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800"
                style={{ color: activeItem.color }}
              >
                <SiteIcon name={activeItem.icon} className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <div className="font-bold text-slate-900 dark:text-slate-100">
                  {activeItem.name}{' '}
                  <span className="ml-1 font-medium text-indigo-600 dark:text-indigo-300">
                    · {activeItem.category}
                  </span>
                </div>
                <p className="truncate text-slate-600 dark:text-slate-300">{activeItem.summary}</p>
              </div>
            </div>
            <Link
              to={`/integrations/${activeItem.slug}`}
              className="inline-flex shrink-0 items-center gap-1 rounded-full bg-indigo-600 px-3.5 py-1.5 text-[11.5px] font-semibold text-white transition hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
            >
              View integration -&gt;
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
