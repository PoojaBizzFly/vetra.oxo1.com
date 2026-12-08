import type { ReactNode } from 'react';
import { Lock } from 'lucide-react';
import { cn } from '../../lib/utils';

export function BrowserFrame({ url = 'app.vetra.oxo1.com/dashboard', children, className }: { url?: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn('glass overflow-hidden', className)}>
      <div className="flex items-center gap-3 border-b border-line bg-card-2/70 px-4 py-2.5">
        <div className="flex gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-blue-400/80" />
        </div>
        <div className="mx-auto flex min-w-0 max-w-md flex-1 items-center justify-center gap-1.5 rounded-md border border-line bg-bg/60 px-3 py-1 text-xs text-subtle">
          <Lock className="h-3 w-3 shrink-0" />
          <span className="truncate font-mono">{url}</span>
        </div>
        <span className="w-12" aria-hidden="true" />
      </div>
      <div className="relative">{children}</div>
    </div>
  );
}
