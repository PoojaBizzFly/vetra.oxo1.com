import { useEffect, useState } from 'react';

/**
 * Display currency for prices. Plans are set in US dollars; other currencies are converted at the
 * fixed rates below (update them when the price list changes).
 */
export type CurrencyCode = 'USD' | 'INR' | 'EUR' | 'GBP';

export const CURRENCIES: { code: CurrencyCode; symbol: string; label: string; rate: number; locale: string }[] = [
  { code: 'USD', symbol: '$', label: 'US Dollar', rate: 1, locale: 'en-US' },
  { code: 'INR', symbol: '₹', label: 'Indian Rupee', rate: 84, locale: 'en-IN' },
  { code: 'EUR', symbol: '€', label: 'Euro', rate: 0.92, locale: 'en-IE' },
  { code: 'GBP', symbol: '£', label: 'British Pound', rate: 0.79, locale: 'en-GB' },
];

const KEY = 'vetra-currency';
const EVENT = 'site:currency';

function stored(): CurrencyCode | null {
  try {
    const v = localStorage.getItem(KEY);
    return CURRENCIES.some((c) => c.code === v) ? (v as CurrencyCode) : null;
  } catch { return null; }
}

/** Visitors in India see rupees until they choose otherwise. */
function guess(): CurrencyCode {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz === 'Asia/Kolkata' || tz === 'Asia/Calcutta') return 'INR';
  } catch { /* ignore */ }
  return 'USD';
}

export function setCurrency(code: CurrencyCode) {
  try { localStorage.setItem(KEY, code); } catch { /* private mode */ }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: code }));
}

/** Current currency. Starts as USD so prerendered HTML hydrates cleanly, then applies the visitor's choice. */
export function useCurrency(): CurrencyCode {
  const [code, setCode] = useState<CurrencyCode>('USD');
  useEffect(() => {
    setCode(stored() ?? guess());
    const on = (e: Event) => setCode((e as CustomEvent<CurrencyCode>).detail);
    window.addEventListener(EVENT, on);
    return () => window.removeEventListener(EVENT, on);
  }, []);
  return code;
}

/** Format a US-dollar amount in `code`. Small amounts keep two decimals. */
export function formatMoney(usd: number, code: CurrencyCode): string {
  const c = CURRENCIES.find((x) => x.code === code) ?? CURRENCIES[0];
  const value = usd * c.rate;
  const small = value !== 0 && Math.abs(value) < 10;
  return new Intl.NumberFormat(c.locale, {
    style: 'currency', currency: c.code,
    minimumFractionDigits: small ? 2 : 0, maximumFractionDigits: small ? 2 : 0,
  }).format(value);
}

/**
 * Format a price set in `from` (the app bills plans in INR) for display in `code`. The plan's own currency
 * is exact; any other currency is an estimate at the fixed rates above (label it as such).
 */
export function formatPlanMoney(amount: number, from: string, code: CurrencyCode): string {
  const src = CURRENCIES.find((x) => x.code === from) ?? CURRENCIES[0];
  const c = CURRENCIES.find((x) => x.code === code) ?? CURRENCIES[0];
  const value = from === code ? amount : (amount / src.rate) * c.rate;
  return new Intl.NumberFormat(c.locale, { style: 'currency', currency: c.code, maximumFractionDigits: 0 }).format(value);
}
