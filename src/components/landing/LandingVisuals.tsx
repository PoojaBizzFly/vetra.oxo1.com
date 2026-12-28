import { useEffect, useState } from 'react';
import { Icon as SiteIcon } from '../ui/Icon';
import { cn } from '../../lib/utils';

export type DemoPhase = 'idle' | 'zoom' | 'scan' | 'done';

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

/** Straight vertical connector between two demo stages; dashes flow downward while that hop is active. */
function FlowLink({ on, color }: { on: boolean; color: string }) {
  return (
    <svg width="4" height="24" viewBox="0 0 4 24" aria-hidden="true" className="overflow-visible">
      <line x1="2" y1="0" x2="2" y2="24" stroke="currentColor" strokeWidth="1" className="text-indigo-300/80 dark:text-indigo-500/40" />
      {on && <line x1="2" y1="0" x2="2" y2="24" stroke={color} strokeWidth="2.5" strokeLinecap="round" className="i3-flow" />}
    </svg>
  );
}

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
          <FlowLink on={phase !== 'idle' && !reducedMotion} color="#6366f1" />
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
          <FlowLink on={stepIdx >= 2 && !reducedMotion} color="#8b5cf6" />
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
