/**
 * Site-wide business details in one place. Update these values (not the components) when an
 * official profile or address changes; the footer, contact page and structured data all read them.
 */
export const SOCIAL_LINKS = [
  { name: 'LinkedIn', href: 'https://www.linkedin.com/company/vetra' },
  { name: 'X', href: 'https://x.com/vetra' },
  { name: 'YouTube', href: 'https://www.youtube.com/@vetra' },
  { name: 'GitHub', href: 'https://github.com/vetra' },
] as const;

export const CONTACT_EMAILS = {
  support: 'support@vetra.oxo1.com',
  sales: 'sales@vetra.oxo1.com',
} as const;
