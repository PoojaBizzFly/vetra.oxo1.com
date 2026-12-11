import { lazy, Suspense, useEffect, useRef, useState, type MutableRefObject, type ReactNode, type RefObject } from 'react';

/* Light wrapper around the WebGL chunk (three + react-three-fiber, loaded only on /vetra): mounts the scene
   only when the section is near the viewport, pauses rendering while off-screen, renders a single still frame
   for reduced motion, and falls back to a CSS orb when WebGL is unavailable. The prerendered HTML always
   contains the fallback, so nothing 3D runs on the server. */

const Scene3D = lazy(() => import('./Scene3D'));

type Props = {
  kind: 'globe' | 'core' | 'hub';
  className?: string;
  focus?: MutableRefObject<number>;
  discover?: MutableRefObject<number>;
  stage?: MutableRefObject<number>;
  labels?: RefObject<(HTMLElement | null)[]>;
  shiftDesktop?: number;
  speed?: number;
  distance?: number;
  children?: ReactNode;
};

export function Scene({ kind, className = '', shiftDesktop = 0, children, ...rest }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [vis, setVis] = useState(false);
  const [env, setEnv] = useState<{ gl: boolean; still: boolean; mobile: boolean; wide: boolean } | null>(null);

  useEffect(() => {
    let gl = false;
    try {
      const c = document.createElement('canvas');
      gl = !!(c.getContext('webgl2') || c.getContext('webgl'));
    } catch { /* no WebGL: keep the CSS fallback */ }
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const upd = () => setEnv({ gl, still, mobile: matchMedia('(max-width: 768px)').matches, wide: matchMedia('(min-width: 1000px)').matches });
    upd();
    const mq = matchMedia('(max-width: 768px)');
    mq.addEventListener('change', upd);
    return () => mq.removeEventListener('change', upd);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Mount the WebGL scene when it is within ~1 screen, unmount when far away: frees GPU memory (matters on phones).
    const a = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: '700px' });
    const b = new IntersectionObserver(([e]) => setVis(e.isIntersecting), { rootMargin: '60px' });
    a.observe(el);
    b.observe(el);
    return () => { a.disconnect(); b.disconnect(); };
  }, []);

  const fallback = <div className={`l3-fallback l3-fallback-${kind}`} aria-hidden="true" />;
  return (
    <div ref={ref} className={`l3-scene ${className}`}>
      {env?.gl && near ? (
        <Suspense fallback={fallback}>
          <Scene3D kind={kind} active={vis} still={env.still} mobile={env.mobile} shiftX={env.wide ? shiftDesktop : 0} {...rest} />
        </Suspense>
      ) : fallback}
      {children}
    </div>
  );
}
