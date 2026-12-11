import type { IconName } from '../components/ui/Icon';

export type FeatureCategory = 'Capture' | 'Analyze' | 'AI Intelligence' | 'Automate' | 'Govern & Secure' | 'Platform';

export interface Feature {
  slug: string;
  name: string;
  category: FeatureCategory;
  icon: IconName;
  summary: string;
  /** Short highlight shown on cards ("<5ms", "100% coverage"…) */
  stat: string;
}

export type SolutionKind = 'industry' | 'use-case';
export interface Solution {
  slug: string;
  name: string;
  kind: SolutionKind;
  group: string;
  icon: IconName;
  summary: string;
}

export type IntegrationCategory =
  | 'Frontend SDK' | 'Backend SDK' | 'Mobile SDK' | 'Database & Warehouse' | 'Cloud & Infra'
  | 'Collaboration' | 'Auth & Identity' | 'CRM & Marketing' | 'Data Pipelines';

export type SnippetKind =
  | 'react' | 'next' | 'vue' | 'angular' | 'svelte' | 'js' | 'node' | 'python' | 'java' | 'kotlin' | 'go' | 'ruby'
  | 'php' | 'dotnet' | 'rust' | 'elixir' | 'dart' | 'swift' | 'rn' | 'sql' | 'redis' | 'webhook' | 'cloud' | 'oauth' | 'pipeline';

export interface Integration {
  slug: string;
  name: string;
  category: IntegrationCategory;
  kind: SnippetKind;
  icon: IconName;
  color: string;
  summary: string;
}

export type DocSection =
  | 'Getting Started' | 'SDK Guides' | 'API Reference' | 'Core Concepts' | 'Guides & Tutorials'
  | 'Error Codes' | 'Changelog' | 'Engineering Blog';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface Doc {
  slug: string;
  title: string;
  /** Short display heading for the page h1; the full title (and its slug) is kept for SEO and URLs. */
  heading?: string;
  section: DocSection;
  summary: string;
  method?: HttpMethod;
  endpoint?: string;
  date?: string;
  readTime?: number;
}

export interface CaseStudy {
  slug: string;
  company: string;
  industry: string;
  solutionSlug: string;
  logoColor: string;
  headline: string;
  summary: string;
  metrics: { label: string; value: string }[];
  quote: string;
  person: string;
  role: string;
  image: string;
  features: string[];
}

export type SearchType =
  | 'Page' | 'Feature' | 'Solution' | 'Integration' | 'Docs' | 'API' | 'Case Study' | 'Changelog' | 'Blog' | 'Legal';

export interface SearchEntry {
  title: string;
  path: string;
  type: SearchType;
  description: string;
  keywords?: string;
}
