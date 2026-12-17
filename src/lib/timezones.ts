/**
 * Time zones for demo booking. All conversions use the browser's IANA time-zone database through
 * Intl.DateTimeFormat, so daylight-saving changes (US, UK, EU, Australia…) are always exact: no offsets are
 * hard-coded. Abbreviations come from Intl where it has one (EST, BST, CET, AEDT…); the short map below only
 * names zones that never change their clocks (GST, SGT, IST…), so it cannot drift.
 */

export const IST_TZ = 'Asia/Kolkata';

export interface TzOption {
  /** Unique id: ISO country code + city (or the IANA name for a detected zone). */
  id: string;
  code: string;
  flag: string;
  country: string;
  city?: string;
  tz: string;
}

const flagOf = (code: string) => (code.length === 2 ? String.fromCodePoint(...[...code].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65)) : '🌐');

/** code|country|city (blank for single-zone countries)|IANA zone */
const RAW = `IN|India||Asia/Kolkata
US|United States|New York|America/New_York
US|United States|Chicago|America/Chicago
US|United States|Denver|America/Denver
US|United States|Phoenix|America/Phoenix
US|United States|Los Angeles|America/Los_Angeles
US|United States|Anchorage|America/Anchorage
US|United States|Honolulu|Pacific/Honolulu
GB|United Kingdom||Europe/London
AE|United Arab Emirates||Asia/Dubai
DE|Germany||Europe/Berlin
SG|Singapore||Asia/Singapore
AU|Australia|Sydney|Australia/Sydney
AU|Australia|Melbourne|Australia/Melbourne
AU|Australia|Brisbane|Australia/Brisbane
AU|Australia|Adelaide|Australia/Adelaide
AU|Australia|Perth|Australia/Perth
CA|Canada|Toronto|America/Toronto
CA|Canada|Winnipeg|America/Winnipeg
CA|Canada|Edmonton|America/Edmonton
CA|Canada|Vancouver|America/Vancouver
CA|Canada|Halifax|America/Halifax
IE|Ireland||Europe/Dublin
FR|France||Europe/Paris
NL|Netherlands||Europe/Amsterdam
BE|Belgium||Europe/Brussels
ES|Spain||Europe/Madrid
PT|Portugal||Europe/Lisbon
IT|Italy||Europe/Rome
CH|Switzerland||Europe/Zurich
AT|Austria||Europe/Vienna
SE|Sweden||Europe/Stockholm
NO|Norway||Europe/Oslo
DK|Denmark||Europe/Copenhagen
FI|Finland||Europe/Helsinki
PL|Poland||Europe/Warsaw
GR|Greece||Europe/Athens
UA|Ukraine||Europe/Kyiv
TR|Turkey||Europe/Istanbul
RU|Russia|Moscow|Europe/Moscow
IL|Israel||Asia/Jerusalem
SA|Saudi Arabia||Asia/Riyadh
QA|Qatar||Asia/Qatar
KW|Kuwait||Asia/Kuwait
BH|Bahrain||Asia/Bahrain
OM|Oman||Asia/Muscat
EG|Egypt||Africa/Cairo
ZA|South Africa||Africa/Johannesburg
NG|Nigeria||Africa/Lagos
KE|Kenya||Africa/Nairobi
MA|Morocco||Africa/Casablanca
PK|Pakistan||Asia/Karachi
BD|Bangladesh||Asia/Dhaka
LK|Sri Lanka||Asia/Colombo
NP|Nepal||Asia/Kathmandu
MY|Malaysia||Asia/Kuala_Lumpur
ID|Indonesia|Jakarta|Asia/Jakarta
TH|Thailand||Asia/Bangkok
VN|Vietnam||Asia/Ho_Chi_Minh
PH|Philippines||Asia/Manila
HK|Hong Kong||Asia/Hong_Kong
CN|China||Asia/Shanghai
TW|Taiwan||Asia/Taipei
JP|Japan||Asia/Tokyo
KR|South Korea||Asia/Seoul
NZ|New Zealand||Pacific/Auckland
BR|Brazil|São Paulo|America/Sao_Paulo
AR|Argentina||America/Argentina/Buenos_Aires
MX|Mexico|Mexico City|America/Mexico_City
CL|Chile||America/Santiago
CO|Colombia||America/Bogota
PE|Peru||America/Lima`;

export const TIMEZONES: TzOption[] = RAW.split('\n').map((line) => {
  const [code, country, city, tz] = line.split('|');
  return { id: city ? `${code}-${city}` : code, code, flag: flagOf(code), country, city: city || undefined, tz };
});

