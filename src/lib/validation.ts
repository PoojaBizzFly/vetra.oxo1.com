/**
 * Shared form validation used by every form on the site (contact, demo/meeting requests, careers,
 * sign-up). Keeps rules identical everywhere: names are letters only, emails must be well-formed,
 * and phone numbers are checked against the selected country's length and format.
 */

/** Letters (any language), spaces, apostrophes, dots and hyphens only; no digits or symbols. */
const NAME_RE = /^[\p{L}][\p{L}\p{M}\s.'’-]*$/u;
const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)*\.[A-Za-z]{2,}$/;
const URL_RE = /^https?:\/\/[^\s.]+\.[^\s]{2,}$/i;

export function validateName(value: string, label = 'name'): string | undefined {
  const v = value.trim();
  if (!v) return `Please enter your ${label}`;
  if (/\d/.test(v) || !NAME_RE.test(v)) return 'Please enter letters only';
  if (v.replace(/[^\p{L}]/gu, '').length < 2) return `Please enter your full ${label}`;
  return undefined;
}

export function validateEmail(value: string): string | undefined {
  const v = value.trim();
  if (!v) return 'Please enter your email address';
  if (!EMAIL_RE.test(v)) return 'Please enter a valid email address, for example name@company.com';
  return undefined;
}

export function validateUrl(value: string): string | undefined {
  const v = value.trim();
  if (!v) return 'Please add a link';
  if (!URL_RE.test(v)) return 'Please enter a full link starting with https://';
  return undefined;
}

export interface Country {
  code: string;
  name: string;
  flag: string;
  dial: string;
  /** Allowed national-number lengths (digits after the country code). */
  lengths: number[];
  /** Optional extra rule, e.g. Indian mobile numbers start with 6–9. */
  pattern?: RegExp;
  hint: string;
}

/** Countries with exact national-number rules. Every other country uses the general international rule below. */
const DETAILED: Record<string, Pick<Country, 'lengths' | 'pattern' | 'hint'>> = {
  IN: { lengths: [10], pattern: /^[6-9]\d{9}$/, hint: '10-digit mobile number starting with 6, 7, 8 or 9' },
  US: { lengths: [10], hint: '10-digit number' },
  CA: { lengths: [10], hint: '10-digit number' },
  GB: { lengths: [10], hint: '10-digit number without the leading 0' },
  AE: { lengths: [9], hint: '9-digit number without the leading 0' },
  SA: { lengths: [9], hint: '9-digit number without the leading 0' },
  SG: { lengths: [8], hint: '8-digit number' },
  AU: { lengths: [9], hint: '9-digit number without the leading 0' },
  DE: { lengths: [10, 11], hint: '10 or 11-digit number without the leading 0' },
  NP: { lengths: [10], hint: '10-digit number' },
  BD: { lengths: [10], hint: '10-digit number without the leading 0' },
  LK: { lengths: [9], hint: '9-digit number without the leading 0' },
};

