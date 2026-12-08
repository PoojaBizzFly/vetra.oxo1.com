/**
 * True while the first, prerendered page is being hydrated (and during prerendering itself).
 * Above-the-fold entrance animations use it to start in their final state, so the static HTML is
 * visible immediately and nothing re-animates when React takes over. Later navigations animate normally.
 */
let firstPage = typeof document === 'undefined' || Boolean(document.getElementById('root')?.firstElementChild);

export const isFirstPage = () => firstPage;
export const markFirstPageDone = () => { firstPage = false; };
