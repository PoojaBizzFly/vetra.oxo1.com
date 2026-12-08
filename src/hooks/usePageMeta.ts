import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { applySeo, isServer, ssrHead, type SeoInput } from '../lib/seo';

/**
 * Per-route SEO: title, description, keywords, canonical URL, Open Graph and Twitter tags.
 * The canonical path is the current route without query string or trailing slash.
 */
export function usePageMeta(title: string, description?: string, opts: Pick<SeoInput, 'keywords' | 'image' | 'type' | 'noindex'> = {}) {
  const { pathname } = useLocation();
  const keywords = opts.keywords?.join('|');
  if (isServer) ssrHead.seo = { title, description, path: pathname, keywords: opts.keywords, image: opts.image, type: opts.type, noindex: opts.noindex };
  useEffect(() => {
    applySeo({ title, description, path: pathname, keywords: keywords ? keywords.split('|') : undefined, image: opts.image, type: opts.type, noindex: opts.noindex });
  }, [title, description, pathname, keywords, opts.image, opts.type, opts.noindex]);
}
