import { LiveViewPreview } from '../sections/LiveViewsBento';

/* Product screens for the /vozango landing page. Instead of new mock dashboards these are Vozango's own live
   views (the same components used on the home page and feature pages), so every screen matches the site.
   They are animated illustrations with sample data and are labelled as such wherever they appear. */

export type DashKind = 'funnel' | 'anomaly' | 'residency' | 'activity';

const VIEW: Record<DashKind, { slug: string; title: string; url: string }> = {
  funnel: { slug: 'funnel-analytics', title: 'User Journeys & Funnels', url: 'app.vetra.oxo1.com/funnels/checkout' },
  anomaly: { slug: 'ai-anomaly-detection', title: 'AI Anomaly Detection', url: 'app.vetra.oxo1.com/alerts/anomalies' },
  residency: { slug: 'data-residency-controls', title: 'Data Residency Routing', url: 'app.vetra.oxo1.com/infra/regions' },
  activity: { slug: 'active-vs-idle-time-tracker', title: 'Active Vs. Idle Time', url: 'app.vozango.com/engagement' },
};

export const dashUrl = (kind: DashKind) => VIEW[kind].url;
export const dashTitle = (kind: DashKind) => VIEW[kind].title;

export function Dash({ kind }: { kind: DashKind }) {
  const v = VIEW[kind];
  return (
    <div className="l3-dash" role="img" aria-label={`Illustrative Vozango screen: ${v.title}, with sample data`}>
      <LiveViewPreview slug={v.slug} title={v.title} />
    </div>
  );
}
