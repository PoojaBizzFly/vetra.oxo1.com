/**
 * Build-time renderer used by scripts/prerender.mjs: turns one URL into static HTML plus the head tags
 * (title, meta, canonical, Open Graph, Twitter, JSON-LD) the page's hooks registered while rendering.
 */
import { PassThrough } from 'node:stream';
import { prerenderToNodeStream } from 'react-dom/static';
import { createStaticHandler, createStaticRouter, StaticRouterProvider } from 'react-router-dom';
import { routes } from './routes';
import { Providers } from './Providers';
import { buildSeo, ssrHead } from './lib/seo';

const handler = createStaticHandler(routes);

const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export async function render(url: string): Promise<{ html: string; head: string }> {
  ssrHead.seo = null;
  ssrHead.ld.clear();
  const context = await handler.query(new Request(`http://localhost${url}`));
  if (context instanceof Response) throw new Error(`Unexpected redirect while prerendering ${url}`);
  const router = createStaticRouter(handler.dataRoutes, context);

  const { prelude } = await prerenderToNodeStream(
    <Providers>
      <StaticRouterProvider router={router} context={context} hydrate={false} />
    </Providers>,
  );
  const html = await new Promise<string>((resolve, reject) => {
    let out = '';
    const sink = new PassThrough();
    sink.on('data', (c: Buffer) => { out += c.toString('utf8'); });
    sink.on('end', () => resolve(out));
    sink.on('error', reject);
    prelude.pipe(sink);
  });

  const seo = buildSeo(ssrHead.seo ?? { path: url });
  const tags = [
    `<title>${esc(seo.title)}</title>`,
    `<link rel="canonical" href="${esc(seo.canonical)}" />`,
    ...seo.meta.map(([attr, key, content]) => `<meta ${attr}="${key}" content="${esc(content)}" />`),
    ...[...ssrHead.ld].map(([id, json]) => `<script type="application/ld+json" data-ld="${esc(id)}">${json.replace(/</g, '\\u003c')}</script>`),
  ];
  return { html, head: tags.join('\n    ') };
}
