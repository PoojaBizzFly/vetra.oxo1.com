import { useTheme } from '../../hooks/useTheme';
import { chartTokens } from '../../lib/chartTheme';

interface Item { name?: string | number; value?: number | string; color?: string; dataKey?: string | number }

/** Shared recharts tooltip: text in text tokens, a colored swatch carries series identity. */
export function ChartTooltip({ active, payload, label, unit = '' }: { active?: boolean; payload?: readonly Item[]; label?: string | number; unit?: string }) {
  const { theme } = useTheme();
  const t = chartTokens(theme);
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border px-3 py-2 text-xs shadow-xl" style={{ background: t.tooltipBg, borderColor: t.tooltipBorder, color: t.text }}>
      {label !== undefined && <p className="mb-1 font-semibold">{label}</p>}
      {payload.map((p) => (
        <p key={String(p.dataKey ?? p.name)} className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-sm" style={{ background: p.color }} />
          <span className="opacity-75">{p.name}</span>
          <span className="ml-auto pl-3 font-mono font-semibold">
            {typeof p.value === 'number' ? p.value.toLocaleString('en-US') : p.value}{unit}
          </span>
        </p>
      ))}
    </div>
  );
}

export function useChartTokens() {
  const { theme } = useTheme();
  return chartTokens(theme);
}
