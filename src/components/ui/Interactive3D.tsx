/**
 * Shared interactive-motion kit: pointer-driven 3D tilt with spring physics, layered parallax depth,
 * 3D flip tiles and draggable node boards. Used by the page-hero visuals (Scenes.tsx), the topic
 * scenes and the section visuals, so every page gets the same feel with different content.
 *
 * - Only `transform` / `opacity` animate (GPU-composited). No canvas loops, no particles.
 * - Mouse: hover tilts. Touch: tap tilts toward the finger and springs back; drag works on draggable
 *   parts (`touch-action: none` only on those parts, so the page still scrolls everywhere else).
 * - Reduced motion: tilt, idle sway and auto-play are off; content still renders complete.
 * - Off screen: `useInView` lets callers stop timers; `.i3-paused` stops CSS animations.
 * - Deterministic render (no randomness), so prerendered HTML hydrates cleanly.
 */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { m as motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { cn } from '../../lib/utils';

/** True while the element is on (or near) screen. Toggles `.i3-paused` so CSS loops stop off screen. */
export function useInView<T extends HTMLElement>(margin = '120px') {
  const ref = useRef<T>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => { setOn(e.isIntersecting); el.classList.toggle('i3-paused', !e.isIntersecting); }, { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [margin]);
  return { ref, on };
}

/** Runs `fn` every `ms` while `active`. */
export function useTicker(active: boolean, ms: number, fn: () => void) {
  const f = useRef(fn);
  f.current = fn;
  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => f.current(), ms);
    return () => window.clearInterval(id);
  }, [active, ms]);
}

const SPRING = { stiffness: 170, damping: 20, mass: 0.6 };

/**
 * Perspective box whose content tilts toward the pointer (rotateX / rotateY on a spring). Children are
 * laid out in 3D (`preserve-3d`), so `<Depth z={…}>` layers shift by different amounts: parallax depth.
 * `idle` adds a slow sway while nobody is pointing at it.
 */
export function TiltSurface({ children, className, max = 12, idle = true, perspective = 1100, label }: {
  children: ReactNode; className?: string; max?: number; idle?: boolean; perspective?: number; label?: string;
}) {
  const reduce = useReducedMotion();
  const rx = useSpring(0, SPRING);
  const ry = useSpring(0, SPRING);
  const [active, setActive] = useState(false);

  const aim = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    ry.set(Math.max(-1, Math.min(1, px * 2)) * max);
    rx.set(Math.max(-1, Math.min(1, -py * 2)) * max);
    setActive(true);
  };
  const reset = () => { rx.set(0); ry.set(0); setActive(false); };

  return (
    <div
      className={cn('i3-tilt relative h-full w-full', className)}
      style={{ perspective }}
      onPointerMove={(e) => e.pointerType === 'mouse' && aim(e)}
      onPointerDown={aim}
      onPointerLeave={reset}
      onPointerCancel={reset}
      onPointerUp={(e) => e.pointerType !== 'mouse' && reset()}
      aria-label={label}
      role={label ? 'img' : undefined}
    >
      <motion.div className="relative h-full w-full [transform-style:preserve-3d]" style={{ rotateX: rx, rotateY: ry }}>
        <div className={cn('relative h-full w-full [transform-style:preserve-3d]', idle && !reduce && !active && 'i3-sway')}>{children}</div>
      </motion.div>
    </div>
  );
}

/** A layer inside a TiltSurface, pushed `z` px toward the viewer (more z = more parallax). */
export function Depth({ z, className, style, children }: { z: number; className?: string; style?: CSSProperties; children: ReactNode }) {
  return (
    <div className={cn('absolute [transform-style:preserve-3d]', className)} style={{ ...style, transform: `translateZ(${z}px)` }}>
      {children}
    </div>
  );
}

/** Glass-card surface used by the visuals: readable on both themes. */
export function Panel({ className, style, children }: { className?: string; style?: CSSProperties; children?: ReactNode }) {
  return (
    <div
      className={cn('rounded-[3cqw] border border-line bg-card/95 text-fg shadow-[0_2.4cqw_6cqw_-2.4cqw_rgb(15_23_42/.32)] backdrop-blur-sm dark:bg-slate-900/90 dark:shadow-[0_2.4cqw_6cqw_-2cqw_rgb(0_0_0/.6)]', className)}
      style={style}
    >
      {children}
    </div>
  );
}

