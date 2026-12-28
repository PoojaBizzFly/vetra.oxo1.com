import { Search } from 'lucide-react';
import { ButtonLink, Button } from '../components/ui/Button';
import { useModals } from '../hooks/useModals';
import { usePageMeta } from '../hooks/usePageMeta';
import { PageContent } from '../components/sections/PageContent';
import { PAGE_COPY } from '../data/pageContent';
import { TC } from '../lib/titleCase';

export default function NotFoundPage() {
  usePageMeta('Page not found', 'The page you were looking for does not exist. Search 358 pages of Vozango features, solutions, SDKs and documentation.', { noindex: true });
  const { openSearch } = useModals();
  return (
    <>
    <section className="container-x flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="text-gradient font-mono text-7xl font-bold">404</p>
      <h1 className="mt-4 text-3xl font-bold text-fg"><TC>This page drifted off the pipeline</TC></h1>
      <p className="mt-3 max-w-md text-muted">The page you’re looking for doesn’t exist or has moved. Search all 300+ pages or head home.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button onClick={openSearch}><Search className="h-4 w-4" /> Search pages</Button>
        <ButtonLink to="/" variant="secondary">Back to home</ButtonLink>
        <ButtonLink to="/resources/sitemap" variant="ghost">View sitemap</ButtonLink>
      </div>
    </section>
    <PageContent copy={PAGE_COPY.notFound} />
    </>
  );
}
