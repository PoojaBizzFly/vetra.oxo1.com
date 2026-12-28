import { Link, useParams } from 'react-router-dom';
import { PageHero } from '../components/sections/PageHero';
import { usePageMeta } from '../hooks/usePageMeta';
import { getLegal, LEGAL_PAGES } from '../data/pagesRegistry';
import NotFoundPage from './NotFoundPage';
import { cn } from '../lib/utils';
import { PageFaq } from '../components/sections/PageContent';
import { legalFaqs } from '../data/pageContent';
import { TC } from '../lib/titleCase';

export default function LegalPage() {
  const { slug = '' } = useParams();
  const page = getLegal(slug);
  usePageMeta(page?.title ?? 'Not found', page ? `Read the Vozango ${page.title}: how we handle data, your rights and our obligations as your analytics provider.` : undefined, page ? {} : { noindex: true });
  if (!page) return <NotFoundPage />;
  return (
    <>
      <PageHero crumbs={[{ label: 'Legal', to: '/legal/privacy' }, { label: page.title }]} title={page.title} subtitle={`Last updated ${page.updated}`} />
      <section className="container-x grid gap-10 lg:grid-cols-[220px_1fr]">
        <nav aria-label="Legal documents" className="lg:sticky lg:top-24 lg:self-start">
          <ul className="flex flex-wrap gap-2 lg:flex-col lg:gap-1">
            {LEGAL_PAGES.map((l) => (
              <li key={l.slug}>
                <Link to={`/legal/${l.slug}`} className={cn('block rounded-lg px-3 py-2 text-sm transition', l.slug === slug ? 'bg-brand/10 font-medium text-fg' : 'text-muted hover:text-fg')}>{l.title}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <article className="flat max-w-3xl">
          {page.sections.map((s, i) => (
            <section key={s.heading} className={cn(i > 0 && 'mt-8')}>
              <h2 className="text-lg font-semibold text-fg"><TC>{i + 1}. {s.heading}</TC></h2>
              <p className="mt-2 leading-relaxed text-muted">{s.body}</p>
            </section>
          ))}
        </article>
      </section>
      <PageFaq faqs={legalFaqs(page.slug, page.title)} subtitle={`Quick answers about our ${page.title}. Can’t find yours? Our team is one message away.`} />
    </>
  );
}
