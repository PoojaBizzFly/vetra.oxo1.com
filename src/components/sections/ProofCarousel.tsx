import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { Icon, type IconName } from '../ui/Icon';
import { caseStudiesData } from '../../data/caseStudiesData';
import { solutionsData } from '../../data/solutionsData';
import { cn } from '../../lib/utils';
import { TC } from '../../lib/titleCase';

/**
 * One auto-playing carousel that pairs a customer outcome with the industry solutions behind it.
 * Each slide has its own entrance and its own abstract visual (no photos or people). Slides share
 * one grid cell, so the card always takes the height of the tallest slide: no layout shift.
 */

type Visual = 'bars' | 'meter' | 'alerts' | 'stream' | 'grid';
interface Slide { visual: Visual; label: string; icon: IconName; heading: string; caseSlug: string; metric: string; metricLabel: string; solutions: string[] }

const SLIDES: Slide[] = [
  { visual: 'bars', label: 'HR & Payroll', icon: 'briefcase', heading: 'Fewer Payroll Errors', caseSlug: 'northwind-hr-cloud', metric: '−63%', metricLabel: 'Payroll Errors', solutions: ['hr-and-payroll-systems', 'saas-platforms', 'enterprise-it-security'] },
  { visual: 'meter', label: 'EdTech', icon: 'edu', heading: 'More Courses Completed', caseSlug: 'lumen-learning', metric: '+41%', metricLabel: 'Course Completion', solutions: ['edtech-and-lms-systems', 'saas-platforms', 'ai-and-ml-products'] },
  { visual: 'alerts', label: 'Security & FinTech', icon: 'shieldCheck', heading: 'Fraud Stopped In Real Time', caseSlug: 'kestrel-pay', metric: '$4.2M', metricLabel: 'Fraud Prevented', solutions: ['fintech', 'enterprise-it-security', 'banking'] },
  { visual: 'stream', label: 'Developer Tools & AI/ML', icon: 'terminal', heading: 'Retention From CLI Insights', caseSlug: 'nimbus-devtools', metric: '+31%', metricLabel: '90-Day Retention', solutions: ['developer-tools', 'ai-and-ml-products', 'saas-platforms'] },
  { visual: 'grid', label: 'Marketplaces & Enterprise', icon: 'store', heading: 'Revenue Won Back At Checkout', caseSlug: 'quanta-commerce', metric: '$11M', metricLabel: 'Revenue Recovered / Yr', solutions: ['marketplaces', 'e-commerce', 'saas-platforms'] },
];

const INTERVAL = 4500;

const MODULES: [string, number][] = [['Module 1', 96], ['Module 2', 88], ['Module 3', 79], ['Final', 71]];
const ALERTS = [
  { name: 'Card testing burst', sev: 94, level: 'high', act: 'Blocked' },
  { name: 'Account takeover', sev: 81, level: 'high', act: 'Blocked' },
  { name: 'Impossible travel', sev: 58, level: 'mid', act: 'Review' },
  { name: 'Promo abuse', sev: 32, level: 'low', act: 'Watch' },
];

