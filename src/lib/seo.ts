/**
 * SEO helpers: per-route <head> tags (title, description, keywords, canonical, Open Graph,
 * Twitter) and JSON-LD structured data. Everything is idempotent: tags are created once and
 * updated in place on navigation; JSON-LD blocks are keyed by id and removed on unmount.
 */
import { useEffect } from 'react';
import { ENTRY_PLAN, TOP_PLAN, PAID_PLANS, PLAN_CURRENCY, PAID_PLAN_NAMES, TRIAL_LABEL } from '../data/plans.config';

export const SITE = {
  name: 'Vetra',
  brand: 'Vetra Activity Analytics',
  url: 'https://vetra.oxo1.com',
  defaultTitle: 'Vetra: AI User Activity Analytics & Workflow Automation',
  defaultDescription: 'Vetra captures every user action automatically, analyses behaviour with AI and triggers workflows in real time. 70+ SDKs, events in under 5ms, SOC 2 Type II.',
  image: 'https://vetra.oxo1.com/og-image.webp',
  twitter: '@vetra',
  baseKeywords: ['user activity analytics', 'behaviour analytics', 'product analytics', 'workflow automation', 'session replay', 'event tracking'],
} as const;

export const absoluteUrl = (path: string) => SITE.url + (path === '/' ? '' : path.replace(/\/+$/, ''));

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el); }
  el.setAttribute('content', content);
}
function upsertLink(rel: string, href: string) {
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!el) { el = document.createElement('link'); el.rel = rel; document.head.appendChild(el); }
  el.href = href;
}

const STOP = new Set(['the', 'and', 'for', 'with', 'your', 'from', 'that', 'this', 'into', 'every', 'what', 'how', 'are', 'you', 'our', 'not', 'all', 'its', 'can', 'use', 'per', 'out', 'new']);
/** Derive a short, de-duplicated keyword list from the page's title and description. */
export function deriveKeywords(title: string, description = '', extra: string[] = []): string[] {
  const words = `${title} ${description}`.toLowerCase().replace(/[^a-z0-9+#.\s-]/g, ' ').split(/\s+/)
    .filter((w) => w.length > 3 && !STOP.has(w));
  const phrase = title.toLowerCase().replace(/[^a-z0-9+#.\s-]/g, '').trim();
  return Array.from(new Set([...extra.map((e) => e.toLowerCase()), phrase, ...words.slice(0, 8), ...SITE.baseKeywords])).filter(Boolean).slice(0, 16);
}

export interface SeoInput {
  title?: string;
  description?: string;
  path: string;
  keywords?: string[];
  image?: string;
  type?: 'website' | 'article' | 'product';
  noindex?: boolean;
}

export interface HeadTags { title: string; canonical: string; meta: ['name' | 'property', string, string][] }

/** Resolve a page's head tags. Used in the browser (applySeo) and by the build-time prerenderer. */
export function buildSeo({ title, description, path, keywords, image, type = 'website', noindex }: SeoInput): HeadTags {
  const fullTitle = title ? `${title} | ${SITE.name}` : SITE.defaultTitle;
  const raw = description ?? SITE.defaultDescription;
  // Search snippets show ~160 characters: trim on a word boundary rather than mid-word.
  const desc = raw.length <= 160 ? raw : raw.slice(0, 157).replace(/\s+\S*$/, '').replace(/[,;:.\s]+$/, '') + '…';
  const url = absoluteUrl(path);
  // Images are self-hosted (public/images, public/og-image.webp); social cards need an absolute URL.
  const src = image ?? SITE.image;
  const img = src.startsWith('/') ? SITE.url + src : src;
  return {
    title: fullTitle,
    canonical: url,
    meta: [
      ['name', 'description', desc],
      ['name', 'keywords', deriveKeywords(title ?? '', desc, keywords).join(', ')],
      ['name', 'robots', noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'],
      ['property', 'og:site_name', SITE.brand],
      ['property', 'og:title', fullTitle],
      ['property', 'og:description', desc],
      ['property', 'og:type', type],
      ['property', 'og:url', url],
      ['property', 'og:image', img],
      ['property', 'og:image:alt', title ?? SITE.brand],
      ['property', 'og:locale', 'en_US'],
      ['name', 'twitter:card', 'summary_large_image'],
      ['name', 'twitter:site', SITE.twitter],
      ['name', 'twitter:title', fullTitle],
      ['name', 'twitter:description', desc],
      ['name', 'twitter:image', img],
    ],
  };
}

export function applySeo(input: SeoInput) {
  const head = buildSeo(input);
  document.title = head.title;
  upsertLink('canonical', head.canonical);
  for (const [attr, key, content] of head.meta) upsertMeta(attr, key, content);
}

/**
 * Server-render collector. During prerendering there is no document, so hooks record what they
 * would have written; scripts/prerender.mjs then serialises it into each page's static <head>.
 */
export const ssrHead: { seo: SeoInput | null; ld: Map<string, string> } = { seo: null, ld: new Map() };
export const isServer = typeof document === 'undefined';

/** Inject a JSON-LD block for the lifetime of the calling component. Pass null to skip. */
export function useJsonLd(id: string, data: object | null) {
  const json = data ? JSON.stringify({ '@context': 'https://schema.org', ...data }) : null;
  if (isServer && json) ssrHead.ld.set(id, json);
  useEffect(() => {
    if (!json) return;
    // Replace the prerendered copy (if any) so each block exists exactly once.
    document.head.querySelectorAll(`script[data-ld="${id}"]`).forEach((n) => n.remove());
    const el = document.createElement('script');
    el.type = 'application/ld+json';
    el.dataset.ld = id;
    el.text = json;
    document.head.appendChild(el);
    return () => el.remove();
  }, [id, json]);
}

export const ORGANIZATION_LD = {
  '@type': 'Organization',
  name: SITE.brand,
  url: SITE.url,
  logo: `${SITE.url}/favicon.svg`,
  sameAs: ['https://github.com/vetra', 'https://x.com/vetra', 'https://www.linkedin.com/company/vetra', 'https://www.youtube.com/@vetra'],
};

export const softwareLd = (name = SITE.brand, description: string = SITE.defaultDescription) => ({
  '@type': 'SoftwareApplication',
  name,
  description,
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Web, iOS, Android',
  url: SITE.url,
  publisher: { '@type': 'Organization', name: SITE.brand },
  offers: { '@type': 'AggregateOffer', lowPrice: String(ENTRY_PLAN.price.monthly), highPrice: String(TOP_PLAN.price.monthly), offerCount: PAID_PLANS.length, priceCurrency: PLAN_CURRENCY, description: `${PAID_PLAN_NAMES} monthly plans, with a ${TRIAL_LABEL}.` },
});

export const faqLd = (items: { q: string; a: string }[]) => ({
  '@type': 'FAQPage',
  mainEntity: items.map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })),
});

export const breadcrumbLd = (items: { name: string; path: string }[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.name, item: absoluteUrl(x.path) })),
});
