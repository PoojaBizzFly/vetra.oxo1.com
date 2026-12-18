/**
 * Link safety for links that come from a text file (chat small talk). Allowed: same-site paths ("/pricing") and
 * absolute https URLs. Refused: "//evil.com", javascript:, data:, http:, mailto: and anything malformed.
 */
export function safeHref(href: string): string | null {
  const h = href.trim();
  if (/^\/(?!\/)[A-Za-z0-9\-._~/#?=&%]*$/.test(h)) return h;
  try {
    const u = new URL(h);
    return u.protocol === 'https:' && !u.username && !u.password ? u.toString() : null;
  } catch {
    return null;
  }
}
