import { PageHero } from '../components/sections/PageHero';
import { IntegrationsDirectory } from '../components/sections/IntegrationsDirectory';
import { DeepDive } from '../components/sections/DeepDive';
import { usePageMeta } from '../hooks/usePageMeta';
import { absoluteUrl, useJsonLd } from '../lib/seo';
import { CATEGORIES, DIRECTORY } from '../data/integrations-directory';

/* /integrations: the Integrations Directory. Breadcrumb JSON-LD comes from the hero's breadcrumb. */
export default function IntegrationsPage() {
  const n = DIRECTORY.length;
  usePageMeta(
    `Vozango Integrations: ${n} SDKs, Destinations & Apps`,
    `Browse ${n} Vozango integrations: SDKs for React, Node.js, Python and iOS, exports to Snowflake and BigQuery, and Slack, Jira and Salesforce connections.`,
    { keywords: ['vozango integrations', 'analytics sdk', 'analytics integrations', 'react analytics sdk', 'snowflake analytics export'] },
  );
  useJsonLd('integrations-directory', {
    '@type': 'CollectionPage',
    name: 'Vozango Integrations',
    url: absoluteUrl('/sdks'),
    description: `A directory of ${n} Vozango SDKs, destinations, connections, sign-in providers and platform APIs.`,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: n,
      itemListElement: DIRECTORY.map((d, i) => ({ '@type': 'ListItem', position: i + 1, name: d.name, url: absoluteUrl(d.href) })),
    },
  });

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Integrations' }]}
        eyebrow={`${n} SDKs & Integrations`}
        title={<>Vozango <span className="text-gradient">Integrations</span></>}
        subtitle={`Browse all ${n} ways to connect Vozango: typed SDKs for web, server and mobile, exports to your warehouse, and connections to chat, CRM, identity and cloud tools. Search by name, filter by type or by ${CATEGORIES.length} categories, and open any entry for its details.`}
      />
      <IntegrationsDirectory />
      <div className="mt-20">
        <DeepDive kind="platform" name="developer-first analytics" topic="developer" slug="hub-integrations" scene="hub" />
      </div>
    </>
  );
}
