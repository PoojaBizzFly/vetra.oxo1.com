import type { MouseEvent } from 'react';
import { SIGNUP_DEFAULT_PLAN_ID, getPlan } from '../data/plans.config';

/**
 * Sign-in and sign-up live in the Vozango app at vetra.oxo1.com (its routes are /login and /signup; there is
 * no /signin). This website has no auth pages of its own: every Login / Sign Up trigger (labels: AUTH_LABELS) uses
 * the helpers below, which
 *  1. add the exact page the visitor is on (window.location.href) as `redirect`, `returnTo` and `callbackUrl`,
 *  2. save that page (and the scroll position) in sessionStorage under `vozango:authReturnUrl`,
 *  3. open the auth page in the SAME tab, so the browser Back button returns to that page.
 * Sign Up links also carry the plan state from data/plans.config.ts: `plan` (canonical plan ID), `packageId`,
 * `billing` and `source` (pricing = a plan card, signup = any other button), and set the app's own pre-select
 * key `uaba.signupPlan` when a plan card was chosen.
 * Note: the live app (checked in its bundle) does not read these query params yet; it only uses its own
 * router state and that sessionStorage key. They are sent so the app can honour them as soon as it does.
 */
/** The one wording for auth buttons everywhere on the site (header, footers, CTAs, chat, popups). */
export const AUTH_LABELS = { login: 'Login', signup: 'Sign Up' } as const;

export const LOGIN_URL = 'https://vetra.oxo1.com/login';
export const SIGNUP_URL = 'https://vetra.oxo1.com/signup';
export const AUTH_RETURN_KEY = 'vozango:authReturnUrl';
const SCROLL_KEY = 'vozango:authReturnScroll';
/** Every "Get Started" button returns here after sign-up (on this site's own origin, e.g. localhost:5173 or vetra.oxo1.com). */
export const GET_STARTED_RETURN = '/book-a-demo';

export type AuthTarget = 'login' | 'signup';
/** Plan chosen on /pricing (or another plan card). Without it, Sign Up carries the app's default plan. */
export interface SignupPlan { planId: string; source?: 'pricing' | 'signup' | 'deal'; /** Seasonal promo code to pre-fill at checkout. */ promo?: string }
const APP_PLAN_KEY = 'uaba.signupPlan';
const base = (mode: AuthTarget) => (mode === 'login' ? LOGIN_URL : SIGNUP_URL);

/** Auth URL carrying the page to come back to. */
export function authUrl(mode: AuthTarget, returnUrl?: string, plan?: SignupPlan): string {
  const url = new URL(base(mode));
  if (mode === 'signup') {
    const p = getPlan(plan?.planId) ?? getPlan(SIGNUP_DEFAULT_PLAN_ID);
    if (p) {
      url.searchParams.set('plan', p.planId);
      url.searchParams.set('packageId', p.packageId);
      url.searchParams.set('billing', p.billingCycle);
    }
    url.searchParams.set('source', plan?.source ?? 'signup');
    if (plan?.promo) url.searchParams.set('promo', plan.promo);
  }
  if (returnUrl) for (const p of ['redirect', 'returnTo', 'callbackUrl']) url.searchParams.set(p, returnUrl);
  return url.toString();
}

/** Remember where the visitor was (or `returnPath` on this site, when given), then build the auth URL for that page. */
function prepare(mode: AuthTarget, plan?: SignupPlan, returnPath?: string): string {
  const here = returnPath ? new URL(returnPath, window.location.origin).href : window.location.href;
  try {
    sessionStorage.setItem(AUTH_RETURN_KEY, here);
    sessionStorage.setItem(SCROLL_KEY, JSON.stringify({ url: here, y: returnPath ? 0 : Math.round(window.scrollY), t: Date.now() }));
    // Pre-select the chosen card in the app's "Choose a Plan" step (its own key; effective when it shares this origin).
    const chosen = mode === 'signup' ? getPlan(plan?.planId) : undefined;
    if (chosen) sessionStorage.setItem(APP_PLAN_KEY, JSON.stringify({ packageId: chosen.packageId }));
  } catch { /* storage unavailable: the query params still carry the return URL */ }
  return authUrl(mode, here, plan);
}

/** For click handlers (buttons that are not links): go to the Vozango auth page in the same tab. */
export function openExternalAuth(mode: AuthTarget, plan?: SignupPlan) {
  window.location.assign(prepare(mode, plan));
}

/**
 * Props for an <a> to a Vozango auth page. The static href is the plain auth URL (prerender safe); on click the
 * current page is added and the browser navigates in the same tab. Ctrl/Cmd/Shift/middle clicks keep their
 * normal "open in new tab/window" behaviour, with the return URL added. `before` runs first (e.g. close a menu).
 * `returnPath` (a path on this site) replaces the current page as the return URL, e.g. GET_STARTED_RETURN.
 */
export const externalAuth = (mode: AuthTarget, before?: () => void, returnPath?: string) => ({
  href: authUrl(mode),
  onClick: (e: MouseEvent<HTMLAnchorElement>) => {
    before?.();
    const url = prepare(mode, undefined, returnPath);
    if (e.defaultPrevented) return;
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) { e.currentTarget.href = url; return; }
    e.preventDefault();
    window.location.assign(url);
  },
  onAuxClick: (e: MouseEvent<HTMLAnchorElement>) => { e.currentTarget.href = prepare(mode, undefined, returnPath); },
});

/** Only same-site destinations are accepted (no open redirects). Returns a path + query + hash, or null. */
export function safeReturnPath(raw: string | null | undefined): string | null {
  if (!raw) return null;
  try {
    const u = new URL(raw, window.location.origin);
    if (u.origin !== window.location.origin) return null;
    return `${u.pathname}${u.search}${u.hash}` || '/';
  } catch { return null; }
}

/** Where to send someone who arrives on a return/callback route: query params, then sessionStorage, then '/'. */
export function resolveAuthReturn(search: string): string {
  const q = new URLSearchParams(search);
  let stored: string | null = null;
  try { stored = sessionStorage.getItem(AUTH_RETURN_KEY); } catch { /* ignore */ }
  return safeReturnPath(q.get('redirect')) ?? safeReturnPath(q.get('returnTo')) ?? safeReturnPath(q.get('callbackUrl')) ?? safeReturnPath(stored) ?? '/';
}

/**
 * On page load: if the visitor is back on the exact page they left for sign in / sign up (Back button or a
 * redirect from the app), restore their scroll position. Entries older than 30 minutes are ignored.
 */
export function restoreAuthReturnScroll(scrollTo: (y: number) => void = (y) => window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior })) {
  let saved: { url: string; y: number; t: number } | null = null;
  try { saved = JSON.parse(sessionStorage.getItem(SCROLL_KEY) ?? 'null'); } catch { /* ignore */ }
  if (!saved || saved.url !== window.location.href || Date.now() - saved.t > 30 * 60 * 1000) return;
  try { sessionStorage.removeItem(SCROLL_KEY); } catch { /* ignore */ }
  // Lazy sections grow the page after load, so retry briefly until the position is reachable.
  let tries = 0;
  const go = () => {
    scrollTo(saved!.y);
    if (Math.abs(window.scrollY - saved!.y) > 4 && ++tries < 20) setTimeout(go, 150);
  };
  setTimeout(go, 60);
}
