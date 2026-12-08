import { CURRENCIES, setCurrency, type CurrencyCode } from '../../lib/currency';
import { cn } from '../../lib/utils';

/** Segmented control for the display currency. */
export function CurrencySwitcher({ value, className }: { value: CurrencyCode; className?: string }) {
  return (
    <div className={cn('inline-flex items-center gap-1 rounded-full border border-line bg-bg/60 p-1 text-xs', className)} role="radiogroup" aria-label="Currency">
      {CURRENCIES.map((c) => (
        <button
          key={c.code}
          role="radio"
          aria-checked={value === c.code}
          title={c.label}
          onClick={() => setCurrency(c.code)}
          className={cn('rounded-full px-3 py-1.5 font-semibold transition', value === c.code ? 'bg-brand text-white shadow-sm' : 'text-muted hover:text-fg')}
        >
          <span aria-hidden="true">{c.symbol}</span> {c.code}
        </button>
      ))}
    </div>
  );
}
