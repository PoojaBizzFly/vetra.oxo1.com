import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { m as motion } from 'framer-motion';
import { CircleCheck } from 'lucide-react';
import { Breadcrumbs, type Crumb } from '../ui/Breadcrumbs';
import { DataStreams } from '../ui/Motion3D';
import { Scene3D, sceneFor, type SceneName } from '../ui/Scenes';
import { cn } from '../../lib/utils';
import { isFirstPage } from '../../lib/hydration';
import { heroExtrasFor } from '../../data/heroExtras';

/**
 * Page hero with a per-page 3D scene. Core pages use a hand-picked scene; detail pages derive one
 * from their path, so neighbouring pages rarely share the same motion. Pass scene={false} to opt out.
 */
export function PageHero({ crumbs, eyebrow, title, subtitle, children, aside, className, scene, palette, extras = true }: {
  crumbs?: Crumb[]; eyebrow?: ReactNode; title: ReactNode; subtitle?: ReactNode; children?: ReactNode; aside?: ReactNode; className?: string;
  scene?: SceneName | false; palette?: number; extras?: boolean;
}) {
  const { pathname } = useLocation();
  const more = extras ? heroExtrasFor(pathname) : undefined;
  const auto = sceneFor(pathname.replace(/\/+$/, '') || '/');
  const name = scene === false ? null : scene ?? auto.scene;
  const pal = palette ?? auto.palette;
  const sideScene = Boolean(name) && !aside;
  const first = isFirstPage();

  return (
    <section className={cn('relative overflow-hidden pb-14 pt-10 sm:pt-14', className)}>
      <div className="grid-bg pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
      <DataStreams className="text-fg opacity-40 [mask-image:linear-gradient(180deg,#000,transparent_85%)]" count={5} />
      <div className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[48rem] -translate-x-1/2 rounded-full bg-brand/25 blur-[110px]" aria-hidden="true" />

      {/* Mobile / tablet: the scene sits softly behind the copy. */}
      {name && (
        <div className="pointer-events-none absolute -right-24 -top-6 w-[340px] opacity-35 sm:-right-10 sm:w-[440px] lg:hidden" aria-hidden="true">
          <Scene3D scene={name} palette={pal} />
        </div>
      )}
      {/* Desktop with an aside (photo/visual): the scene halos around it. */}
      {name && aside && (
        <div className="pointer-events-none absolute right-[-2%] top-1/2 hidden w-[54%] max-w-[780px] -translate-y-1/2 opacity-70 lg:block" aria-hidden="true">
          <Scene3D scene={name} palette={pal} />
        </div>
      )}

      <div className="container-x relative">
        {crumbs && <Breadcrumbs items={crumbs} />}
        <div className={cn('grid gap-10', (Boolean(aside) || sideScene) && 'lg:grid-cols-[1.1fr_1fr] lg:items-center')}>
          <motion.div initial={first ? false : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
            {eyebrow && <div className="eyebrow">{eyebrow}</div>}
            <h1 className="mt-4 text-4xl font-bold tracking-tight text-fg sm:text-5xl lg:text-[3.4rem] lg:leading-[1.05]">{title}</h1>
            {subtitle && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">{subtitle}</p>}
            {more && (
              <ul className="mt-6 grid max-w-2xl gap-x-6 gap-y-3 sm:grid-cols-2">
                {more.points.map((p) => (
                  <li key={p} className="flex gap-2.5 text-[15px] leading-6 text-fg/85">
                    <CircleCheck className="mt-0.5 h-[18px] w-[18px] shrink-0 text-brand dark:text-blue-400" aria-hidden="true" />{p}
                  </li>
                ))}
              </ul>
            )}
            {more?.facts && (
              <div className="mt-7 flex max-w-2xl flex-wrap gap-x-10 gap-y-4 border-t border-line pt-6">
                {more.facts.map(([v, l]) => (
                  <div key={l}>
                    <p className="text-gradient font-mono text-2xl font-bold leading-none">{v}</p>
                    <p className="mt-1.5 text-xs font-medium uppercase tracking-wider text-subtle">{l}</p>
                  </div>
                ))}
              </div>
            )}
            {children && <div className="mt-8">{children}</div>}
          </motion.div>
          {aside && (
            <motion.div className="relative mx-auto w-full max-w-2xl lg:ml-auto lg:mr-0" initial={first ? false : { opacity: 0, y: 30, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}>
              {aside}
            </motion.div>
          )}
          {sideScene && name && (
            <motion.div className="relative mx-auto hidden w-full max-w-[520px] lg:block" initial={first ? false : { opacity: 0, scale: 0.9, rotateX: 12 }} animate={{ opacity: 1, scale: 1, rotateX: 0 }}
              transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }} style={{ transformPerspective: 1200 }}>
              <Scene3D scene={name} palette={pal} />
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
