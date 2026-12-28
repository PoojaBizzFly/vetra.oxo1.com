/**
 * Site-wide business details in one place. Update these values (not the components) when an
 * official profile or address changes; the footer, contact page and structured data all read them.
 */
/** The footer's Email icon: a mailto link to this address. */
export const SOCIAL_EMAIL = 'contact@vetra.oxo1.com';

/**
 * THE footer social bar (components/ui/SocialIcons.tsx), in this order everywhere: Instagram, LinkedIn, Email, X, Facebook.
 * External profiles open in a new tab; Email is a mailto link. Social icons appear in footers only.
 */
export const SOCIAL_BAR = [
  { name: 'Instagram', label: 'Instagram', title: 'Vozango on Instagram', href: 'https://www.instagram.com/vetra', external: true },
  { name: 'LinkedIn', label: 'LinkedIn', title: 'Vozango on LinkedIn', href: 'https://www.linkedin.com/company/vetra', external: true },
  { name: 'Email', label: 'Email', title: SOCIAL_EMAIL, href: `mailto:${SOCIAL_EMAIL}`, external: false },
  { name: 'X', label: 'Twitter', title: 'Vozango on X (Twitter)', href: 'https://x.com/vetra', external: true },
  { name: 'Facebook', label: 'Facebook', title: 'Vozango on Facebook', href: 'https://www.facebook.com/vetra', external: true },
] as const;

/** The external profiles only (structured data sameAs). */
export const SOCIAL_LINKS = SOCIAL_BAR.filter((s) => s.external);

export const CONTACT_EMAILS = {
  support: 'support@vetra.oxo1.com',
  sales: 'sales@vetra.oxo1.com',
} as const;