/** ISO code | name | calling code (digits). Caribbean and Pacific members of the +1 plan carry their area code. */
const RAW = `AF|Afghanistan|93 AL|Albania|355 DZ|Algeria|213 AS|American Samoa|1684 AD|Andorra|376 AO|Angola|244 AI|Anguilla|1264 AG|Antigua and Barbuda|1268 AR|Argentina|54 AM|Armenia|374 AW|Aruba|297 AU|Australia|61 AT|Austria|43 AZ|Azerbaijan|994 BS|Bahamas|1242 BH|Bahrain|973 BD|Bangladesh|880 BB|Barbados|1246 BY|Belarus|375 BE|Belgium|32 BZ|Belize|501 BJ|Benin|229 BM|Bermuda|1441 BT|Bhutan|975 BO|Bolivia|591 BA|Bosnia and Herzegovina|387 BW|Botswana|267 BR|Brazil|55 VG|British Virgin Islands|1284 BN|Brunei|673 BG|Bulgaria|359 BF|Burkina Faso|226 BI|Burundi|257 KH|Cambodia|855 CM|Cameroon|237 CA|Canada|1 CV|Cape Verde|238 KY|Cayman Islands|1345 CF|Central African Republic|236 TD|Chad|235 CL|Chile|56 CN|China|86 CO|Colombia|57 KM|Comoros|269 CG|Congo|242 CD|Congo (DRC)|243 CK|Cook Islands|682 CR|Costa Rica|506 CI|Côte d’Ivoire|225 HR|Croatia|385 CU|Cuba|53 CW|Curaçao|599 CY|Cyprus|357 CZ|Czechia|420 DK|Denmark|45 DJ|Djibouti|253 DM|Dominica|1767 DO|Dominican Republic|1809 EC|Ecuador|593 EG|Egypt|20 SV|El Salvador|503 GQ|Equatorial Guinea|240 ER|Eritrea|291 EE|Estonia|372 SZ|Eswatini|268 ET|Ethiopia|251 FK|Falkland Islands|500 FO|Faroe Islands|298 FJ|Fiji|679 FI|Finland|358 FR|France|33 GF|French Guiana|594 PF|French Polynesia|689 GA|Gabon|241 GM|Gambia|220 GE|Georgia|995 DE|Germany|49 GH|Ghana|233 GI|Gibraltar|350 GR|Greece|30 GL|Greenland|299 GD|Grenada|1473 GP|Guadeloupe|590 GU|Guam|1671 GT|Guatemala|502 GG|Guernsey|441481 GN|Guinea|224 GW|Guinea-Bissau|245 GY|Guyana|592 HT|Haiti|509 HN|Honduras|504 HK|Hong Kong|852 HU|Hungary|36 IS|Iceland|354 IN|India|91 ID|Indonesia|62 IR|Iran|98 IQ|Iraq|964 IE|Ireland|353 IM|Isle of Man|441624 IL|Israel|972 IT|Italy|39 JM|Jamaica|1876 JP|Japan|81 JE|Jersey|441534 JO|Jordan|962 KZ|Kazakhstan|7 KE|Kenya|254 KI|Kiribati|686 XK|Kosovo|383 KW|Kuwait|965 KG|Kyrgyzstan|996 LA|Laos|856 LV|Latvia|371 LB|Lebanon|961 LS|Lesotho|266 LR|Liberia|231 LY|Libya|218 LI|Liechtenstein|423 LT|Lithuania|370 LU|Luxembourg|352 MO|Macao|853 MG|Madagascar|261 MW|Malawi|265 MY|Malaysia|60 MV|Maldives|960 ML|Mali|223 MT|Malta|356 MH|Marshall Islands|692 MQ|Martinique|596 MR|Mauritania|222 MU|Mauritius|230 YT|Mayotte|262269 MX|Mexico|52 FM|Micronesia|691 MD|Moldova|373 MC|Monaco|377 MN|Mongolia|976 ME|Montenegro|382 MS|Montserrat|1664 MA|Morocco|212 MZ|Mozambique|258 MM|Myanmar|95 NA|Namibia|264 NR|Nauru|674 NP|Nepal|977 NL|Netherlands|31 NC|New Caledonia|687 NZ|New Zealand|64 NI|Nicaragua|505 NE|Niger|227 NG|Nigeria|234 NU|Niue|683 KP|North Korea|850 MK|North Macedonia|389 MP|Northern Mariana Islands|1670 NO|Norway|47 OM|Oman|968 PK|Pakistan|92 PW|Palau|680 PS|Palestine|970 PA|Panama|507 PG|Papua New Guinea|675 PY|Paraguay|595 PE|Peru|51 PH|Philippines|63 PL|Poland|48 PT|Portugal|351 PR|Puerto Rico|1787 QA|Qatar|974 RE|Réunion|262 RO|Romania|40 RU|Russia|7 RW|Rwanda|250 BL|Saint Barthélemy|590590 SH|Saint Helena|290 KN|Saint Kitts and Nevis|1869 LC|Saint Lucia|1758 MF|Saint Martin|590690 PM|Saint Pierre and Miquelon|508 VC|Saint Vincent and the Grenadines|1784 WS|Samoa|685 SM|San Marino|378 ST|São Tomé and Príncipe|239 SA|Saudi Arabia|966 SN|Senegal|221 RS|Serbia|381 SC|Seychelles|248 SL|Sierra Leone|232 SG|Singapore|65 SX|Sint Maarten|1721 SK|Slovakia|421 SI|Slovenia|386 SB|Solomon Islands|677 SO|Somalia|252 ZA|South Africa|27 KR|South Korea|82 SS|South Sudan|211 ES|Spain|34 LK|Sri Lanka|94 SD|Sudan|249 SR|Suriname|597 SE|Sweden|46 CH|Switzerland|41 SY|Syria|963 TW|Taiwan|886 TJ|Tajikistan|992 TZ|Tanzania|255 TH|Thailand|66 TL|Timor-Leste|670 TG|Togo|228 TK|Tokelau|690 TO|Tonga|676 TT|Trinidad and Tobago|1868 TN|Tunisia|216 TR|Turkey|90 TM|Turkmenistan|993 TC|Turks and Caicos Islands|1649 TV|Tuvalu|688 VI|U.S. Virgin Islands|1340 UG|Uganda|256 UA|Ukraine|380 AE|United Arab Emirates|971 GB|United Kingdom|44 US|United States|1 UY|Uruguay|598 UZ|Uzbekistan|998 VU|Vanuatu|678 VA|Vatican City|379 VE|Venezuela|58 VN|Vietnam|84 WF|Wallis and Futuna|681 YE|Yemen|967 ZM|Zambia|260 ZW|Zimbabwe|263`;

