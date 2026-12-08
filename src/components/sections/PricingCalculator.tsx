import { useMemo, useState } from 'react';
import { m as motion } from 'framer-motion';
import { Check, Sparkles } from 'lucide-react';
import { Button } from '../ui/Button';
import { useModals } from '../../hooks/useModals';
import { cn, formatNumber } from '../../lib/utils';
import { formatMoney, useCurrency } from '../../lib/currency';

const MIN = 100_000;
const MAX = 50_000_000;
const STEPS = 200;

/** Logarithmic slider position → event volume, snapped to friendly numbers. */
function toVolume(pos: number) {
  if (pos >= STEPS) return MAX;
  const v = Math.exp(Math.log(MIN) + (pos / STEPS) * (Math.log(MAX) - Math.log(MIN)));
  const mag = Math.pow(10, Math.floor(Math.log10(v)) - 1);
  return Math.round(v / mag) * mag;
}
function toPos(volume: number) {
  return Math.round(((Math.log(volume) - Math.log(MIN)) / (Math.log(MAX) - Math.log(MIN))) * STEPS);
}

const TIERS = [
  { upTo: 1_000_000, rate: 0, label: 'First 1M events' },
  { upTo: 10_000_000, rate: 0.00009, label: '1M – 10M' },
  { upTo: 25_000_000, rate: 0.00006, label: '10M – 25M' },
  { upTo: Infinity, rate: 0.000035, label: '25M +' },
];

export function calcPrice(volume: number, seats: number, annual: boolean) {
  let remaining = volume;
  let prev = 0;
  const lines = TIERS.map((t) => {
    const inTier = Math.max(0, Math.min(remaining, t.upTo - prev));
    remaining -= inTier;
    prev = t.upTo;
    return { label: t.label, events: inTier, cost: inTier * t.rate };
  }).filter((l) => l.events > 0);
  const usage = lines.reduce((a, l) => a + l.cost, 0);
  const platform = volume <= 1_000_000 ? 0 : 99;
  const seatCost = Math.max(0, seats - 5) * 12;
  const subtotal = usage + platform + seatCost;
  const total = annual ? subtotal * 0.8 : subtotal;
  return { lines, usage, platform, seatCost, subtotal, total };
}

const PRESETS = [250_000, 1_000_000, 5_000_000, 20_000_000, 50_000_000];

