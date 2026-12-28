import { useEffect, useState } from 'react';
import { COUNTRIES, type Country } from './validation';

/**
 * Display currency for prices. The visitor's country is detected from their IP address (lib/validation COUNTRIES) and
 * prices show in its currency. Plans are billed in INR; other currencies are converted at today's rates (or the fixed
 * rates below when those cannot load; units per 1 US dollar) and labelled as estimates.
 */
export type CurrencyCode = string;

/** ISO 3166 country code → ISO 4217 currency code. */
const COUNTRY_CURRENCY: Record<string, CurrencyCode> = {
  AF: 'AFN', AL: 'ALL', DZ: 'DZD', AS: 'USD', AD: 'EUR', AO: 'AOA', AI: 'XCD', AG: 'XCD', AR: 'ARS', AM: 'AMD',
  AW: 'AWG', AU: 'AUD', AT: 'EUR', AZ: 'AZN', BS: 'BSD', BH: 'BHD', BD: 'BDT', BB: 'BBD', BY: 'BYN', BE: 'EUR',
  BZ: 'BZD', BJ: 'XOF', BM: 'BMD', BT: 'BTN', BO: 'BOB', BA: 'BAM', BW: 'BWP', BR: 'BRL', VG: 'USD', BN: 'BND',
  BG: 'EUR', BF: 'XOF', BI: 'BIF', KH: 'KHR', CM: 'XAF', CA: 'CAD', CV: 'CVE', KY: 'KYD', CF: 'XAF', TD: 'XAF',
  CL: 'CLP', CN: 'CNY', CO: 'COP', KM: 'KMF', CG: 'XAF', CD: 'CDF', CK: 'NZD', CR: 'CRC', CI: 'XOF', HR: 'EUR',
  CU: 'CUP', CW: 'XCG', CY: 'EUR', CZ: 'CZK', DK: 'DKK', DJ: 'DJF', DM: 'XCD', DO: 'DOP', EC: 'USD', EG: 'EGP',
  SV: 'USD', GQ: 'XAF', ER: 'ERN', EE: 'EUR', SZ: 'SZL', ET: 'ETB', FK: 'FKP', FO: 'DKK', FJ: 'FJD', FI: 'EUR',
  FR: 'EUR', GF: 'EUR', PF: 'XPF', GA: 'XAF', GM: 'GMD', GE: 'GEL', DE: 'EUR', GH: 'GHS', GI: 'GIP', GR: 'EUR',
  GL: 'DKK', GD: 'XCD', GP: 'EUR', GU: 'USD', GT: 'GTQ', GG: 'GBP', GN: 'GNF', GW: 'XOF', GY: 'GYD', HT: 'HTG',
  HN: 'HNL', HK: 'HKD', HU: 'HUF', IS: 'ISK', IN: 'INR', ID: 'IDR', IR: 'IRR', IQ: 'IQD', IE: 'EUR', IM: 'GBP',
  IL: 'ILS', IT: 'EUR', JM: 'JMD', JP: 'JPY', JE: 'GBP', JO: 'JOD', KZ: 'KZT', KE: 'KES', KI: 'AUD', XK: 'EUR',
  KW: 'KWD', KG: 'KGS', LA: 'LAK', LV: 'EUR', LB: 'LBP', LS: 'LSL', LR: 'LRD', LY: 'LYD', LI: 'CHF', LT: 'EUR',
  LU: 'EUR', MO: 'MOP', MG: 'MGA', MW: 'MWK', MY: 'MYR', MV: 'MVR', ML: 'XOF', MT: 'EUR', MH: 'USD', MQ: 'EUR',
  MR: 'MRU', MU: 'MUR', YT: 'EUR', MX: 'MXN', FM: 'USD', MD: 'MDL', MC: 'EUR', MN: 'MNT', ME: 'EUR', MS: 'XCD',
  MA: 'MAD', MZ: 'MZN', MM: 'MMK', NA: 'NAD', NR: 'AUD', NP: 'NPR', NL: 'EUR', NC: 'XPF', NZ: 'NZD', NI: 'NIO',
  NE: 'XOF', NG: 'NGN', NU: 'NZD', KP: 'KPW', MK: 'MKD', MP: 'USD', NO: 'NOK', OM: 'OMR', PK: 'PKR', PW: 'USD',
  PS: 'ILS', PA: 'USD', PG: 'PGK', PY: 'PYG', PE: 'PEN', PH: 'PHP', PL: 'PLN', PT: 'EUR', PR: 'USD', QA: 'QAR',
  RE: 'EUR', RO: 'RON', RU: 'RUB', RW: 'RWF', BL: 'EUR', SH: 'SHP', KN: 'XCD', LC: 'XCD', MF: 'EUR', PM: 'EUR',
  VC: 'XCD', WS: 'WST', SM: 'EUR', ST: 'STN', SA: 'SAR', SN: 'XOF', RS: 'RSD', SC: 'SCR', SL: 'SLE', SG: 'SGD',
  SX: 'XCG', SK: 'EUR', SI: 'EUR', SB: 'SBD', SO: 'SOS', ZA: 'ZAR', KR: 'KRW', SS: 'SSP', ES: 'EUR', LK: 'LKR',
  SD: 'SDG', SR: 'SRD', SE: 'SEK', CH: 'CHF', SY: 'SYP', TW: 'TWD', TJ: 'TJS', TZ: 'TZS', TH: 'THB', TL: 'USD',
  TG: 'XOF', TK: 'NZD', TO: 'TOP', TT: 'TTD', TN: 'TND', TR: 'TRY', TM: 'TMT', TC: 'USD', TV: 'AUD', VI: 'USD',
  UG: 'UGX', UA: 'UAH', AE: 'AED', GB: 'GBP', US: 'USD', UY: 'UYU', UZ: 'UZS', VU: 'VUV', VA: 'EUR', VE: 'VES',
  VN: 'VND', WF: 'XPF', YE: 'YER', ZM: 'ZMW', ZW: 'ZWG',
};