/** Flag emoji from an ISO code (regional indicator letters). */
const flagOf = (code: string) => String.fromCodePoint(...[...code].map((ch) => 0x1f1e6 + ch.charCodeAt(0) - 65));
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

/**
 * Every country with its calling code, sorted by name. National-number lengths follow the country's own
 * rule where known (DETAILED); otherwise the international E.164 limit of 15 digits including the code.
 */
export const COUNTRIES: Country[] = RAW.split(/ (?=[A-Z]{2}\|)/).map((row) => row.split('|')).map(([code, name, digits]) => {
  const nanpArea = digits.length === 4 && digits.startsWith('1');
  const generic: Pick<Country, 'lengths' | 'hint'> = nanpArea
    ? { lengths: [7], hint: '7-digit number' }
    : { lengths: range(4, 15 - digits.length), hint: 'number without the country code' };
  return { code, name, flag: flagOf(code), dial: `+${digits}`, ...generic, ...DETAILED[code] };
});

/** When several countries share one calling code, typing that code selects the first of these. */
const PRIMARY = new Set(['US', 'RU', 'GB', 'FR', 'RE']);
const BY_DIAL = new Map<string, Country>();
for (const c of COUNTRIES) { const d = c.dial.slice(1); const cur = BY_DIAL.get(d); if (!cur || (PRIMARY.has(c.code) && !PRIMARY.has(cur.code))) BY_DIAL.set(d, c); }
const DIALS = [...BY_DIAL.keys()];
/** The country a complete calling code points to (shared codes give the primary country, e.g. +1 → United States). */
export const countryForDial = (digits: string) => BY_DIAL.get(digits);

/**
 * Reads a calling code typed or pasted into a phone field.
 * Returns the country and the remaining national digits, or 'pending' while the code could still grow
 * (for example "+1" could become "+1876", Jamaica), or null when there is no code to read.
 */
export function detectDialCode(digits: string): { country: Country; rest: string } | 'pending' | null {
  if (!digits) return 'pending';
  if (DIALS.some((d) => d.length > digits.length && d.startsWith(digits))) return 'pending';
  for (let n = Math.min(6, digits.length); n > 0; n--) {
    const hit = BY_DIAL.get(digits.slice(0, n));
    if (hit) return { country: hit, rest: digits.slice(n) };
  }
  return null;
}

export const DEFAULT_COUNTRY = COUNTRIES.find((c) => c.code === 'IN')!;
export const countryByCode = (code: string) => COUNTRIES.find((c) => c.code === code) ?? DEFAULT_COUNTRY;
export const maxPhoneLength = (c: Country) => Math.max(...c.lengths);

export function validatePhone(country: Country, digits: string, required = true): string | undefined {
  const d = digits.replace(/\D/g, '');
  if (!d) return required ? 'Please enter your contact number' : undefined;
  const where = `${country.name} (${country.dial})`;
  if (!country.lengths.includes(d.length)) return `${where}: enter a ${country.hint} (you entered ${d.length} digit${d.length === 1 ? '' : 's'})`;
  if (country.pattern && !country.pattern.test(d)) return `${where}: enter a ${country.hint}`;
  return undefined;
}

export const formatPhone = (country: Country, digits: string) => `${country.dial} ${digits.replace(/\D/g, '')}`;
