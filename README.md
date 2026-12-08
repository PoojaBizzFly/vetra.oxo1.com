# vetra.oxo1.com — frontend

AI-powered user activity, behaviour analytics and workflow automation platform. This is a standalone marketing and product website built with React, Vite, TypeScript and Tailwind CSS. All data is mock data held in client-side state, so it needs no backend.

## Scripts

```bash
npm install
npm run dev          # local dev server
npm run build        # sitemap + robots, type-check, production build, then prerender every route to static HTML
npm run sitemap      # regenerate public/sitemap.xml and public/robots.txt only
npm run preview      # serve the production build
npm run check-links  # verify every page in the registry and every hard-coded internal link
npm run audit-seo    # audit the prerendered HTML in dist/ the way a no-JS crawler sees it
```

## Structure

```
src/
  components/
    layout/    Navbar (mega menus, theme toggle), Footer, SearchModal (Ctrl/⌘+K), AuthModal, Layout
    sections/  AnalyticsShowcase, LiveSimulator, PricingCalculator, PipelineFlow, Cards, PageHero, CTA, DocsSidebar, AuthForm
    ui/        Button, CodeBlock, Icon registry, Media (image/video + canvas fallback), Reveal, Counter, …
  data/        featuresData, solutionsData, integrationsData, docsData, caseStudiesData, pagesRegistry (search index + counts), media
  hooks/       useTheme, useToast, useModals, useCopy, useCountUp, usePageMeta
  lib/         utils (seeded generators), mockData (dashboard series), chartTheme (validated chart palette)
  pages/       core pages + dynamic detail pages
```

## Page engine

The dynamic routes `/features/:slug`, `/solutions/:slug`, `/integrations/:slug`, `/docs/:slug`, `/case-studies/:slug` and `/legal/:slug` render from the typed data files. Detail content (metrics, charts, snippets, FAQs, related items) is generated deterministically from each slug, so a given page shows the same content on every visit. To add a page, add a row to the matching data file. It then appears in search, the sitemap and the page counts automatically.

## Prerendering & SEO

`npm run build` finishes with `scripts/prerender.mjs`, which renders every URL in the sitemap (plus `/login`, `/signup` and a `404.html`) through `src/entry-server.tsx`. Each `dist/<route>/index.html` contains the page's real markup and its own title, description, canonical, Open Graph, Twitter and JSON-LD tags, so search engines and link-preview bots see the full page without running JavaScript. In the browser, `src/main.tsx` hydrates that markup.

Rendering must be deterministic: don't read `window`, `localStorage`, the clock or `Math.random()` while rendering. Do that in `useEffect`, and format numbers with an explicit locale such as `toLocaleString('en-US')`.

## Deploying

Upload `dist/`. Static hosts (Netlify, Vercel, Cloudflare Pages, S3/CloudFront, nginx with `try_files $uri $uri/index.html /404.html`) serve `/pricing` from `pricing/index.html` automatically. Serve `404.html` for unknown paths.