export const IST_OPTION = TIMEZONES[0];
export const tzLabel = (o: TzOption) => (o.city ? `${o.country} - ${o.city}` : o.country);
/** The first zone listed for a country (used when the visitor picks that country for their phone number). */
export const tzForCountry = (code: string) => TIMEZONES.find((o) => o.code === code);

/** Old IANA names some systems still report. */
const ALIASES: Record<string, string> = { 'Asia/Calcutta': 'Asia/Kolkata', 'Europe/Kiev': 'Europe/Kyiv', 'Asia/Saigon': 'Asia/Ho_Chi_Minh', 'America/Buenos_Aires': 'America/Argentina/Buenos_Aires' };

/** The visitor's own zone from the browser: a listed option when there is one, otherwise an option for it. */
export function detectTz(): TzOption {
  let tz = '';
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { /* very old browser */ }
  tz = ALIASES[tz] ?? tz;
  if (!tz) return IST_OPTION;
  return TIMEZONES.find((o) => o.tz === tz) ?? { id: tz, code: '', flag: '🌐', country: 'Your time zone', city: tz.split('/').pop()!.replace(/_/g, ' '), tz };
}

/* ---------- conversion ---------- */

const fmtCache = new Map<string, Intl.DateTimeFormat>();
const fmt = (key: string, make: () => Intl.DateTimeFormat) => { let f = fmtCache.get(key); if (!f) { f = make(); fmtCache.set(key, f); } return f; };

interface Parts { y: number; m: number; d: number; h: number; mi: number }
function partsIn(ms: number, tz: string): Parts {
  const f = fmt(`p|${tz}`, () => new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }));
  const o: Record<string, number> = {};
  for (const p of f.formatToParts(ms)) if (p.type !== 'literal') o[p.type] = Number(p.value);
  return { y: o.year, m: o.month, d: o.day, h: o.hour % 24, mi: o.minute };
}

/** Minutes the zone is ahead of UTC at this instant (e.g. +330 for India, -300 for New York in winter). */
export function offsetMinutes(ms: number, tz: string): number {
  const p = partsIn(ms, tz);
  return Math.round((Date.UTC(p.y, p.m - 1, p.d, p.h, p.mi) - Math.floor(ms / 60000) * 60000) / 60000);
}

const pad = (n: number) => String(n).padStart(2, '0');
/** Calendar date (YYYY-MM-DD) in a zone. */
export const dateIn = (ms: number, tz: string) => { const p = partsIn(ms, tz); return `${p.y}-${pad(p.m)}-${pad(p.d)}`; };
/** Wall-clock time (HH:MM, 24h) in a zone. */
export const timeIn = (ms: number, tz: string) => { const p = partsIn(ms, tz); return `${pad(p.h)}:${pad(p.mi)}`; };

/**
 * The instant for a local date and time in a zone, or null when that wall-clock time does not exist there
 * (the hour skipped when clocks go forward).
 */
export function zonedToUtc(date: string, time: string, tz: string): number | null {
  const [y, m, d] = date.split('-').map(Number);
  const [h, mi] = time.split(':').map(Number);
  if (![y, m, d, h, mi].every(Number.isFinite)) return null;
  const local = Date.UTC(y, m - 1, d, h, mi);
  let ms = local - offsetMinutes(local, tz) * 60000;
  ms = local - offsetMinutes(ms, tz) * 60000;
  const p = partsIn(ms, tz);
  return p.y === y && p.m === m && p.d === d && p.h === h && p.mi === mi ? ms : null;
}

/** Whole days from date a to date b (YYYY-MM-DD). */
export const dayDiff = (a: string, b: string) => {
  const t = (s: string) => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
  return Math.round((t(b) - t(a)) / 86400000);
};
export const addDays = (date: string, n: number) => {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
};

/* ---------- display ---------- */

/** Abbreviations for zones that never change their clocks (so a fixed name is always right). */
const FIXED_ABBR: Record<string, string> = {
  'Asia/Kolkata': 'IST', 'Asia/Dubai': 'GST', 'Asia/Muscat': 'GST', 'Asia/Singapore': 'SGT', 'Asia/Kuala_Lumpur': 'MYT', 'Asia/Tokyo': 'JST', 'Asia/Seoul': 'KST',
  'Asia/Shanghai': 'CST', 'Asia/Taipei': 'CST', 'Asia/Hong_Kong': 'HKT', 'Asia/Jakarta': 'WIB', 'Asia/Manila': 'PHT', 'Asia/Bangkok': 'ICT', 'Asia/Ho_Chi_Minh': 'ICT',
  'Asia/Riyadh': 'AST', 'Asia/Qatar': 'AST', 'Asia/Kuwait': 'AST', 'Asia/Bahrain': 'AST', 'Asia/Karachi': 'PKT', 'Asia/Kathmandu': 'NPT', 'Asia/Colombo': 'SLST',
  'Africa/Nairobi': 'EAT', 'Africa/Lagos': 'WAT', 'Africa/Johannesburg': 'SAST', 'Europe/Istanbul': 'TRT', 'Europe/Moscow': 'MSK',
};