export function PricingCalculator() {
  const { openAuth } = useModals();
  const currency = useCurrency();
  const formatCurrency = (n: number) => formatMoney(n, currency);
  const [pos, setPos] = useState(toPos(5_000_000));
  const [seats, setSeats] = useState(10);
  const [annual, setAnnual] = useState(true);
  const volume = toVolume(pos);
  const enterprise = volume >= MAX;
  const price = useMemo(() => calcPrice(volume, seats, annual), [volume, seats, annual]);
  const plan = volume <= 1_000_000 ? 'Starter' : volume < 25_000_000 ? 'Growth' : 'Scale';

  return (
    <div className="glass grid overflow-hidden lg:grid-cols-[1.4fr_1fr]">
      <div className="p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-semibold text-fg">Estimate your monthly cost</h3>
          <div className="flex items-center gap-2 rounded-full border border-line bg-bg/50 p-1 text-xs" role="radiogroup" aria-label="Billing period">
            {[false, true].map((a) => (
              <button key={String(a)} role="radio" aria-checked={annual === a} onClick={() => setAnnual(a)}
                className={cn('rounded-full px-3 py-1 font-medium transition', annual === a ? 'bg-brand text-white' : 'text-muted hover:text-fg')}>
                {a ? 'Annual · save 20%' : 'Monthly'}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8">
          <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
            <label htmlFor="volume" className="text-sm text-muted">Monthly tracked events</label>
            <motion.span key={volume} initial={{ y: -6, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="font-mono text-3xl font-bold text-fg">
              {enterprise ? '50M+' : formatNumber(volume)}
            </motion.span>
          </div>
          <input
            id="volume"
            type="range"
            min={0}
            max={STEPS}
            value={pos}
            onChange={(e) => setPos(Number(e.target.value))}
            aria-valuetext={`${enterprise ? '50 million or more' : volume.toLocaleString('en-US')} events per month`}
            className="mt-4 h-2 w-full cursor-pointer appearance-none rounded-full accent-brand"
            style={{ background: `linear-gradient(90deg, #2563EB 0%, #60A5FA ${(pos / STEPS) * 100}%, var(--line) ${(pos / STEPS) * 100}%)` }}
          />
          <div className="mt-3 flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button key={p} onClick={() => setPos(toPos(p))} className={cn('rounded-lg border px-2.5 py-1 font-mono text-xs transition', Math.abs(volume - p) / p < 0.03 ? 'border-brand bg-brand/10 text-fg' : 'border-line text-muted hover:text-fg')}>
                {p >= MAX ? '50M+' : formatNumber(p)}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8">
          <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
            <label htmlFor="seats" className="text-sm text-muted">Team seats <span className="text-subtle">(5 included)</span></label>
            <span className="font-mono text-lg font-semibold text-fg">{seats}</span>
          </div>
          <input id="seats" type="range" min={1} max={100} value={seats} onChange={(e) => setSeats(Number(e.target.value))} className="mt-3 w-full accent-brand" />
        </div>

        {!enterprise && (
          <div className="mt-8 overflow-hidden rounded-xl border border-line">
            <table className="w-full text-sm">
              <caption className="sr-only">Cost breakdown</caption>
              <tbody>
                {price.lines.map((l) => (
                  <tr key={l.label} className="border-b border-line last:border-0">
                    <td className="px-4 py-2 text-muted">{l.label}</td>
                    <td className="px-4 py-2 text-right font-mono text-xs text-subtle">{formatNumber(l.events)} ev</td>
                    <td className="px-4 py-2 text-right font-mono text-fg">{l.cost === 0 ? 'Free' : formatCurrency(l.cost)}</td>
                  </tr>
                ))}
                <tr className="border-b border-line"><td className="px-4 py-2 text-muted">Platform fee</td><td /><td className="px-4 py-2 text-right font-mono text-fg">{price.platform ? formatCurrency(price.platform) : 'Free'}</td></tr>
                <tr><td className="px-4 py-2 text-muted">Extra seats</td><td className="px-4 py-2 text-right font-mono text-xs text-subtle">{Math.max(0, seats - 5)} × {formatCurrency(12)}</td><td className="px-4 py-2 text-right font-mono text-fg">{formatCurrency(price.seatCost)}</td></tr>
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="relative flex flex-col justify-between border-t border-line bg-gradient-to-br from-brand/15 via-transparent to-pulse/10 p-6 sm:p-8 lg:border-l lg:border-t-0">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/15 px-3 py-1 text-xs font-semibold text-brand dark:text-blue-300">
            <Sparkles className="h-3.5 w-3.5" /> Recommended: {enterprise ? 'Enterprise' : plan}
          </span>
          <div className="mt-6">
            {enterprise ? (
              <>
                <p className="text-4xl font-bold text-fg">Custom</p>
                <p className="mt-2 text-sm text-muted">Volume discounts, committed-use pricing, dedicated infrastructure and a named success team.</p>
              </>
            ) : (
              <>
                <p className="text-sm text-muted">Estimated {annual ? 'monthly (billed annually)' : 'monthly'}</p>
                <motion.p key={Math.round(price.total)} initial={{ scale: 0.95, opacity: 0.4 }} animate={{ scale: 1, opacity: 1 }} className="mt-1 font-mono text-5xl font-bold text-fg">
                  {formatCurrency(price.total)}
                </motion.p>
                {annual && price.subtotal > 0 && <p className="mt-1 text-xs text-blue-600 dark:text-blue-400">You save {formatCurrency(price.subtotal * 0.2 * 12)} per year</p>}
                <p className="mt-2 text-xs text-subtle">≈ {formatCurrency((price.total / volume) * 1000)} per 1K events</p>
              </>
            )}
          </div>
          <ul className="mt-6 space-y-2 text-sm">
            {['Unlimited dashboards & reports', 'AI anomaly detection', 'Session replay (sampled)', 'All 70+ SDKs & integrations', enterprise ? 'SSO, SCIM & dedicated region' : '14-day free trial of every feature'].map((f) => (
              <li key={f} className="flex items-center gap-2 text-muted"><Check className="h-4 w-4 text-growth" />{f}</li>
            ))}
          </ul>
        </div>
        <Button size="lg" className="mt-8 w-full" onClick={() => openAuth(enterprise ? 'demo' : 'signup')}>
          {enterprise ? 'Talk to sales' : 'Start free trial'}
        </Button>
      </div>
    </div>
  );
}
