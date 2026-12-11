import { Link, useLocation } from 'react-router-dom';
import { externalAuth, SIGNUP_URL } from '../../lib/authLinks';
import { ArrowRight } from 'lucide-react';
import { Reveal, Stagger, StaggerItem } from '../ui/Reveal';
import { pageStoryFor } from '../../data/pageStories';
import { canonicalAliasPath } from '../../lib/routeAlias';
import { TC } from '../../lib/titleCase';

/**
 * Editorial closing section shown on every page (except home, which has its own), in the same style
 * as the home page's "Enterprise analytics for India" block. Content comes from pageStories.
 */
export function PageStory() {
  const { pathname } = useLocation();
  const normalized = canonicalAliasPath(pathname);
  const story = pageStoryFor(pathname);
  if (!story || normalized === '/contact-us') return null;

  return (
    <section className="container-x mt-28" aria-labelledby="page-story-title">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-center">
        <Reveal>
          <span className="eyebrow"><span className="h-1.5 w-1.5 rounded-full bg-pulse" /><TC>{story.eyebrow}</TC></span>
          <h2 id="page-story-title" className="mt-4 text-3xl font-bold tracking-tight text-fg sm:text-4xl"><TC>
            {story.title[0]}<span className="text-gradient">{story.title[1]}</span>
          </TC></h2>
          <p className="mt-5 leading-8 text-muted">{story.paras[0]}</p>
          <p className="mt-4 leading-8 text-muted">{story.paras[1]}</p>
          {story.link.to === SIGNUP_URL ? (
          <a {...externalAuth('signup')} className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline dark:text-blue-400">
            {story.link.label} <ArrowRight className="h-4 w-4" />
          </a>
        ) : (
          <Link to={story.link.to} className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline dark:text-blue-400">
            {story.link.label} <ArrowRight className="h-4 w-4" />
          </Link>
        )}
        </Reveal>
        <Stagger className="grid gap-4 sm:grid-cols-2">
          {story.items.map((x, idx) => (
            <StaggerItem key={x.title} className="h-full">
              <div className="glass group relative flex h-full flex-col overflow-hidden p-5 transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-0.5 hover:border-brand/45 hover:shadow-[0_18px_40px_-24px_rgba(79,70,229,0.35)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 dark:hover:border-indigo-400/45">
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 h-[3px] origin-left scale-x-[0.25] bg-gradient-to-r from-[#7c3aed] via-[#4f46e5] to-[#3b82f6] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 motion-reduce:transition-none dark:from-[#a78bfa] dark:via-[#818cf8] dark:to-[#60a5fa]"
                  aria-hidden="true"
                />
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-semibold text-fg transition-colors group-hover:text-brand dark:group-hover:text-indigo-300">
                    <TC>{x.title}</TC>
                  </h3>
                  <span className="font-mono text-[11px] font-semibold text-subtle">0{idx + 1}</span>
                </div>
                <p className="mt-2 text-sm leading-7 text-muted">{x.text}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
