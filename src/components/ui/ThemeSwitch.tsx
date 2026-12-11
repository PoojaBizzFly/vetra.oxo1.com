import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme, type Theme } from '../../hooks/useTheme';
import { cn } from '../../lib/utils';

const OPTIONS: { value: Theme; label: string; Icon: typeof Sun }[] = [
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'dark', label: 'Dark', Icon: Moon },
];

/**
 * Light / Dark switch for the footers. It drives the one global theme (hooks/useTheme), the same state the
 * header button uses, so every page, section and component follows whichever control was used last.
 */
export function ThemeSwitch({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  // Prerendered HTML is built with the default theme and hydration keeps server attributes, so remount once on the
  // client to show the real (saved) theme.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return (
    <div key={mounted ? 'client' : 'server'} role="radiogroup" aria-label="Colour theme" className={cn('inline-flex items-center gap-1 rounded-full border border-line bg-card p-1 dark:border-white/10 dark:bg-white/[0.04]', className)}>
      {OPTIONS.map(({ value, label, Icon }) => {
        const on = theme === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => setTheme(value)}
            className={cn(
              'focus-ring inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors',
              on ? 'bg-brand text-white shadow-[0_6px_16px_-8px_rgb(79_70_229/0.8)]' : 'text-muted hover:text-fg',
            )}
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            {label}
          </button>
        );
      })}
    </div>
  );
}
