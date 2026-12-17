import { cn } from '../../lib/utils';
import type { ReactNode } from 'react';

/** The Mastercard acceptance mark: red and yellow interlocking circles with the orange overlap. */
export function MastercardIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 30" className={className} role="img" aria-label="Mastercard">
      <circle cx="18" cy="15" r="12" fill="#EB001B" />
      <circle cx="30" cy="15" r="12" fill="#F79E1B" />
      <path d="M24 4.6a12 12 0 0 1 0 20.8 12 12 0 0 1 0-20.8Z" fill="#FF5F00" />
    </svg>
  );
}

const chip = 'flex h-8 items-center justify-center rounded-md bg-white px-2 shadow-sm ring-1 ring-black/5';

/** Accepted payment methods: Visa, Mastercard, RuPay, UPI and net banking. */
export function PaymentIcons({ className, label = 'We accept' }: { className?: string; label?: string }) {
  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      {label && <span className="mr-1 text-xs text-slate-400">{label}</span>}
      <span className={chip} title="Visa"><span className="text-[13px] font-black italic tracking-tight text-[#1A1F71]">VISA</span></span>
      <span className={chip} title="Mastercard"><MastercardIcon className="h-5 w-8" /></span>
      <span className={chip} title="RuPay"><span className="text-[12px] font-extrabold text-[#097A44]">Ru<span className="text-[#F37021]">Pay</span></span></span>
      <span className={chip} title="UPI"><span className="text-[12px] font-extrabold italic text-[#5F259F]">UPI</span></span>
      <span className={chip} title="Net banking"><span className="text-[11px] font-bold text-slate-700">Net Banking</span></span>
    </div>
  );
}

/**
 * Card-network badges for the footer strip, in the fixed order of the reference strip:
 * Mastercard → Maestro → Diners-style ring mark → PayPal → American Express → Visa.
 * Each badge is a filled brand tile (inline SVG, no requests) that reads the same in light and dark mode.
 */
const WHITE_TILE = 'bg-white ring-1 ring-inset ring-black/[0.06] dark:ring-0';
const FOOTER_BADGES: { name: string; tile: string; svg: ReactNode }[] = [
  {
    name: 'Mastercard',
    tile: 'bg-[#1c1f63] dark:ring-1 dark:ring-inset dark:ring-white/15',
    svg: <><circle cx="24.5" cy="20" r="10" fill="#eb001b" /><circle cx="35.5" cy="20" r="10" fill="#f79e1b" /><path d="M30 11.6a10 10 0 0 1 0 16.8 10 10 0 0 1 0-16.8Z" fill="#ff5f00" /></>,
  },
  {
    name: 'Maestro',
    tile: 'bg-[#0b56a8]',
    svg: <><circle cx="24.5" cy="20" r="10" fill="#0a2d82" /><circle cx="35.5" cy="20" r="10" fill="#e3242b" /><path d="M30 11.6a10 10 0 0 1 0 16.8 10 10 0 0 1 0-16.8Z" fill="#6b2a72" /></>,
  },
  {
    name: 'Diners Club',
    tile: WHITE_TILE,
    svg: <><circle cx="30" cy="20" r="10.5" fill="none" stroke="#0079be" strokeWidth="2.6" /><path d="M27 15v10M33 15v10" stroke="#0079be" strokeWidth="2.6" strokeLinecap="round" /></>,
  },
  {
    name: 'PayPal',
    tile: WHITE_TILE,
    svg: <><text x="30" y="18.5" textAnchor="middle" fontFamily="Verdana,Arial,Helvetica,sans-serif" fontWeight="700" fontStyle="italic" fontSize="11.5" fill="#253b80">Pay</text><text x="30" y="31.5" textAnchor="middle" fontFamily="Verdana,Arial,Helvetica,sans-serif" fontWeight="700" fontStyle="italic" fontSize="11.5" fill="#179bd7">Pal</text></>,
  },
  {
    name: 'American Express',
    tile: 'bg-[#2e77bc]',
    svg: <><text x="30" y="19" textAnchor="middle" textLength="44" lengthAdjust="spacingAndGlyphs" fontFamily="Arial Black,Arial,Helvetica,sans-serif" fontWeight="900" fontSize="8.5" fill="#fff">AMERICAN</text><text x="30" y="28.5" textAnchor="middle" textLength="40" lengthAdjust="spacingAndGlyphs" fontFamily="Arial Black,Arial,Helvetica,sans-serif" fontWeight="900" fontSize="8.5" fill="#fff">EXPRESS</text></>,
  },
  {
    name: 'Visa',
    tile: WHITE_TILE,
    svg: <text x="30" y="25.5" textAnchor="middle" fontFamily="Arial Black,Arial,Helvetica,sans-serif" fontWeight="900" fontStyle="italic" fontSize="15" fill="#1a1f71">VISA</text>,
  },
];

/** "WE ACCEPT" + one row of identical 3:2 brand tiles (32px tall, 24px on small phones), centred; on phones the label sits above. */
export function FooterPaymentBadges({ className }: { className?: string }) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-2 sm:flex-row sm:gap-5', className)}>
    <span className="footer-text text-[11px] font-bold uppercase leading-none tracking-[0.08em]">We Accept</span>
    <ul aria-label="Accepted payment methods" className="m-0 flex list-none flex-nowrap items-center justify-center gap-2 p-0 min-[481px]:gap-2.5">
      {FOOTER_BADGES.map((b) => (
        <li key={b.name} title={b.name} className={cn('block h-6 flex-none overflow-hidden rounded-[6px] leading-none shadow-[0_1px_2px_rgb(15_23_42/.08)] [aspect-ratio:3/2] min-[481px]:h-8 dark:shadow-none', b.tile)}>
          <svg viewBox="0 0 60 40" role="img" aria-label={b.name} className="block h-full w-full">{b.svg}</svg>
        </li>
      ))}
    </ul>
    </div>
  );
}
