/**
 * Shared form validation used by every form on the site (contact, demo/meeting requests, careers,
 * sign-up). Keeps rules identical everywhere: names are letters only, emails must be well-formed,
 * and phone numbers are checked against the selected country's length and format.
 */

/** Letters (any language), spaces, apostrophes, dots and hyphens only; no digits or symbols. */
const NAME_RE = /^[\p{L}][\p{L}\p{M}\s.'-]*$/u;
const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)*\.[A-Za-z]{2,}$/;
const URL_RE = /^https?:\/\/[^\s.]+\.[^\s]{2,}$/i;

export function validateName(value: string, label = 'name'): string | undefined {
  const v = value.trim();
  if (!v) return `Please enter your ${label}`;
  if (/\d/.test(v)) return `Your ${label} cannot contain numbers`;
  if (!NAME_RE.test(v)) return `Please use letters only in your ${label}`;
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

/** Supported countries for phone fields. India is first and the default. */
export const COUNTRIES: Country[] = [
  { code: 'IN', name: 'India', flag: '🇮🇳', dial: '+91', lengths: [10], pattern: /^[6-9]\d{9}$/, hint: '10-digit mobile number starting with 6, 7, 8 or 9' },
  { code: 'US', name: 'United States', flag: '🇺🇸', dial: '+1', lengths: [10], hint: '10-digit number' },
  { code: 'CA', name: 'Canada', flag: '🇨🇦', dial: '+1', lengths: [10], hint: '10-digit number' },
  { code: 'GB', name: 'United Kingdom', flag: '🇬🇧', dial: '+44', lengths: [10], hint: '10-digit number without the leading 0' },
  { code: 'AE', name: 'United Arab Emirates', flag: '🇦🇪', dial: '+971', lengths: [9], hint: '9-digit number without the leading 0' },
  { code: 'SA', name: 'Saudi Arabia', flag: '🇸🇦', dial: '+966', lengths: [9], hint: '9-digit number without the leading 0' },
  { code: 'SG', name: 'Singapore', flag: '🇸🇬', dial: '+65', lengths: [8], hint: '8-digit number' },
  { code: 'AU', name: 'Australia', flag: '🇦🇺', dial: '+61', lengths: [9], hint: '9-digit number without the leading 0' },
  { code: 'DE', name: 'Germany', flag: '🇩🇪', dial: '+49', lengths: [10, 11], hint: '10 or 11-digit number without the leading 0' },
  { code: 'NP', name: 'Nepal', flag: '🇳🇵', dial: '+977', lengths: [10], hint: '10-digit number' },
  { code: 'BD', name: 'Bangladesh', flag: '🇧🇩', dial: '+880', lengths: [10], hint: '10-digit number without the leading 0' },
  { code: 'LK', name: 'Sri Lanka', flag: '🇱🇰', dial: '+94', lengths: [9], hint: '9-digit number without the leading 0' },
];

export const DEFAULT_COUNTRY = COUNTRIES[0];
export const countryByCode = (code: string) => COUNTRIES.find((c) => c.code === code) ?? DEFAULT_COUNTRY;
export const maxPhoneLength = (c: Country) => Math.max(...c.lengths);

export function validatePhone(country: Country, digits: string, required = true): string | undefined {
  const d = digits.replace(/\D/g, '');
  if (!d) return required ? 'Please enter your contact number' : undefined;
  if (!country.lengths.includes(d.length)) return `Enter a valid ${country.name} number: ${country.hint}`;
  if (country.pattern && !country.pattern.test(d)) return `Enter a valid ${country.name} number: ${country.hint}`;
  return undefined;
}

export const formatPhone = (country: Country, digits: string) => `${country.dial} ${digits.replace(/\D/g, '')}`;
