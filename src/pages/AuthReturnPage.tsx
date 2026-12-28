import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { usePageMeta } from '../hooks/usePageMeta';
import { resolveAuthReturn } from '../lib/authLinks';

/**
 * Return / callback route (/auth/return, /auth/callback). If the Vozango app sends people back here after
 * signing in or up, they go straight to the page they started from: the `redirect`, `returnTo` or
 * `callbackUrl` query param, else the page saved in sessionStorage (`vozango:authReturnUrl`), else the home
 * page. Only destinations on this site are accepted, so the route cannot be used as an open redirect.
 */
export default function AuthReturnPage() {
  usePageMeta('Returning to your page', 'Taking you back to the page you were on before signing in or signing up to Vozango.', { noindex: true });
  const { search } = useLocation();
  const navigate = useNavigate();
  useEffect(() => { navigate(resolveAuthReturn(search), { replace: true }); }, [navigate, search]);
  return (
    <section className="container-x flex min-h-[50vh] items-center justify-center py-24 text-center">
      <p className="text-sm text-muted" role="status">Taking you back to your page…</p>
    </section>
  );
}
