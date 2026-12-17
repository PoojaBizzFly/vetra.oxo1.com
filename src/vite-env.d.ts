/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** n8n (or any JSON) webhook that receives every form submission. Optional: simulated when unset. */
  readonly VITE_LEAD_WEBHOOK_URL?: string;
  /** External offers platform; the Deals page links to it when set. */
  readonly VITE_DEALS_URL?: string;
  /** Set to "false" to switch every promotion off (deal links, pricing highlights, offer pop-up). */
  readonly VITE_DEALS_ENABLED?: string;
  /** "true" shows the placeholder awards in src/data/awards.ts in a production build (preview only). */
  readonly VITE_SHOW_PLACEHOLDER_AWARDS?: string;
}
interface ImportMeta { readonly env: ImportMetaEnv }
