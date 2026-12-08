import { useCountUp } from '../../hooks/useCountUp';

export function Counter({ value, decimals = 0, prefix = '', suffix = '', className }: {
  value: number; decimals?: number; prefix?: string; suffix?: string; className?: string;
}) {
  const { ref, value: v } = useCountUp(value);
  return (
    <span ref={ref} className={className}>
      {prefix}{v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}{suffix}
    </span>
  );
}