/** Fixed rates: units of each currency per 1 US dollar. Pegged currencies follow their anchor (EUR, INR, ZAR…). */
const RATES: Record<CurrencyCode, number> = {
  USD: 1, INR: 84, EUR: 0.92, GBP: 0.79,
  AED: 3.6725, AFN: 68, ALL: 83, AMD: 385, AOA: 915, ARS: 1450, AUD: 1.52, AWG: 1.79, AZN: 1.7, BAM: 1.8,
  BBD: 2, BDT: 122, BHD: 0.376, BIF: 2950, BMD: 1, BND: 1.3, BOB: 6.91, BRL: 5.4, BSD: 1, BTN: 84, BWP: 13.5,
  BYN: 3.2, BZD: 2, CAD: 1.38, CDF: 2850, CHF: 0.86, CLP: 940, CNY: 7.1, COP: 3900, CRC: 505, CUP: 24,
  CVE: 101.4, CZK: 21, DJF: 178, DKK: 6.86, DOP: 63, DZD: 130, EGP: 48, ERN: 15, ETB: 150, FJD: 2.25,
  FKP: 0.79, GEL: 2.7, GHS: 11, GIP: 0.79, GMD: 72, GNF: 8650, GTQ: 7.7, GYD: 209, HKD: 7.8, HNL: 26,
  HTG: 131, HUF: 360, IDR: 16500, ILS: 3.6, IQD: 1310, IRR: 42000, ISK: 135, JMD: 158, JOD: 0.709, JPY: 150,
  KES: 129, KGS: 87, KHR: 4020, KMF: 452, KPW: 900, KRW: 1400, KWD: 0.307, KYD: 0.83, KZT: 510, LAK: 21700,
  LBP: 89500, LKR: 300, LRD: 185, LSL: 17.5, LYD: 5.4, MAD: 9.3, MDL: 17, MGA: 4500, MKD: 56.6, MMK: 2100,
  MNT: 3580, MOP: 8.05, MRU: 39.8, MUR: 45.5, MVR: 15.4, MWK: 1735, MXN: 18.5, MYR: 4.3, MZN: 63.9, NAD: 17.5,
  NGN: 1500, NIO: 36.8, NOK: 10.4, NPR: 134.4, NZD: 1.7, OMR: 0.385, PEN: 3.5, PGK: 4.1, PHP: 58, PKR: 282,
  PLN: 3.9, PYG: 7500, QAR: 3.64, RON: 4.6, RSD: 108, RUB: 80, RWF: 1440, SAR: 3.75, SBD: 8.3, SCR: 14.2,
  SDG: 600, SEK: 9.8, SGD: 1.3, SHP: 0.79, SLE: 23, SOS: 571, SRD: 38, SSP: 4500, STN: 22.5, SYP: 13000,
  SZL: 17.5, THB: 33, TJS: 9.4, TMT: 3.5, TND: 3, TOP: 2.4, TRY: 42, TTD: 6.78, TWD: 31, TZS: 2450, UAH: 41.5,
  UGX: 3600, UYU: 40, UZS: 12000, VES: 200, VND: 26300, VUV: 120, WST: 2.75, XAF: 603, XCD: 2.7, XCG: 1.79,
  XOF: 603, XPF: 109.8, YER: 240, ZAR: 17.5, ZMW: 23, ZWG: 26.5,
};

