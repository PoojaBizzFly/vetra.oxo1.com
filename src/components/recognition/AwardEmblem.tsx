import { useId } from 'react';
import { Award as AwardGlyphIcon, Medal, Star, Trophy } from 'lucide-react';
import type { Award, AwardIcon } from '../../data/awards';
import { cn } from '../../lib/utils';

const GLYPH: Record<AwardIcon, typeof Trophy> = { trophy: Trophy, star: Star, medal: Medal, laurel: AwardGlyphIcon };
const f = (n: number) => n.toFixed(2);
/** SVG-safe id from React's useId (which may contain characters that break url(#id)). */
const useSvgId = (p: string) => `${p}${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

/** The award's glyph (or its own artwork: self-hosted HD WebP with alt text). */
export function AwardGlyph({ award, size = 22 }: { award: Award; size?: number }) {
  if (award.image) {
    return <img src={award.image.src} alt={award.image.alt} width={size} height={size} loading="lazy" decoding="async" className="object-contain" style={{ width: size, height: size }} />;
  }
  const G = GLYPH[award.icon];
  return <G style={{ width: size, height: size }} strokeWidth={1.9} aria-hidden="true" />;
}

// Laurel branch: leaves along a quadratic stem that bows outwards. `flip` mirrors it for the right-hand side.
const P0 = [16, 46], P1 = [-2, 28], P2 = [14, 4];
const at = (t: number) => [0, 1].map((k) => (1 - t) ** 2 * P0[k] + 2 * (1 - t) * t * P1[k] + t ** 2 * P2[k]);
const tan = (t: number) => [0, 1].map((k) => 2 * (1 - t) * (P1[k] - P0[k]) + 2 * t * (P2[k] - P1[k]));
const LEAVES = [0.12, 0.3, 0.48, 0.66, 0.84].flatMap((t) => {
  const [x, y] = at(t); const [dx, dy] = tan(t);
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  return [{ x, y, r: ang - 50 }, { x, y, r: ang + 230 }];
});

/** Gold laurel branch (decorative). */
export function Laurel({ flip, size = 30, className }: { flip?: boolean; size?: number; className?: string }) {
  const id = useSvgId('vlg');
  return (
    <svg className={cn('shrink-0', className)} width={size * 0.62} height={size} viewBox="-6 0 30 50" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id} x1="0" y1="1" x2="0.4" y2="0">
          <stop offset="0" stopColor="#b45309" /><stop offset=".5" stopColor="#f59e0b" /><stop offset="1" stopColor="#fcd34d" />
        </linearGradient>
      </defs>
      <g transform={flip ? 'translate(18 0) scale(-1 1)' : undefined}>
        <path d={`M${P0.join(' ')} Q${P1.join(' ')} ${P2.join(' ')}`} fill="none" stroke={`url(#${id})`} strokeWidth="1.6" strokeLinecap="round" />
        {LEAVES.map((l, i) => (
          <ellipse key={i} cx={f(l.x)} cy={f(l.y)} rx="2.4" ry="5.6" fill={`url(#${id})`} transform={`rotate(${f(l.r)} ${f(l.x)} ${f(l.y)}) translate(0 -4.6)`} />
        ))}
        <ellipse cx="14" cy="2.6" rx="2.2" ry="4.2" fill={`url(#${id})`} transform="rotate(20 14 4)" />
      </g>
    </svg>
  );
}

// Seal: notched rim (56 points on two radii) and a laurel ring open at the top and bottom.
const RIM = Array.from({ length: 56 }, (_, i) => {
  const a = (i / 56) * Math.PI * 2 - Math.PI / 2;
  const r = i % 2 ? 54.5 : 58.5;
  return `${f(60 + r * Math.cos(a))},${f(60 + r * Math.sin(a))}`;
}).join(' ');
// Laurel wreath: two branches (stem arc of radius 37 from the bottom up each side), each with paired leaves that
// grow upwards along the stem, one tilted out and one in. The right branch mirrors the left.
const R = 37, rad = (d: number) => (d * Math.PI) / 180;
const pt = (d: number, r = R) => [60 + r * Math.cos(rad(d)), 60 + r * Math.sin(rad(d))];
const RING = [0, 1].flatMap((side) =>
  Array.from({ length: 6 }, (_, i) => i).flatMap((i) => {
    const deg = 116 + i * 19, [px, py] = pt(deg);
    return [-38, 38].map((tilt) => {
      const axis = deg + 90 + tilt; // leaf direction: along the stem, tilted out (-) or in (+)
      let x = px + 4.6 * Math.cos(rad(axis)), y = py + 4.6 * Math.sin(rad(axis)), rot = axis - 90;
      if (side) { x = 120 - x; rot = -rot; }
      return { x, y, rot, o: 1 - i * 0.05 };
    });
  }),
);
const STEM = [0, 1].map((side) => {
  const [a, b] = [pt(108), pt(222)].map(([x, y]) => [side ? 120 - x : x, y]);
  return `M${f(a[0])} ${f(a[1])} A${R} ${R} 0 0 ${side ? 0 : 1} ${f(b[0])} ${f(b[1])}`;
});

