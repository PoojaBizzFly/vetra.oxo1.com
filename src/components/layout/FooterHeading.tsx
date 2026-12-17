import { cn } from '../../lib/utils';
import { headingCls } from './footerStyles';

/**
 * Every footer group heading: the label, then a thin full-width divider with a short accent line
 * (24px × 2px) at its start. The first link sits 16px below the divider (mt-4 on the list).
 */
export function FooterHeading({ children, className }: { children: string; className?: string }) {
  return (
    <div className={className}>
      <p className={cn(headingCls, 'm-0')}>{children}</p>
      <div className="relative mt-2 h-px bg-line" aria-hidden="true">
        <span className="absolute start-0 top-1/2 h-0.5 w-6 -translate-y-1/2 rounded-full bg-gradient-to-r from-blue-600 to-cyan-400" />
      </div>
    </div>
  );
}
