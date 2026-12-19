import { useEffect, useState } from 'react';
import { istDay } from '../lib/istDate';

/**
 * The day the first render uses. While prerendering it is the build day, which scripts/prerender.mjs
 * stamps on #root as `data-today`; in the browser it is read back from there, so hydration renders
 * exactly what the static HTML holds. Without a stamp (dev server) it is simply today.
 */
const stamped = typeof document === 'undefined' ? undefined : document.getElementById('root')?.dataset.today;
export const INITIAL_DAY = stamped && /^\d{4}-\d{2}-\d{2}$/.test(stamped) ? stamped : istDay(Date.now());

/**
 * Today's IST date ("YYYY-MM-DD"): the prerendered day first, the real one right after mount, and the
 * next one when midnight passes on an open page. Re-renders only when the day changes.
 */
export function useToday(): string {
  const [day, setDay] = useState(INITIAL_DAY);
  useEffect(() => {
    const update = () => setDay(istDay(Date.now()));
    update();
    const id = window.setInterval(update, 60_000);
    return () => window.clearInterval(id);
  }, []);
  return day;
}
