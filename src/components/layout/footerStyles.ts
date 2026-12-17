/**
 * Shared footer type and rhythm, used by every link group in footer section 1, section 2 and the
 * /landing_page footer, so the whole footer reads as one block.
 * Heading: 11px bold uppercase, ~0.08em tracking. Links: 13px regular on a 21px line pitch.
 */
export const FOOTER_GAP = 'gap-x-6 sm:gap-x-8';
/** Footer link text: 13px regular, one 21px line per link. Colour comes from .footer-link (index.css). */
export const linkCls = 'footer-link focus-ring inline-block rounded text-[13px] font-normal leading-[21px] transition-colors';
/** Links sit on a 21px pitch: the line height is the spacing, so lists add no extra gap. */
export const listCls = 'space-y-0';
export const headingCls = 'footer-heading text-[11px] font-bold uppercase leading-4 tracking-[0.08em]';
