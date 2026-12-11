import { Link, useLocation } from 'react-router-dom';
import { breadcrumbLd, useJsonLd } from '../../lib/seo';
import { ChevronRight, Home } from 'lucide-react';

export interface Crumb { label: string; to?: string }

const PARENT_TARGETS: Record<string, string> = {
  about: '/about',
  features: '/features',
  solutions: '/solutions',
  sdks: '/sdks',
  integrations: '/integrations',
  analytics: '/analytics',
  docs: '/docs',
  resources: '/resources',
  pricing: '/pricing',
  legal: '/resources/legal/privacy',
  'case-studies': '/case-studies',
};

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const { pathname } = useLocation();
  useJsonLd('breadcrumbs', breadcrumbLd([{ name: 'Home', path: '/' }, ...items.map((c, i) => ({ name: c.label, path: i === items.length - 1 || !c.to ? pathname : c.to }))]));
  const segments = pathname.replace(/^\/+|\/+$/g, '').split('/').filter(Boolean);
  const hasHierarchy = segments.length >= 2;
  const parentSeg = segments[0];
  const subPath = segments.slice(1).join(' / ');
  const parentHref = PARENT_TARGETS[parentSeg];

  return (
    <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <ol className="flex flex-wrap items-center gap-1.5 text-sm text-subtle">
        <li>
          <Link to="/" className="flex items-center gap-1 hover:text-fg" aria-label="Home"><Home className="h-3.5 w-3.5" /></Link>
        </li>
        {items.map((c, i) => (
          <li key={`${c.label}-${i}`} className="flex items-center gap-1.5">
            <ChevronRight className="h-3.5 w-3.5 opacity-60" />
            {c.to && i < items.length - 1 ? (
              <Link to={c.to} className="hover:text-fg">{c.label}</Link>
            ) : (
              <span className="font-medium text-fg" aria-current="page">{c.label}</span>
            )}
          </li>
        ))}
      </ol>
      {hasHierarchy && (
        <span className="inline-flex items-center gap-1 rounded-full border border-brand/20 bg-brand/[0.06] px-2.5 py-0.5 font-mono text-[11px] text-muted dark:border-indigo-400/25 dark:bg-indigo-500/10">
          {parentHref ? (
            <Link to={parentHref} className="font-semibold text-brand hover:underline dark:text-indigo-300">
              {parentSeg}
            </Link>
          ) : (
            <span className="font-semibold text-brand dark:text-indigo-300">{parentSeg}</span>
          )}
          <span className="opacity-60">/</span>
          <span className="max-w-[200px] truncate text-fg/85">{subPath}</span>
        </span>
      )}
    </nav>
  );
}
