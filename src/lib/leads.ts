/**
 * Sends form submissions (contact, demo call, meeting, application demo, careers, deals) to the
 * lead webhook. Set VITE_LEAD_WEBHOOK_URL to an n8n "Webhook" node URL (or any endpoint that accepts
 * JSON) and every form on the site posts there. Without it, submissions are simulated locally so the
 * site still works in development and previews.
 */
export type LeadType = 'contact' | 'demo-call' | 'meeting' | 'app-demo' | 'career' | 'signup' | 'deal' | 'ama';

export async function submitLead(type: LeadType, data: Record<string, string | undefined>): Promise<void> {
  const url = import.meta.env.VITE_LEAD_WEBHOOK_URL as string | undefined;
  const payload = {
    type,
    ...data,
    page: typeof window !== 'undefined' ? window.location.pathname : '',
    submittedAt: new Date().toISOString(),
    source: 'vetra.oxo1.com',
  };
  if (!url) {
    await new Promise((r) => setTimeout(r, 800));
    if (import.meta.env.DEV) console.info('[lead] VITE_LEAD_WEBHOOK_URL not set; simulated submission', payload);
    return;
  }
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  if (!res.ok) throw new Error(`Submission failed (${res.status})`);
}
