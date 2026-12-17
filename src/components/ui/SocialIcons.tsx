import { SOCIAL_BAR } from '../../data/site';
import { cn } from '../../lib/utils';

/** Official brand glyphs (Simple Icons; LinkedIn and Facebook as their bare "in" and "f", since the tile is the badge), 24×24. Each sits on its own brand-coloured tile (BRAND). */
const PATHS = {
  LinkedIn: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286ZM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125ZM7.119 20.452H3.555V9h3.564v11.452Z',
  X: 'M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.67l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23Zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64Z',
  Facebook: 'M15.12 5.32H17V2.14A24.4 24.4 0 0 0 14.26 2c-2.72 0-4.58 1.66-4.58 4.7v2.8H6.6v3.56h3.08V22h3.7v-8.94h3.06l.46-3.56h-3.52V7.05c0-1.03.28-1.73 1.74-1.73Z',
  Instagram: 'M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.72 3.72 0 0 1-1.38-.9 3.72 3.72 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.42 2.17 8.8 2.16 12 2.16M12 0C8.74 0 8.33.01 7.05.07 5.78.13 4.9.33 4.14.63c-.79.3-1.46.72-2.12 1.38A5.86 5.86 0 0 0 .63 4.14C.33 4.9.13 5.78.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.06 1.27.26 2.15.56 2.91.3.79.72 1.46 1.38 2.12a5.86 5.86 0 0 0 2.13 1.38c.76.3 1.64.5 2.91.56C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c1.27-.06 2.15-.26 2.91-.56a5.86 5.86 0 0 0 2.12-1.38 5.86 5.86 0 0 0 1.38-2.12c.3-.76.5-1.64.56-2.91.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.06-1.27-.26-2.15-.56-2.91a5.86 5.86 0 0 0-1.38-2.13A5.86 5.86 0 0 0 19.86.63C19.1.33 18.22.13 16.95.07 15.67.01 15.26 0 12 0Zm0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32ZM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm6.4-11.85a1.44 1.44 0 1 0 0 2.88 1.44 1.44 0 0 0 0-2.88Z',
} as const;

/** The standard tile on every site: 44×44px, 10px radius, brand fill, no shadow; hover lifts 2px and brightens. Colours come from BRAND, never from the theme. */
export const SOCIAL_ITEM = 'focus-ring flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border transition-[transform,filter] duration-200 hover:-translate-y-0.5 hover:brightness-110 motion-reduce:transition-none motion-reduce:hover:translate-y-0';

/** Standard order: Facebook · Instagram · LinkedIn · X (· YouTube, not on this site), then the site's other channels. */
const ORDER = ['Facebook', 'Instagram', 'LinkedIn', 'X', 'Email'] as const;

/** Standard brand fills, the same in light and dark mode; glyphs are white. */
const BRAND = {
  LinkedIn: 'border-transparent bg-[#0A66C2] text-white',
  X: 'border-white/[0.18] bg-[#000000] text-white',
  Facebook: 'border-transparent bg-[#1877F2] text-white',
  Instagram: 'border-transparent bg-origin-border bg-[linear-gradient(to_top_right,#FEDA75,#FA7E1E,#D62976,#962FBF,#4F5BD5)] text-white',
  Email: 'border-transparent bg-[#EA4335]',
} as const;

/** The Email tile's envelope: white body, dark red flap and lighter folds, drawn with fixed colours (never themed). */
const Envelope = () => (
  <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true" focusable="false">
    <rect x="3.5" y="6" width="17" height="12" rx="1.8" fill="#FFFFFF" />
    <path d="M4.3 17.2 9.9 11.9M19.7 17.2l-5.6-5.3" fill="none" stroke="#F4B4AE" strokeWidth="1.2" strokeLinecap="round" />
    <path d="M4.5 7.3 12 13l7.5-5.7" fill="none" stroke="#C5221F" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * The footer social bar in the standard order (Facebook, Instagram, LinkedIn, X), then Email, from SOCIAL_BAR (data/site.ts).
 * Profiles open in a new tab; Email is a mailto link. Used only in footers.
 * `itemClassName` replaces the layout (SOCIAL_ITEM) only; brand colours are always added.
 */
export function SocialIcons({ className, itemClassName }: { className?: string; itemClassName?: string }) {
  const cls = itemClassName ?? SOCIAL_ITEM;
  return (
    <div className={className}>
      {[...SOCIAL_BAR].sort((a, b) => ORDER.indexOf(a.name) - ORDER.indexOf(b.name)).map(({ name, label, title, href, external }) => (
        <a key={name} href={href} aria-label={label} title={title} data-social={name.toLowerCase()} className={cn(cls, BRAND[name])}
          {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
          {name === 'Email' ? <Envelope /> : <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true"><path d={PATHS[name]} /></svg>}
        </a>
      ))}
    </div>
  );
}
