/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** n8n (or any JSON) webhook that receives every form submission. Optional: simulated when unset. */
  readonly VITE_LEAD_WEBHOOK_URL?: string;
  /** External offers platform; the Deals page links to it when set. */
  readonly VITE_DEALS_URL?: string;
  /** Passcode for the /ama/admin dashboard. Optional: without it the dashboard opens directly. */
  readonly VITE_AMA_ADMIN_PASSCODE?: string;
}
interface ImportMeta { readonly env: ImportMetaEnv }
