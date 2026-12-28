import { Link } from 'react-router-dom';
import type { CSSProperties } from 'react';
import { TypedText } from '../components/ui/TypedText';
import { TiltSurface } from '../components/ui/Interactive3D';
import { AwardBadge, Medallion } from '../components/recognition/AwardBadge';
import { RecognitionSection } from '../components/recognition/RecognitionSection';
import { recognitionPlatforms, recognitionThemes, verifiedAwards } from '../data/recognition';
import { AWARDS_DATA, visibleAwards } from '../data/awards';
import { AwardShowcase } from '../components/recognition/AwardShowcase';
import { usePageMeta } from '../hooks/usePageMeta';
import { breadcrumbLd, useJsonLd } from '../lib/seo';
import { PageFaq } from '../components/sections/PageContent';

/**
 * /recognition: Awards & Recognition. Honest by design: verified awards appear only once issued and
 * checkable (src/data/recognition.ts, empty for now); review platforms are shown as places Vozango may be
 * reviewed in future, with no ratings. Ported from the design kit (Kit 3).
 */
const Icon = ({ d, size = 20 }: { d: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);

const idx = (i: number) => ({ '--i': i }) as CSSProperties;

const scrollTo = (id: string) => (e: React.MouseEvent) => {
  const el = document.getElementById(id);
  if (!el) return;
  e.preventDefault();
  el.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
};

export default function RecognitionPage() {
  usePageMeta('Recognition', 'Awards and recognition for Vozango. Verified awards are published here once received, along with the review platforms where Vozango may be reviewed.', { keywords: ['vozango awards', 'vozango recognition', 'activity analytics reviews'] });
  useJsonLd('breadcrumb', breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Recognition', path: '/about/recognition' }]));
  // Awards from src/data/awards.ts (placeholders only in dev/preview builds) plus verified ones from data/recognition.ts.
  const awards = visibleAwards();
  const realCount = verifiedAwards.length + AWARDS_DATA.filter((a) => !a.placeholder).length;
  const hasVerified = realCount > 0;
  return (
    <div className="vx rc-page">
      <section className="rc-hero" aria-labelledby="rc-hero-h">
        <div className="rc-hero-light" aria-hidden="true" />
        <div className="rc-hero-grid" aria-hidden="true" />
        <div className="rc-wrap rc-hero-in">
          <div className="rc-hero-medal">
            <div style={{ width: 176, height: 176 }}>
              <TiltSurface max={18} perspective={700}>
                <div className="rc-float">
                  <Medallion tone="gold" size={176}>
                    <svg width="38" height="38" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21.1l1.4-7L2 9.3l7-.8z" /></svg>
                  </Medallion>
                  <span className="rc-sweep" aria-hidden="true" />
                </div>
              </TiltSurface>
            </div>
            <span className="rc-hero-plinth" aria-hidden="true" />
          </div>
          <p className="rc-eyebrow rc-eyebrow-center"><span aria-hidden="true" />Awards &amp; Recognition<span aria-hidden="true" /></p>
          <h1 id="rc-hero-h"><TypedText text="Recognised For" /> <em><TypedText text="Excellence" /></em></h1>
          <p className="rc-lede">
            Vozango is building its track record. We never claim awards we have not earned: every verified award or rating
            will be published on this page.
          </p>
          <div className="rc-hero-actions">
            <a className="rc-btn rc-btn-primary" href="#featured" onClick={scrollTo('featured')}>View Verified Awards</a>
            <a className="rc-btn rc-btn-ghost" href="#platforms" onClick={scrollTo('platforms')}>Explore Review Platforms</a>
          </div>
          <ul className="rc-principles" aria-label="Our recognition principles">
            <li>Verified Sources Only</li>
            <li>No Invented Ratings</li>
          </ul>
        </div>
      </section>

      <RecognitionSection id="featured" eyebrow="Featured" title="Featured Recognition" intro="Awards appear here only after they are issued and can be checked on the issuing platform.">
        {awards.length > 0 || verifiedAwards.length > 0 ? (
          <div className="grid gap-8">
            {awards.length > 0 && <AwardShowcase awards={awards} />}
            {awards.some((a) => a.placeholder) && (
              <p className="text-center text-xs text-slate-500 dark:text-slate-400">Sample awards for preview. They are hidden on the live site until real awards are added in src/data/awards.ts.</p>
            )}
            {verifiedAwards.length > 0 && <div className="rc-grid rc-stagger">{verifiedAwards.map((a, i) => <div key={a.id} style={idx(i)}><AwardBadge item={a} /></div>)}</div>}
          </div>
        ) : (
          <div className="rc-empty rc-stagger">
            <div className="rc-slots" aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <div key={i} className="rc-slot" style={idx(i)}>
                  <span className="rc-slot-ring" />
                  <span className="rc-slot-shimmer" />
                </div>
              ))}
            </div>
            <div className="rc-empty-copy" style={idx(3)}>
              <h3>Verified Awards Will Appear Here</h3>
              <p>These places are reserved for recognition Vozango earns. Each award will be shown with its year and a link to verify it.</p>
            </div>
          </div>
        )}
      </RecognitionSection>

      <RecognitionSection id="themes" tone="alt" eyebrow="Working Towards" title="Recognition Categories" intro="The kinds of recognition Vozango is working towards. None of these have been awarded.">
        <div className="rc-themes rc-stagger">
          {recognitionThemes.map((t, i) => (
            <article key={t.title} className="rc-theme" style={idx(i)}>
              <div className="rc-theme-top">
                <span className="rc-theme-ico"><Icon d={t.icon} /></span>
                <span className="rc-pill rc-pill-pot"><i aria-hidden="true" />Not Yet Awarded</span>
              </div>
              <h3>{t.title}</h3>
              <p>{t.description}</p>
              <p className="rc-theme-plat"><span>Relevant Platforms</span>{t.platforms.join(' · ')}</p>
            </article>
          ))}
        </div>
      </RecognitionSection>

      <RecognitionSection id="platforms" eyebrow="Customer Ratings" title="Customer Ratings & Review Platforms" intro="Public platforms where customers may review Vozango in future. No ratings are shown because none have been verified.">
        <ul className="rc-platforms rc-stagger">
          {recognitionPlatforms.map((p, i) => (
            <li key={p.id} style={idx(i)}>
              <span className="rc-mono" aria-hidden="true">{p.mark}</span>
              <span className="rc-platforms-txt"><b>{p.platform}</b><small>{p.category}</small></span>
              <span className="rc-rating">No Rating Yet</span>
            </li>
          ))}
        </ul>
      </RecognitionSection>

      <RecognitionSection id="gallery" tone="alt" eyebrow="Gallery" title="Award Gallery" intro="Badge cards for each platform. Potential platforms are not awards and carry no rating.">
        <div className="rc-grid rc-stagger">
          {[...verifiedAwards, ...recognitionPlatforms].map((a, i) => <div key={a.id} className="rc-grid-cell" style={idx(i)}><AwardBadge item={a} /></div>)}
        </div>
      </RecognitionSection>

      <PageFaq
        className="mb-24"
        subtitle="Quick answers about how Vozango publishes awards and ratings. Can’t find yours? Our team is one message away."
        faqs={[
          { q: 'Has Vozango won any awards?', a: hasVerified ? `Yes. ${realCount} verified award${realCount > 1 ? 's are' : ' is'} listed on this page, each with a link to check it on the issuing platform.` : 'Not yet. Vozango is building its track record, and awards are published here only after they are issued and can be checked on the issuing platform.' },
          { q: 'Why are no customer ratings shown?', a: 'We show a rating only once it has been verified on a public review platform. Until then, each platform is listed with “No Rating Yet” rather than an invented score.' },
          { q: 'Which review platforms may list Vozango?', a: `Platforms where customers may review Vozango in future include ${recognitionPlatforms.map((p) => p.platform).join(', ')}.` },
          { q: 'Do the recognition categories mean Vozango has won them?', a: 'No. The categories show the kinds of recognition Vozango is working towards. None of them have been awarded.' },
          { q: 'How can I share feedback about Vozango?', a: 'Use the contact page to tell us how Vozango works for your team. Honest feedback helps us improve the product.' },
        ]}
      />

      <section className="rc-cta-wrap" aria-labelledby="rc-cta-h">
        <div className="rc-wrap">
          <div className="rc-cta">
            <h2 id="rc-cta-h">Using Vozango?</h2>
            <p>Honest feedback helps us improve. Tell us how Vozango works for your team.</p>
            <Link className="rc-btn rc-btn-primary" to="/contact-us">Share Your Feedback</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
