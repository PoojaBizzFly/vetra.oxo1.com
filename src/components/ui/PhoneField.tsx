import { Phone } from 'lucide-react';
import { COUNTRIES, countryByCode, maxPhoneLength } from '../../lib/validation';
import { cn } from '../../lib/utils';

/**
 * Phone input with a country-code selector. Only digits can be typed, and the field never accepts
 * more digits than the selected country allows (e.g. India: 10). Validation lives in lib/validation.
 */
export function PhoneField({ id, country, value, onCountry, onChange, invalid, inputClassName }: {
  id: string; country: string; value: string; onCountry: (code: string) => void; onChange: (digits: string) => void;
  invalid?: boolean; inputClassName: string;
}) {
  const c = countryByCode(country);
  return (
    <div className="flex gap-2">
      <label htmlFor={`${id}-cc`} className="sr-only">Country code</label>
      <select
        id={`${id}-cc`}
        value={c.code}
        onChange={(e) => { const next = countryByCode(e.target.value); onCountry(next.code); onChange(value.slice(0, maxPhoneLength(next))); }}
        className={cn(inputClassName.replace(/\bw-full\b/g, ''), '!w-[7.5rem] shrink-0 cursor-pointer pr-2')}
        aria-label="Country code"
      >
        {COUNTRIES.map((x) => <option key={x.code} value={x.code}>{x.flag} {x.dial} {x.code}</option>)}
      </select>
      <div className="relative min-w-0 flex-1">
        <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" aria-hidden="true" />
        <input
          id={id}
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          maxLength={maxPhoneLength(c)}
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, maxPhoneLength(c)))}
          aria-invalid={invalid || undefined}
          aria-describedby={`${id}-hint`}
          className={cn(inputClassName, 'pl-9')}
        />
      </div>
      <span id={`${id}-hint`} className="sr-only">{c.name}: {c.hint}</span>
    </div>
  );
}