/** Embossed metallic award seal (decorative) with the award's glyph in the centre. */
export function SealMedal({ award, size = 104 }: { award: Award; size?: number }) {
  const id = useSvgId('vsl');
  return (
    <span className="vaw-seal" style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 120 120" width={size} height={size} focusable="false">
        <defs>
          <linearGradient id={`${id}r`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff1c2" /><stop offset=".28" stopColor="#f5c451" /><stop offset=".55" stopColor="#b7791f" />
            <stop offset=".78" stopColor="#f8d777" /><stop offset="1" stopColor="#8a5a12" />
          </linearGradient>
          <radialGradient id={`${id}f`} cx=".38" cy=".3" r=".85">
            <stop offset="0" stopColor="#fffaf0" /><stop offset=".45" stopColor="#fbe3a0" /><stop offset="1" stopColor="#d69e2e" />
          </radialGradient>
          <linearGradient id={`${id}l`} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#92400e" /><stop offset="1" stopColor="#d97706" />
          </linearGradient>
        </defs>
        <polygon points={RIM} fill={`url(#${id}r)`} />
        <circle cx="60" cy="60" r="50" fill="none" stroke="#7c4a0b" strokeOpacity=".35" strokeWidth="1" />
        <circle cx="60" cy="60" r="48.5" fill={`url(#${id}f)`} />
        <circle cx="60" cy="60" r="47.5" fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth="1.2" />
        <circle cx="60" cy="60" r="44" fill="none" stroke="#a16207" strokeOpacity=".35" strokeWidth=".8" strokeDasharray="1.5 2.5" />
        {STEM.map((d, i) => <path key={i} d={d} fill="none" stroke={`url(#${id}l)`} strokeWidth="1.3" strokeLinecap="round" />)}
        {RING.map((l, i) => (
          <ellipse key={i} cx={f(l.x)} cy={f(l.y)} rx="2.1" ry="5.2" fill={`url(#${id}l)`} opacity={f(l.o)} transform={`rotate(${f(l.rot)} ${f(l.x)} ${f(l.y)})`} />
        ))}
        <ellipse cx="46" cy="34" rx="16" ry="7" fill="#fff" opacity=".35" transform="rotate(-28 46 34)" />
      </svg>
      <span className="vaw-seal-c"><AwardGlyph award={award} size={Math.round(size * 0.29)} /></span>
    </span>
  );
}

/**
 * Compact gold medal (used on /recognition cards): the badge artwork when the award has an image, otherwise a
 * metallic disc with the award's glyph.
 */
export function AwardEmblem({ award, size = 52, className }: { award: Award; size?: number; className?: string }) {
  if (award.image) return <AwardGlyph award={award} size={size} />;
  const G = GLYPH[award.icon];
  return (
    <span
      className={cn(
        'relative grid shrink-0 place-items-center rounded-full border border-amber-300 bg-[radial-gradient(circle_at_32%_28%,#fffbeb,#fde68a_55%,#f59e0b)] text-amber-800 shadow-[inset_0_-3px_6px_rgba(180,83,9,0.28),0_6px_16px_-6px_rgba(217,119,6,0.55)]',
        'dark:border-amber-400/60 dark:bg-[radial-gradient(circle_at_32%_28%,#fde68a,#f59e0b_58%,#92400e)] dark:text-amber-950',
        className,
      )}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <span className="absolute inset-[4px] rounded-full border border-dashed border-amber-700/30" />
      <G style={{ width: size * 0.42, height: size * 0.42 }} strokeWidth={1.9} />
    </span>
  );
}
