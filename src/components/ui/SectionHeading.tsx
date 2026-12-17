import type { ReactNode } from 'react';
import { Reveal } from './Reveal';
import { cn } from '../../lib/utils';
import { Accent, TC } from '../../lib/titleCase';
import { useT } from '../../i18n';

export function SectionHeading({ eyebrow, title, subtitle, align = 'center', className }: {
  eyebrow?: string; title: ReactNode; subtitle?: ReactNode; align?: 'center' | 'left'; className?: string;
}) {
  const t = useT();
  return (
    <Reveal className={cn('max-w-3xl', align === 'center' && 'mx-auto text-center', className)}>
      {eyebrow && (
        <span className="eyebrow">
          <span className="h-1.5 w-1.5 rounded-full bg-pulse" />
          <TC>{eyebrow}</TC>
        </span>
      )}
      <h2 className="mt-4 text-3xl font-bold tracking-tight text-fg sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]"><Accent>{title}</Accent></h2>
      {subtitle && <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">{typeof subtitle === 'string' ? t(subtitle) : subtitle}</p>}
    </Reveal>
  );
}
