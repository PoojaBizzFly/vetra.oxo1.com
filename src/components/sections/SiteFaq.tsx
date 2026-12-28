import { useLayoutEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { PageFaq } from './PageContent';
import { PAGE_COPY } from '../../data/pageContent';

/** Sign in / sign up / password reset and the auth return hand-off: never an FAQ there. */
export const AUTH_PATH = /^\/(?:login|log-in|signin|sign-in|signup|sign-up|register|forgot-password|reset-password|auth)(?:\/.*)?\/?$/;

/** Pages that deliberately have no FAQ at all: the /landing_page product tour (it ends on its own footer). */
const NO_FAQ_PATH = /^\/landing_page\/?$/;

/** True when the page itself rendered an FAQ (every FaqList is marked data-faq-list). */
const pageHasOwnFaq = () =>
  [...document.querySelectorAll('#main [data-faq-list]')].some((el) => !el.closest('[data-site-faq]'));

/**
 * One FAQ on every page except the auth routes and the landing tour. Most pages render their own (PageFaq,
 * PageContent, DeepDive); Layout places this after the page, inside the same Suspense boundary, and it adds the general FAQ
 * only when the page has none, so the section never appears twice. It decides in a layout effect, once the page is
 * in the DOM and before paint (render order cannot be relied on: the prerenderer streams lazy pages).
 */
export function SiteFaq() {
  const { pathname } = useLocation();
  const [show, setShow] = useState(false);
  useLayoutEffect(() => { setShow(!AUTH_PATH.test(pathname) && !NO_FAQ_PATH.test(pathname) && !pageHasOwnFaq()); }, [pathname]);
  if (!show) return null;
  return (
    <div data-site-faq>
      <PageFaq faqs={PAGE_COPY.home.faqs} />
    </div>
  );
}