export interface CountryCurrency extends Country { currency: CurrencyCode; symbol: string; currencyName: string }

function symbolOf(code: CurrencyCode): string {
  try {
    return new Intl.NumberFormat('en', { style: 'currency', currency: code, currencyDisplay: 'narrowSymbol' })
      .formatToParts(0).find((p) => p.type === 'currency')?.value ?? code;
  } catch { return code; }
}
function nameOf(code: CurrencyCode): string {
  try { return new Intl.DisplayNames(['en'], { type: 'currency' }).of(code) ?? code; } catch { return code; }
}

/** Every country (sorted by name) with its currency. */
export const COUNTRY_CURRENCIES: CountryCurrency[] = COUNTRIES.map((c) => {
  const currency = COUNTRY_CURRENCY[c.code] ?? 'USD';
  return { ...c, currency, symbol: symbolOf(currency), currencyName: nameOf(currency) };
});

const DEFAULT_COUNTRY = 'US';
export const countryCurrency = (code: string): CountryCurrency =>
  COUNTRY_CURRENCIES.find((c) => c.code === code) ?? COUNTRY_CURRENCIES.find((c) => c.code === DEFAULT_COUNTRY)!;

/* ---------- automatic detection: the visitor's country from their IP address, plus live exchange rates ---------- */

const GEO_KEY = 'vozango:geo';
const RATES_KEY = 'vozango:fx';
const GEO_TTL = 24 * 3600_000;
const RATES_TTL = 12 * 3600_000;
type Json = Record<string, unknown> | null;
/** Free, keyless endpoints, tried in order. If all fail: the browser guess below (INR in India, else USD-region default). */
const GEO_ENDPOINTS: [string, (j: Json) => unknown][] = [
  ['https://ipapi.co/json/', (j) => j?.country_code],
  ['https://ipwho.is/?fields=success,country_code', (j) => (j?.success === false ? undefined : j?.country_code)],
];
const RATES_URL = 'https://open.er-api.com/v6/latest/USD';

/** Today's rates once fetched (units per 1 USD); null until then, so the fixed table above is used. */
let liveRates: Record<string, number> | null = null;

function cached<T>(key: string, ttl: number): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const { at, v } = JSON.parse(raw) as { at: number; v: T };
    return Date.now() - at < ttl ? v : null;
  } catch { return null; }
}
function store(key: string, v: unknown) {
  try { localStorage.setItem(key, JSON.stringify({ at: Date.now(), v })); } catch { /* private mode */ }
}
async function getJson(url: string): Promise<Json> {
  const res = await fetch(url, { signal: AbortSignal.timeout(5000), headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}
const known = (code: unknown) =>
  typeof code === 'string' && COUNTRY_CURRENCIES.some((c) => c.code === code.toUpperCase()) ? code.toUpperCase() : undefined;

/** Fallback when the IP lookup fails: India's time zone, else the region in the visitor's language (en-GB → GB). */
function guess(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz === 'Asia/Kolkata' || tz === 'Asia/Calcutta') return 'IN';
    for (const lang of navigator.languages ?? [navigator.language]) {
      const region = lang.split('-')[1]?.toUpperCase();
      if (region && COUNTRY_CURRENCIES.some((c) => c.code === region)) return region;
    }
  } catch { /* ignore */ }
  return DEFAULT_COUNTRY;
}

