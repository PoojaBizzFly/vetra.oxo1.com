import { useEffect, useState } from 'react';
import { SITE } from './seo';

const PROD_HOST = new URL(SITE.url).host;

/**
 * Host for visible link previews ("vetra.oxo1.com/pricing"). Prerendered HTML uses the production host, then the
 * browser switches to the host actually serving the page (localhost:5173, a staging domain…), so a preview never
 * names a different host than the link really opens. Hrefs themselves stay root-relative.
 */
export function useSiteHost(): string {
  const [host, setHost] = useState(PROD_HOST);
  useEffect(() => { setHost(window.location.host); }, []);
  return host;
}

/** "host/path" for a root-relative path ("/" shows the host alone). */
export const previewUrl = (host: string, path: string) => host + (path === '/' ? '' : path);
