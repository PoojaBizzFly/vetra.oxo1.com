/**
 * Integrations Directory: the single source of the /integrations directory page.
 *
 * Every entry is an existing page on this site: the 78 integration detail pages (src/data/integrationsData.ts,
 * served at /integrations/:slug) plus the five platform feature pages that describe a connection to outside
 * systems (src/data/featuresData.ts, served at /features/:slug). Names and summaries are read from those
 * pages; this file only adds grouping (category, type, search words, featured order). An entry whose page
 * does not exist is dropped, never faked.
 *
 * Type labels come from each detail page's own setup command (see getIntegrationSnippets):
 *   SDK          the "SDK" categories, set up with "Install the package"
 *   Destination  `vozango destinations add …`  (warehouses and databases Vozango loads data into)
 *   Connection   `vozango integrations connect …`  (apps and services connected from Settings → Integrations)
 *   Sign-in      `vozango auth providers add …`  (identity providers)
 *   Platform     part of Vozango itself: the API, webhooks, sync and export features, and the relay images,
 *                Helm chart and Terraform provider
 */
import type { IconName } from '../components/ui/Icon';
import { featuresData } from './featuresData';
import { getIntegrationSnippets, integrationsData } from './integrationsData';
import type { IntegrationCategory } from './types';

export const KINDS = ['SDK', 'Destination', 'Connection', 'Sign-in', 'Platform'] as const;
export type IntegrationKind = (typeof KINDS)[number];

export interface CategoryDef {
  id: string;
  name: string;
  blurb: string;
  icon: IconName;
}

export interface DirectoryItem {
  slug: string;
  href: string;
  name: string;
  summary: string;
  audience: string;
  category: string;
  kind: IntegrationKind;
  keywords: string;
  popular: number | null;
  icon: IconName;
  color: string;
}

/* Categories: the site's own integration categories, plus one for the platform features. */
export const CATEGORIES: CategoryDef[] = [
  { id: 'frontend-sdk', name: 'Frontend SDK', blurb: 'Track web apps built with React, Vue, Angular, Svelte and other frameworks.', icon: 'code' },
  { id: 'backend-sdk', name: 'Backend SDK', blurb: 'Send server-side events from Node.js, Python, Java, Go, Ruby, PHP, .NET and more.', icon: 'server' },
  { id: 'mobile-sdk', name: 'Mobile SDK', blurb: 'Capture screens and actions in iOS, Android, Flutter, React Native and Unity apps.', icon: 'smartphone' },
  { id: 'database-warehouse', name: 'Database & Warehouse', blurb: 'Load Vozango events into your warehouse, database or search index.', icon: 'database' },
  { id: 'cloud-infra', name: 'Cloud & Infra', blurb: 'Run collectors and relays on your cloud, edge or Kubernetes cluster.', icon: 'cloud' },
  { id: 'collaboration', name: 'Collaboration', blurb: 'Send alerts and insights to chat, issue trackers, on-call and automation tools.', icon: 'chat' },
  { id: 'auth-identity', name: 'Auth & Identity', blurb: 'Sign in with your identity provider and link users to analytics profiles.', icon: 'key' },
  { id: 'crm-marketing', name: 'CRM & Marketing', blurb: 'Share product usage with sales, support, marketing and billing tools.', icon: 'megaphone' },
  { id: 'data-pipelines', name: 'Data Pipelines', blurb: 'Move Vozango data through Kafka, Airbyte, Fivetran and dbt.', icon: 'network' },
  { id: 'apis-webhooks', name: 'APIs & Webhooks', blurb: 'Build on Vozango with its API, event streams, sync, export and SSO.', icon: 'webhook' },
];

const CATEGORY_ID: Record<IntegrationCategory, string> = {
  'Frontend SDK': 'frontend-sdk',
  'Backend SDK': 'backend-sdk',
  'Mobile SDK': 'mobile-sdk',
  'Database & Warehouse': 'database-warehouse',
  'Cloud & Infra': 'cloud-infra',
  Collaboration: 'collaboration',
  'Auth & Identity': 'auth-identity',
  'CRM & Marketing': 'crm-marketing',
  'Data Pipelines': 'data-pipelines',
};

/* Who each category is for (used by search only). */
const AUDIENCE: Record<string, string> = {
  'frontend-sdk': 'web engineers frontend developers',
  'backend-sdk': 'backend engineers server developers',
  'mobile-sdk': 'mobile engineers app developers game developers',
  'database-warehouse': 'data teams analysts data engineers',
  'cloud-infra': 'platform devops infrastructure teams',
  collaboration: 'product engineering operations on-call teams',
  'auth-identity': 'security it identity admins',
  'crm-marketing': 'sales customer success support marketing revenue teams',
  'data-pipelines': 'data engineers analytics engineers',
  'apis-webhooks': 'developers platform teams data teams it admins',
};

/* Extra search words per category, so "email", "alerts" or "warehouse" find the right entries. */
const CATEGORY_WORDS: Record<string, string> = {
  'frontend-sdk': 'sdk web website javascript typescript tracking browser spa',
  'backend-sdk': 'sdk server backend api tracking',
  'mobile-sdk': 'sdk mobile app ios android native offline',
  'database-warehouse': 'warehouse database export destination sql etl',
  'cloud-infra': 'cloud hosting deploy self-hosted relay collector infrastructure',
  collaboration: 'alerts notifications chat tickets automation workflow',
  'auth-identity': 'sso login sign in oauth saml identity users',
  'crm-marketing': 'crm marketing sales support billing customer',
  'data-pipelines': 'pipeline etl elt streaming warehouse',
  'apis-webhooks': 'api developer webhook integration export sync',
};