async function detectCountry(): Promise<{ code: string; source: 'ip' | 'browser' }> {
  const hit = known(cached<string>(GEO_KEY, GEO_TTL));
  if (hit) return { code: hit, source: 'ip' };
  for (const [url, pick] of GEO_ENDPOINTS) {
    try {
      const code = known(pick(await getJson(url)));
      if (code) { store(GEO_KEY, code); return { code, source: 'ip' }; }
    } catch { /* try the next endpoint */ }
  }
  return { code: guess(), source: 'browser' };
}

async function loadRates(): Promise<boolean> {
  const hit = cached<Record<string, number>>(RATES_KEY, RATES_TTL);
  if (hit) { liveRates = hit; return true; }
  try {
    const j = await getJson(RATES_URL);
    const rates = j?.rates as Record<string, number> | undefined;
    if (j?.result === 'success' && rates?.USD === 1 && rates.INR > 0) { liveRates = rates; store(RATES_KEY, rates); return true; }
  } catch { /* keep the fixed table */ }
  return false;
}

type Detected = { code: string; source: 'default' | 'ip' | 'browser'; live: boolean };
const INITIAL: Detected = { code: DEFAULT_COUNTRY, source: 'default', live: false };
let detected = INITIAL;
let pending: Promise<void> | null = null;
const listeners = new Set<(d: Detected) => void>();

/** Runs once per page load (answers cached: country for a day, rates for 12 hours). */
function detect() {
  pending ??= Promise.all([detectCountry(), loadRates()]).then(([c, live]) => {
    detected = { code: c.code, source: c.source, live };
    listeners.forEach((l) => l(detected));
  });
  return pending;
}

export interface VisitorCurrency extends CountryCurrency {
  /** How the country was found: 'ip' (geolocation), 'browser' (time zone / language fallback) or 'default' (before detection). */
  source: Detected['source'];
  /** True when today's exchange rates loaded; false means the built-in fixed rates. */
  liveRates: boolean;
}

/**
 * The visitor's country and currency, detected automatically from their IP address (there is no manual picker).
 * Starts as the default so prerendered HTML hydrates cleanly, then switches to the detected country.
 */
export function useCountry(): VisitorCurrency {
  const [d, setD] = useState<Detected>(INITIAL);
  useEffect(() => {
    if (detected !== INITIAL) setD(detected);
    listeners.add(setD);
    void detect();
    return () => { listeners.delete(setD); };
  }, []);
  return { ...countryCurrency(d.code), source: d.source, liveRates: d.live };
}

/** Currency of the visitor's country. */
export function useCurrency(): CurrencyCode {
  return useCountry().currency;
}

const rateOf = (code: CurrencyCode) => liveRates?.[code] ?? RATES[code] ?? 1;

function format(value: number, code: CurrencyCode, digits: number): string {
  try {
    return new Intl.NumberFormat(code === 'INR' ? 'en-IN' : 'en', {
      style: 'currency', currency: code, currencyDisplay: 'narrowSymbol',
      minimumFractionDigits: digits, maximumFractionDigits: digits,
    }).format(value);
  } catch {
    return `${code} ${Math.round(value).toLocaleString('en')}`;
  }
}

/** Format a US-dollar amount in `code`. Small amounts keep two decimals. */
export function formatMoney(usd: number, code: CurrencyCode): string {
  const value = usd * rateOf(code);
  return format(value, code, value !== 0 && Math.abs(value) < 10 ? 2 : 0);
}

/**
 * Format a price set in `from` (the app bills plans in INR) for display in `code`. The plan's own currency
 * is exact; any other currency is an estimate at the current rate (label it as such).
 */
export function formatPlanMoney(amount: number, from: string, code: CurrencyCode): string {
  const value = from === code ? amount : (amount / rateOf(from)) * rateOf(code);
  return format(value, code, 0);
}
