import { cn } from '../../lib/utils';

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