/* Per-entry search words: brand synonyms and use cases taken from each entry's own summary. */
const WORDS: Record<string, string> = {
  react: 'hooks provider nextjs',
  nextjs: 'next app router server components vercel',
  vuejs: 'vue3 directives',
  'vanilla-javascript': 'script tag cms html',
  nodejs: 'node typescript express',
  python: 'django fastapi flask workers',
  'java-spring-boot': 'java spring',
  'net-csharp': 'dotnet csharp asp.net',
  'php-and-laravel': 'php laravel',
  'ios-swift': 'iphone swift swiftui apple',
  'android-kotlin': 'android kotlin jetpack compose google',
  'react-native': 'rn expo ios android',
  postgresql: 'postgres',
  snowflake: 'warehouse dbt',
  'google-bigquery': 'bigquery gcp warehouse',
  'amazon-redshift': 'redshift aws s3 warehouse',
  aws: 'amazon s3 kinesis eventbridge',
  'google-cloud': 'gcp pubsub cloud run',
  'microsoft-azure': 'azure event hubs functions',
  kubernetes: 'k8s helm',
  slack: 'alerts digests channels chat messages',
  'microsoft-teams': 'teams alerts chat',
  jira: 'atlassian issues tickets bugs',
  pagerduty: 'incidents on-call paging',
  zapier: 'no-code automation workflows',
  n8n: 'workflow automation self-hosted',
  make: 'integromat scenarios automation',
  'google-oauth': 'google workspace gmail sign in',
  okta: 'saml scim sso',
  'microsoft-entra-id': 'azure ad active directory sso',
  salesforce: 'crm accounts health scores',
  hubspot: 'crm lead scoring marketing',
  intercom: 'support messages chat',
  stripe: 'billing payments revenue subscriptions',
  'apache-kafka': 'kafka streaming topics',
  'public-rest-and-graphql-api': 'rest graphql api developer query',
  'webhooks-and-event-streams': 'webhook streaming events endpoint',
  'reverse-etl-sync': 'crm cdp sync traits scores',
  'data-warehouse-export': 'snowflake bigquery redshift postgres export',
  'sso-and-scim-provisioning': 'saml oidc sso scim provisioning',
};

/* Featured order: the integrations this site features in its footer and home page. */
const POPULAR_ORDER = ['react', 'nodejs', 'python', 'ios-swift', 'snowflake', 'google-bigquery', 'slack', 'salesforce'];

/* Platform feature pages that describe a connection to outside systems. */
const PLATFORM_FEATURES = ['public-rest-and-graphql-api', 'webhooks-and-event-streams', 'reverse-etl-sync', 'data-warehouse-export', 'sso-and-scim-provisioning'];

function kindOf(install: string, isSdk: boolean): IntegrationKind {
  if (isSdk) return 'SDK';
  if (install.startsWith('vozango destinations add')) return 'Destination';
  if (install.startsWith('vozango auth providers add')) return 'Sign-in';
  if (install.startsWith('vozango integrations connect')) return 'Connection';
  return 'Platform'; // Helm chart, Docker images and the Terraform provider
}

const popularOf = (slug: string) => {
  const n = POPULAR_ORDER.indexOf(slug);
  return n < 0 ? null : n + 1;
};

const fromIntegrations: DirectoryItem[] = integrationsData.map((i) => {
  const category = CATEGORY_ID[i.category];
  return {
    slug: i.slug,
    href: `/sdks/${i.slug}`,
    name: i.name,
    summary: i.summary,
    audience: AUDIENCE[category],
    category,
    kind: kindOf(getIntegrationSnippets(i).install, i.category.includes('SDK')),
    keywords: `${i.name} ${CATEGORY_WORDS[category]} ${WORDS[i.slug] ?? ''}`.toLowerCase().trim(),
    popular: popularOf(i.slug),
    icon: i.icon,
    color: i.color,
  };
});

const fromFeatures: DirectoryItem[] = PLATFORM_FEATURES.flatMap((slug) => {
  const f = featuresData.find((x) => x.slug === slug);
  if (!f) return [];
  return [{
    slug: f.slug,
    href: `/features/${f.slug}`,
    name: f.name,
    summary: f.summary,
    audience: AUDIENCE['apis-webhooks'],
    category: 'apis-webhooks',
    kind: 'Platform' as const,
    keywords: `${f.name} ${CATEGORY_WORDS['apis-webhooks']} ${WORDS[f.slug] ?? ''}`.toLowerCase().trim(),
    popular: null,
    icon: f.icon as IconName,
    color: '#6366f1',
  }];
});

export const DIRECTORY: DirectoryItem[] = [...fromIntegrations, ...fromFeatures];

export const POPULAR = DIRECTORY.filter((d) => d.popular !== null).sort((a, b) => a.popular! - b.popular!);

export const categoryName = (id: string) => CATEGORIES.find((c) => c.id === id)?.name ?? id;
export const categoryCount = (id: string) => DIRECTORY.filter((d) => d.category === id).length;

export const letterOf = (name: string) => {
  const c = name.trim().charAt(0).toUpperCase();
  return /[A-Z]/.test(c) ? c : '0-9';
};
export const LETTERS = ['0-9', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')];
export const hasLetter = (l: string) => DIRECTORY.some((d) => letterOf(d.name) === l);
