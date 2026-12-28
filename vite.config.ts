import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

/**
 * `vite preview` only maps /pricing/ (with a slash) to dist/pricing/index.html. Static hosts map
 * /pricing too, so mirror that here: prerendered pages are served exactly as in production, and
 * unknown paths get the prerendered 404 page.
 */
function prerenderedRoutes(): Plugin {
  return {
    name: 'prerendered-routes',
    configurePreviewServer(server) {
      const dist = server.config.build.outDir;
      server.middlewares.use((req, _res, next) => {
        const path = (req.url ?? '/').split('?')[0];
        if (req.method === 'GET' && !path.includes('.') && path !== '/') {
          const clean = path.replace(/\/+$/, '');
          if (existsSync(join(dist, clean, 'index.html'))) req.url = `${clean}/index.html`;
          else if ((req.headers.accept ?? '').includes('text/html')) req.url = '/404.html';
        }
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), prerenderedRoutes()],
  build: {
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes('node_modules')) {
            // Classify by the package that owns the file (the last node_modules segment).
            const pkg = id.split('node_modules/').pop()?.split('/')[0] ?? '';
            // Charting libs get no manual group: a group also captures its dependencies (React,
            // react-is…), which put a 500 KB chunk on every page. Left alone, they split naturally
            // into lazy chunks that only load on pages that actually draw charts.
            if (
              pkg === 'recharts' || pkg.startsWith('d3-') || pkg === 'victory-vendor' ||
              pkg === '@reduxjs' || pkg === 'immer' || pkg === 'reselect' || pkg === 'es-toolkit' ||
              pkg === 'decimal.js-light' || pkg === 'eventemitter3' || pkg === 'react-redux'
            ) return undefined;
            // framer-motion is not grouped: the core stays with the page, the full feature set (LazyMotion)
            // splits into its own lazy chunk.
            if (pkg === 'framer-motion' || pkg.startsWith('motion-')) return undefined;
            // three.js + react-three-fiber (and their own dependencies) are only used by the WebGL scenes on
            // the /vozango landing page: keep them out of the shared vendor chunk so no other page downloads them.
            if (
              pkg === 'three' || pkg === '@react-three' || pkg === 'its-fine' || pkg === 'suspend-react' || pkg === 'zustand' ||
              pkg === 'react-use-measure' || pkg === 'base64-js' || pkg === 'buffer' || pkg === 'ieee754' || pkg === '@babel'
            ) return undefined;
            return 'vendor';
          }
        },
      },
    },
  },
});
