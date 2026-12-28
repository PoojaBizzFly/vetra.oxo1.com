import { Link } from 'react-router-dom';
import { PageHero } from '../components/sections/PageHero';
import { usePageMeta } from '../hooks/usePageMeta';
import { searchIndex, PAGE_COUNTS } from '../data/pagesRegistry';
import type { SearchType } from '../data/types';
import { PageContent } from '../components/sections/PageContent';
import { PAGE_COPY } from '../data/pageContent';
import { TC } from '../lib/titleCase';

const ORDER: SearchType[] = ['Page', 'Feature', 'Solution', 'Integration', 'Docs', 'API', 'Changelog', 'Blog', 'Case Study', 'Legal'];
const LABEL: Record<SearchType, string> = {
  Page: 'Core pages', Feature: 'Features', Solution: 'Solutions', Integration: 'SDKs & Integrations', Docs: 'Documentation',
  API: 'API Reference', Changelog: 'Changelog', Blog: 'Engineering Blog', 'Case Study': 'Case Studies', Legal: 'Legal',
};

export default function SitemapPage() {
  usePageMeta('Sitemap', 'Every page on the Vozango website in one place: platform, 48 features, 85 solutions, 76 integrations, 106 documentation pages, case studies and legal.');
  return (
    <>
      <PageHero crumbs={[{ label: 'Sitemap' }]} title="Sitemap" subtitle={`All ${PAGE_COUNTS.total} pages on the Vozango website, grouped by section.`} />
      <section className="container-x columns-1 gap-8 sm:columns-2 lg:columns-3">
        {ORDER.map((type) => {
          const items = searchIndex.filter((e) => e.type === type);
          return (
            <div key={type} className="flat mb-8 break-inside-avoid">
              <h2 className="flex items-center justify-between font-semibold text-fg"><TC>{LABEL[type]}<span className="font-mono text-xs text-subtle">{items.length}</span></TC></h2>
              <ul className="mt-3 space-y-1.5">
                {items.map((e) => <li key={e.path}><Link to={e.path} className="text-sm text-muted hover:text-fg">{e.title}</Link></li>)}
              </ul>
            </div>
          );
        })}
      </section>
      <PageContent copy={PAGE_COPY.sitemap} />
    </>
  );
}