/**
 * 3D flip tile (rotateY 180°). Controlled (`flipped`) or self-managed. Click / tap / Enter / Space flips it;
 * on mouse devices hovering also flips when `hover` is set.
 */
export function FlipTile({ front, back, flipped, onToggle, className, hover = false, label }: {
  front: ReactNode; back: ReactNode; flipped?: boolean; onToggle?: () => void; className?: string; hover?: boolean; label?: string;
}) {
  const [own, setOwn] = useState(false);
  const isFlipped = flipped ?? own;
  const toggle = () => (onToggle ? onToggle() : setOwn((v) => !v));
  return (
    <div
      className={cn('i3-flip group relative [perspective:900px]', hover && 'i3-flip-hover', className)}
      role="button"
      tabIndex={0}
      aria-pressed={isFlipped}
      aria-label={label ? `${label}: ${isFlipped ? 'showing details' : 'flip for details'}` : undefined}
      onClick={toggle}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } }}
    >
      <div className={cn('i3-flip-inner relative h-full w-full [transform-style:preserve-3d]', isFlipped && 'is-flipped')}>
        <div className="absolute inset-0 [backface-visibility:hidden] [-webkit-backface-visibility:hidden]">{front}</div>
        <div className="absolute inset-0 [backface-visibility:hidden] [-webkit-backface-visibility:hidden] [transform:rotateY(180deg)]">{back}</div>
      </div>
    </div>
  );
}

export interface BoardNode { id: string; x: number; y: number; content: ReactNode }

function DragNode({ node, box, onMove }: { node: BoardNode; box: React.RefObject<HTMLDivElement | null>; onMove: (id: string, x: number, y: number) => void }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  return (
    <motion.div
      drag
      dragConstraints={box}
      dragElastic={0.08}
      dragMomentum={false}
      onDrag={() => onMove(node.id, x.get(), y.get())}
      whileDrag={{ scale: 1.06, zIndex: 5 }}
      className="absolute h-0 w-0"
      style={{ left: `${node.x}%`, top: `${node.y}%`, x, y }}
    >
      <div className="absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none select-none active:cursor-grabbing">{node.content}</div>
    </motion.div>
  );
}

/**
 * Board of draggable nodes joined by flowing connector curves that follow the nodes as they move.
 * Node positions are percentages of the board; links are [fromId, toId] pairs.
 */
export function DragBoard({ nodes, links, className, accent = '#6366f1', children }: {
  nodes: BoardNode[]; links: [string, string][]; className?: string; accent?: string; children?: ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [off, setOff] = useState<Record<string, [number, number]>>({});
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const at = (id: string) => {
    const n = nodes.find((v) => v.id === id)!;
    const o = off[id] ?? [0, 0];
    return [(n.x / 100) * size.w + o[0], (n.y / 100) * size.h + o[1]];
  };
  return (
    <div ref={box} className={cn('relative h-full w-full', className)}>
      {size.w > 0 && (
        <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
          {links.map(([a, b]) => {
            const [x1, y1] = at(a);
            const [x2, y2] = at(b);
            const dx = (x2 - x1) / 2;
            const d = `M${x1} ${y1} C${x1 + dx} ${y1} ${x2 - dx} ${y2} ${x2} ${y2}`;
            return (
              <g key={a + b}>
                <path d={d} fill="none" stroke="currentColor" className="text-line" strokeWidth="2" />
                <path d={d} fill="none" stroke={accent} strokeWidth="2" strokeLinecap="round" className="i3-flow" />
              </g>
            );
          })}
        </svg>
      )}
      {nodes.map((n) => (
        <DragNode key={n.id} node={n} box={box} onMove={(id, x, y) => setOff((o) => ({ ...o, [id]: [x, y] }))} />
      ))}
      {children}
    </div>
  );
}