/** "UTC+5:30", "UTC-4", "UTC±0" at this instant. */
export function utcOffsetLabel(ms: number, tz: string): string {
  const o = offsetMinutes(ms, tz);
  if (o === 0) return 'UTC±0';
  const a = Math.abs(o);
  return `UTC${o > 0 ? '+' : '-'}${Math.floor(a / 60)}${a % 60 ? `:${pad(a % 60)}` : ''}`;
}

/** Short zone name at this instant: EST/EDT, GMT/BST, CET/CEST, AEDT… or the UTC offset when there is none. */
export function tzAbbr(ms: number, tz: string): string {
  if (FIXED_ABBR[tz]) return FIXED_ABBR[tz];
  for (const loc of ['en-US', 'en-GB', 'en-AU']) {
    const name = fmt(`a|${loc}|${tz}`, () => new Intl.DateTimeFormat(loc, { timeZone: tz, timeZoneName: 'short' })).formatToParts(ms).find((p) => p.type === 'timeZoneName')?.value;
    if (name && !/^(GMT|UTC)[+\-−]/.test(name)) return name;
  }
  return utcOffsetLabel(ms, tz);
}

/** "06:30 PM" */
export const fmtTime = (ms: number, tz: string) =>
  fmt(`t|${tz}`, () => new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: true })).format(ms);
/** "Tue, Dec 15, 2026" */
export const fmtDate = (ms: number, tz: string) =>
  fmt(`d|${tz}`, () => new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })).format(ms);
/** "Dec 16" */
export const fmtShortDate = (ms: number, tz: string) =>
  fmt(`s|${tz}`, () => new Intl.DateTimeFormat('en-US', { timeZone: tz, month: 'short', day: 'numeric' })).format(ms);

/** "+1 day", "-1 day" or "" for the date in `to` relative to the date in `from` at the same instant. */
export function dayShift(ms: number, from: string, to: string): string {
  const n = dayDiff(dateIn(ms, from), dateIn(ms, to));
  return n === 0 ? '' : `${n > 0 ? '+' : '-'}${Math.abs(n)} day${Math.abs(n) === 1 ? '' : 's'}`;
}

/* ---------- slots and validation ---------- */

export const SLOT_MINUTES = 30;
/** Earliest bookable time: slots starting sooner than this from now are treated as passed. */
export const BUFFER_MINUTES = 60;
/** How far ahead a demo can be booked. */
export const MAX_DAYS_AHEAD = 180;

export interface Slot { time: string; ms: number }

/** Every 30-minute slot on a date in a zone (skipping times that do not exist on DST days), minus passed ones. */
export function slotsFor(date: string, tz: string, now: number): Slot[] {
  const out: Slot[] = [];
  for (let i = 0; i < (24 * 60) / SLOT_MINUTES; i++) {
    const time = `${pad(Math.floor((i * SLOT_MINUTES) / 60))}:${pad((i * SLOT_MINUTES) % 60)}`;
    const ms = zonedToUtc(date, time, tz);
    if (ms != null && ms >= now + BUFFER_MINUTES * 60000) out.push({ time, ms });
  }
  return out;
}

export const DATE_PAST = 'Please select today or a future date';
export const TIME_PAST = 'Selected time has already passed for today; please choose an upcoming slot';

export function validateSchedule(date: string, time: string, tz: string, now: number): { date?: string; time?: string } {
  const today = dateIn(now, tz);
  if (!date) return { date: 'Please select a date' };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) return { date: 'Please enter a valid date (YYYY-MM-DD)' };
  if (date < today) return { date: DATE_PAST };
  if (dayDiff(today, date) > MAX_DAYS_AHEAD) return { date: `Please choose a date within the next ${MAX_DAYS_AHEAD} days` };
  if (!time) return { time: 'Please select a time' };
  const ms = zonedToUtc(date, time, tz);
  if (ms == null) return { time: 'That time does not exist on this date because the clocks change; please choose another slot' };
  if (ms < now + BUFFER_MINUTES * 60000) return { time: date === today ? TIME_PAST : 'Please choose an upcoming slot' };
  return {};
}