function VisualPanel({ kind }: { kind: Visual }) {
  switch (kind) {
    case 'bars':
      return (
        <div className="pc-vis pc-bars">
          <div className="pc-bars-chart">{[92, 84, 77, 66, 58, 47, 37].map((h, i) => <i key={i} style={{ height: `${h}%`, animationDelay: `${0.25 + i * 0.07}s` }} />)}</div>
          <div className="pc-meter"><span>Before</span><b style={{ width: '100%' }} /></div>
          <div className="pc-meter"><span>After</span><b className="pc-meter-after" style={{ width: '37%' }} /></div>
        </div>
      );
    case 'meter':
      return (
        <div className="pc-vis pc-bars">
          <p className="sm-vis-title">Course completion by module</p>
          {MODULES.map(([name, pct]) => (
            <div key={name} className="pc-meter"><span>{name}</span><b className="pc-meter-after" style={{ width: `${pct}%` }} /></div>
          ))}
          <svg viewBox="0 0 200 60" className="pc-spark" preserveAspectRatio="none">
            <path d="M0 50 L25 46 L50 48 L75 36 L100 38 L125 26 L150 22 L175 14 L200 8" pathLength={100} />
          </svg>
        </div>
      );
    case 'alerts':
      return (
        <div className="pc-vis sm-alerts">
          <p className="sm-alerts-head"><span>Live fraud alerts</span><b>{ALERTS.filter((a) => a.act === 'Blocked').length} blocked</b></p>
          {ALERTS.map((a, i) => (
            <div key={a.name} className={cn('sm-alert', `sm-sev-${a.level}`)} style={{ ['--d' as string]: `${0.15 + i * 0.12}s` }}>
              <span className="sm-alert-name">{a.name}</span>
              <span className="sm-alert-bar"><i style={{ width: `${a.sev}%` }} /></span>
              <span className="sm-alert-act">{a.act}</span>
            </div>
          ))}
        </div>
      );
    case 'stream': {
      const nodes = [[20, 30], [20, 90], [100, 20], [100, 60], [100, 100], [180, 45], [180, 85]];
      const links = [[0, 2], [0, 3], [1, 3], [1, 4], [2, 5], [3, 5], [3, 6], [4, 6]];
      return (
        <div className="pc-vis pc-stream">
          <svg viewBox="0 0 200 120" className="pc-stream-svg">
            {links.map(([a, b], i) => (
              <g key={i}>
                <line x1={nodes[a][0]} y1={nodes[a][1]} x2={nodes[b][0]} y2={nodes[b][1]} className="pc-link" />
                <line x1={nodes[a][0]} y1={nodes[a][1]} x2={nodes[b][0]} y2={nodes[b][1]} className="pc-pulse" pathLength={100} style={{ animationDelay: `${i * 0.35}s` }} />
              </g>
            ))}
            {nodes.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i > 4 ? 6 : 4.5} className="pc-node" style={{ animationDelay: `${0.15 + i * 0.08}s` }} />)}
          </svg>
        </div>
      );
    }
    case 'grid':
      return (
        <div className="pc-vis pc-grid">
          <div className="pc-iso">{Array.from({ length: 16 }, (_, i) => <i key={i} style={{ ['--h' as string]: `${[2, 5, 3, 7, 4, 8, 5, 6, 3, 6, 9, 4, 5, 7, 4, 10][i] * 4}px` }} />)}</div>
          <span className="pc-shimmer" />
        </div>
      );
  }
}

