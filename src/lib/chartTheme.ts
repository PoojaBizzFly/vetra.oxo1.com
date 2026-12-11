/**
 * Categorical series palette, validated with the dataviz validator
 * (fixed order, never cycled). Dark steps validated against #0B1120, light against #FFFFFF.
 */
export const SERIES = {
  dark: ['#818cf8', '#BFDBFE', '#4f46e5', '#a78bfa'],
  light: ['#4f46e5', '#a5b4fc', '#1E3A8A', '#3b82f6'],
} as const;

export function chartTokens(theme: 'dark' | 'light') {
  const dark = theme === 'dark';
  return {
    series: SERIES[theme],
    grid: dark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.08)',
    axis: dark ? '#6B7591' : '#64748B',
    surface: dark ? '#0B1120' : '#FFFFFF',
    tooltipBg: dark ? '#111A33' : '#FFFFFF',
    tooltipBorder: dark ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.12)',
    text: dark ? '#E8ECF7' : '#0F172A',
  };
}
