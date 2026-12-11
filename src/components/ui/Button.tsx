import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { cn } from '../../lib/utils';

type Variant = 'primary' | 'secondary' | 'ghost' | 'outline';
type Size = 'sm' | 'md' | 'lg';

const base = 'focus-ring inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-semibold transition-all duration-200 disabled:pointer-events-none disabled:opacity-60';
const variants: Record<Variant, string> = {
  primary: 'bg-gradient-to-r from-brand to-cobalt text-white shadow-lg shadow-brand/30 hover:shadow-brand/50 hover:-translate-y-0.5 hover:brightness-110',
  secondary: 'bg-card text-fg border border-line hover:border-brand/50 hover:-translate-y-0.5',
  outline: 'border border-brand/50 text-fg hover:bg-brand/10',
  ghost: 'text-muted hover:text-fg hover:bg-fg/5',
};
const sizes: Record<Size, string> = { sm: 'h-9 px-3.5 text-sm', md: 'h-11 px-5 text-sm', lg: 'h-12 px-6 text-base' };

export function buttonClass(variant: Variant = 'primary', size: Size = 'md', className?: string) {
  // Large buttons are the page's main calls to action: they get the magnetic hover pull (see MotionEnhancers).
  return cn(base, variants[variant], sizes[size], size === 'lg' && 'btn-magnetic', className);
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> { variant?: Variant; size?: Size }

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', className, type = 'button', ...rest }, ref,
) {
  return <button ref={ref} type={type} className={buttonClass(variant, size, className)} {...rest} />;
});

interface ButtonLinkProps extends LinkProps { variant?: Variant; size?: Size; children: ReactNode }

export function ButtonLink({ variant = 'primary', size = 'md', className, ...rest }: ButtonLinkProps) {
  return <Link className={buttonClass(variant, size, typeof className === 'string' ? className : undefined)} {...rest} />;
}