export function ProofCarousel() {
  const slides = SLIDES.flatMap((s) => {
    const c = caseStudiesData.find((x) => x.slug === s.caseSlug);
    const sols = s.solutions.map((slug) => solutionsData.find((x) => x.slug === slug)).filter((x) => x !== undefined);
    return c ? [{ ...s, c, sols }] : [];
  });
  const n = slides.length;
  const [active, setActive] = useState(0);
  const [hover, setHover] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [reduce, setReduce] = useState(false);
  const [cycle, setCycle] = useState(0); // restarts the dot progress bar when the slide changes
  const drag = useRef<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => { setReduce(window.matchMedia('(prefers-reduced-motion: reduce)').matches); }, []);
  // Only auto-advance while the carousel is on screen, so visitors always start from the first slide.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const go = useCallback((i: number) => { setActive(((i % n) + n) % n); setCycle((c) => c + 1); }, [n]);

  const playing = visible && !reduce && !userPaused && !hover;
  // Resuming restarts the countdown (and the dot's progress bar) from zero.
  useEffect(() => { if (playing) setCycle((c) => c + 1); }, [playing]);
  useEffect(() => {
    if (!playing || n < 2) return;
    const t = window.setTimeout(() => { if (!document.hidden) go(active + 1); else setCycle((c) => c + 1); }, INTERVAL);
    return () => window.clearTimeout(t);
  }, [playing, active, cycle, n, go]);

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(active + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(active - 1); }
  };
  const onDown = (e: PointerEvent) => { if (e.pointerType !== 'mouse') drag.current = e.clientX; };
  const onUp = (e: PointerEvent) => {
    if (drag.current === null) return;
    const dx = e.clientX - drag.current; drag.current = null;
    if (Math.abs(dx) > 45) go(active + (dx < 0 ? 1 : -1));
  };

  const btn = 'focus-ring flex h-10 w-10 items-center justify-center rounded-full border border-line bg-card/90 text-fg shadow-md backdrop-blur transition hover:border-blue-500/60 hover:text-blue-500';

  return (
    <div
      ref={rootRef}
      className="pc-root"
      role="region"
      aria-roledescription="carousel"
      aria-label="Customer outcomes and industry solutions"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocusCapture={(e) => { if ((e.target as HTMLElement).matches(':focus-visible')) setHover(true); }}
      onBlurCapture={() => setHover(false)}
    >
      <div className="pc-stage" tabIndex={0} onKeyDown={onKey} onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={() => { drag.current = null; }} aria-live={playing ? 'off' : 'polite'}>
        {slides.map((s, i) => {
          const on = i === active;
          return (
            <article
              key={s.caseSlug}
              className={cn('pc-slide', `pc-in-${s.visual}`, on && 'is-active')}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${n}: ${s.label}`}
              aria-hidden={!on}
              inert={!on}
            >
              <div className="pc-card">
                <div className="pc-copy">
                  <p className="pc-chip"><Icon name={s.icon} className="h-3.5 w-3.5" /> <TC>{s.label}</TC></p>
                  <h3 className="mt-4 text-2xl font-bold tracking-tight text-fg sm:text-3xl"><TC>{s.heading}</TC></h3>
                  <p className="mt-1 text-sm font-medium text-subtle">{s.c.company} · {s.c.industry}</p>
                  <div className="mt-5 flex items-end gap-3">
                    <span className="text-gradient font-mono text-4xl font-bold leading-none sm:text-5xl">{s.metric}</span>
                    <span className="pb-1 text-xs font-semibold uppercase tracking-wider text-subtle">{s.metricLabel}</span>
                  </div>
                  <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-muted sm:text-base">{s.c.summary}</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {s.sols.map((sol) => (
                      <Link key={sol.slug} to={`/solutions/${sol.slug}`} className="focus-ring inline-flex items-center gap-1.5 rounded-full border border-line bg-fg/[0.03] px-3 py-1.5 text-xs font-medium text-fg/80 transition hover:border-blue-500/50 hover:text-blue-500">
                        <Icon name={sol.icon} className="h-3.5 w-3.5" /> {sol.name}
                      </Link>
                    ))}
                  </div>
                  <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 pt-6">
                    <Link to={`/case-studies/${s.c.slug}`} className="focus-ring group inline-flex items-center gap-1 rounded text-sm font-semibold text-blue-600 dark:text-blue-400">
                      Read The Story <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                    {s.sols[0] && (
                      <Link to={`/solutions/${s.sols[0].slug}`} className="focus-ring group inline-flex items-center gap-1 rounded text-sm font-semibold text-fg/80 hover:text-fg">
                        Explore The Solution <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </Link>
                    )}
                  </div>
                </div>
                <div className="pc-visual" aria-hidden="true"><VisualPanel kind={s.visual} /></div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-5 flex items-center justify-between gap-4">
        <div className="-mx-1 flex flex-wrap items-center" role="tablist" aria-label="Choose a slide">
          {slides.map((s, i) => (
            <button key={s.caseSlug} role="tab" aria-selected={i === active} aria-label={`Show ${s.label}`} onClick={() => go(i)} className="focus-ring group flex h-6 min-w-6 items-center justify-center rounded-full px-1">
              <span className={cn('relative block h-2 overflow-hidden rounded-full transition-all duration-300', i === active ? 'w-9 bg-fg/15' : 'w-2 bg-fg/20 group-hover:bg-fg/40')}>
                {i === active && <span key={cycle} className={cn('pc-dot-fill absolute inset-0 rounded-full bg-gradient-to-r from-blue-500 to-sky-400', !playing && 'pc-dot-full')} style={{ animationDuration: `${INTERVAL}ms` }} />}
              </span>
            </button>
          ))}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {!reduce && (
            <button className={btn} onClick={() => setUserPaused((p) => !p)} aria-label={userPaused ? 'Play slides' : 'Pause slides'}>
              {userPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
            </button>
          )}
          <button className={btn} onClick={() => go(active - 1)} aria-label="Previous slide"><ChevronLeft className="h-5 w-5" /></button>
          <button className={btn} onClick={() => go(active + 1)} aria-label="Next slide"><ChevronRight className="h-5 w-5" /></button>
        </div>
      </div>
    </div>
  );
}
