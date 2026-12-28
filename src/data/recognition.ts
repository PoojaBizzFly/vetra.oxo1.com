/**
 * Awards & recognition data for /recognition.
 *
 * verifiedAwards starts EMPTY on purpose: Vozango publishes an award only once it has been issued and can be
 * checked on the issuing platform. To add one, append an entry with status 'verified', the exact title,
 * the issuer, the year and a proofUrl that opens the award on the issuer's own site.
 *
 * recognitionPlatforms are public review platforms where customers MAY review Vozango in future. They are not
 * awards, carry no rating, and are shown as text monograms only (no trademarked logos).
 */
export interface Recognition {
  id: string;
  status: 'verified' | 'potential';
  /** Issuing platform or organisation. */
  platform: string;
  /** Text monogram shown on the medallion. */
  mark: string;
  title: string;
  category: string;
  description: string;
  year?: number;
  /** Link that verifies a verified award on the issuer's site. */
  proofUrl?: string;
}

/** Vozango's business category, used in the platform rows and theme titles. */
export const RECOGNITION_CATEGORY = 'User Activity Analytics';

export const verifiedAwards: Recognition[] = [];

export const recognitionPlatforms: Recognition[] = [
  { id: 'g2', status: 'potential', platform: 'G2', mark: 'G2', title: 'Software Reviews', category: RECOGNITION_CATEGORY, description: 'A peer review marketplace where verified users rate B2B software.' },
  { id: 'capterra', status: 'potential', platform: 'Capterra', mark: 'Ca', title: 'Software Reviews', category: RECOGNITION_CATEGORY, description: 'A software directory with user reviews to help businesses compare tools.' },
  { id: 'getapp', status: 'potential', platform: 'GetApp', mark: 'GA', title: 'Software Reviews', category: RECOGNITION_CATEGORY, description: 'A business app discovery site with user reviews and comparisons.' },
  { id: 'software-advice', status: 'potential', platform: 'Software Advice', mark: 'SA', title: 'Software Reviews', category: RECOGNITION_CATEGORY, description: 'A software review and advisory platform for business buyers.' },
  { id: 'clutch', status: 'potential', platform: 'Clutch', mark: 'Cl', title: 'B2B Service Reviews', category: RECOGNITION_CATEGORY, description: 'A B2B ratings and reviews platform based on verified client interviews.' },
  { id: 'goodfirms', status: 'potential', platform: 'GoodFirms', mark: 'GF', title: 'B2B Service Reviews', category: RECOGNITION_CATEGORY, description: 'A research and review platform for service providers and software.' },
  { id: 'designrush', status: 'potential', platform: 'DesignRush', mark: 'DR', title: 'Agency Directory', category: RECOGNITION_CATEGORY, description: 'A B2B marketplace that lists and ranks agencies by service.' },
];

/** Kinds of recognition Vozango is working towards. None of these have been awarded. */
export const recognitionThemes: { title: string; description: string; platforms: string[]; icon: string }[] = [
  { title: 'Industry Awards', description: 'Independent industry programmes that recognise user activity analytics.', platforms: ['G2', 'Clutch'], icon: 'M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM8.5 13.9 7 22l5-3 5 3-1.5-8.1' },
  { title: 'Best Service Provider', description: 'Recognition earned through verified client feedback on delivery and support.', platforms: ['Clutch', 'GoodFirms'], icon: 'M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21.1l1.4-7L2 9.3l7-.8z' },
  { title: 'Best User Activity Analytics Company', description: 'Category listings for user activity analytics providers.', platforms: ['DesignRush', 'Clutch'], icon: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z' },
  { title: 'B2B Service Excellence', description: 'Signs of consistent quality for business customers.', platforms: ['Clutch', 'GoodFirms'], icon: 'M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6' },
  { title: 'Customer Choice Awards', description: 'Recognition driven by what real users say in public reviews.', platforms: ['Capterra', 'GetApp', 'Software Advice'], icon: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z' },
  { title: 'Industry Rankings', description: 'Category rankings that compare providers on public review data.', platforms: ['G2', 'DesignRush'], icon: 'M4 20V10M10 20V4M16 20v-7M22 20H2' },
  { title: 'Software & Platform Review Recognition', description: 'Badges awarded by software review platforms to well-reviewed products.', platforms: ['G2', 'Capterra', 'GetApp'], icon: 'M4 4h16v12H4zM8 20h8M12 16v4M8 10l2.5 2.5L16 7' },
];
