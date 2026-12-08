import { Link, useLocation } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Reveal, Stagger, StaggerItem } from '../ui/Reveal';
import { pageStoryFor } from '../../data/pageStories';

/**
 * Editorial closing section shown on every page (except home, which has its own), in the same style
 * as the home page's "Enterprise analytics, built for India" block. Content comes from pageStories.
 */
export function PageStory() {
  const { pathname } = useLocation();
  const story = pageStoryFor(pathname);
  if (!story) return null;

  return (
    <section className="container-x mt-28" aria-labelledby="page-story-title">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-center">
        <Reveal>
          <span className="eyebrow"><span className="h-1.5 w-1.5 rounded-full bg-pulse" />{story.eyebrow}</span>
          <h2 id="page-story-title" className="mt-4 text-3xl font-bold tracking-tight text-fg sm:text-4xl">
            {story.title[0]}<span className="text-gradient">{story.title[1]}</span>
          </h2>
          <p className="mt-5 leading-8 text-muted">{story.paras[0]}</p>
          <p className="mt-4 leading-8 text-muted">{story.paras[1]}</p>
          <Link to={story.link.to} className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline dark:text-blue-400">
            {story.link.label} <ArrowRight className="h-4 w-4" />
          </Link>
        </Reveal>
        <Stagger className="grid gap-4 sm:grid-cols-2">
          {story.items.map((x) => (
            <StaggerItem key={x.title} className="flat h-full">
              <h3 className="font-semibold text-fg">{x.title}</h3>
              <p className="mt-2 text-sm leading-7 text-muted">{x.text}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
