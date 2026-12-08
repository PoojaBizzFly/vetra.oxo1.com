import { Link, useLocation } from 'react-router-dom';
import { breadcrumbLd, useJsonLd } from '../../lib/seo';
import { ChevronRight, Home } from 'lucide-react';

export interface Crumb { label: string; to?: string }

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const { pathname } = useLocation();
  useJsonLd('breadcrumbs', breadcrumbLd([{ name: 'Home', path: '/' }, ...items.map((c, i) => ({ name: c.label, path: i === items.length - 1 || !c.to ? pathname : c.to }))]));
  return (
    <nav aria-label="Breadcrumb" className="mb-6">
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
    </nav>
  );
}
