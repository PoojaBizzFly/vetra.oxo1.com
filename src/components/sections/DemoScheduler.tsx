import { useMemo, type ReactNode } from 'react';
import { ArrowLeftRight, CalendarClock, ChevronDown } from 'lucide-react';
import { TimezonePicker } from '../ui/TimezonePicker';
import {
  IST_TZ, MAX_DAYS_AHEAD, addDays, dateIn, dayShift, fmtDate, fmtShortDate, fmtTime, slotsFor, timeIn, tzAbbr, tzLabel, zonedToUtc, type TzOption,
} from '../../lib/timezones';
import { cn } from '../../lib/utils';

export type PickIn = 'local' | 'ist';
export interface Schedule {
  /** The visitor's country / time zone. */
  tz: TzOption;
  /** Which clock the date and time below are picked in: the visitor's zone, or India (IST). */
  pickIn: PickIn;
  /** YYYY-MM-DD and HH:MM in the `pickIn` clock. */
  date: string;
  time: string;
}

export const pickTz = (s: Schedule) => (s.pickIn === 'ist' ? IST_TZ : s.tz.tz);
/** The chosen instant, or null while the date or time is missing or does not exist. */
export const scheduleInstant = (s: Schedule) => (s.date && s.time ? zonedToUtc(s.date, s.time, pickTz(s)) : null);

/** "Tue, Dec 15, 2026 · 10:00 AM EST" */
export const whenIn = (ms: number, tz: string) => `${fmtDate(ms, tz)} · ${fmtTime(ms, tz)} ${tzAbbr(ms, tz)}`;

/** "Dec 15, 2026 · 10:00 AM EST (08:30 PM IST)"; the IST part names its own date when it falls on another day. */
export function scheduleSummary(ms: number, tz: TzOption): string {
  const local = `${fmtDate(ms, tz.tz).replace(/^\w+, /, '')} · ${fmtTime(ms, tz.tz)} ${tzAbbr(ms, tz.tz)}`;
  if (tz.tz === IST_TZ) return local;
  const shift = dayShift(ms, tz.tz, IST_TZ);
  return `${local} (${shift ? `${fmtShortDate(ms, IST_TZ)}, ` : ''}${fmtTime(ms, IST_TZ)} IST${shift ? `, ${shift}` : ''})`;
}

const otherTz = (s: Schedule) => (s.pickIn === 'ist' ? s.tz.tz : IST_TZ);

/** Switch the clock the visitor picks in, keeping the same moment when one is chosen. */
export function switchPickIn(s: Schedule, next: PickIn): Schedule {
  if (next === s.pickIn) return s;
  const ms = scheduleInstant(s);
  const tz = next === 'ist' ? IST_TZ : s.tz.tz;
  return ms == null ? { ...s, pickIn: next } : { ...s, pickIn: next, date: dateIn(ms, tz), time: timeIn(ms, tz) };
}

export function DemoScheduler({ value, onChange, errors, onBlurField, now, detected, inputCls, labelCls, errorSlot }: {
  value: Schedule;
  onChange: (s: Schedule) => void;
  errors: { date?: string; time?: string };
  onBlurField: (f: 'date' | 'time') => void;
  now: number;
  detected?: TzOption;
  inputCls: (invalid?: boolean) => string;
  labelCls: string;
  /** Renders a field's inline error (shared with the rest of the form). */
  errorSlot: (id: string, msg?: string) => ReactNode;
}) {
  const tz = pickTz(value);
  const other = otherTz(value);
  const isIndia = value.tz.tz === IST_TZ;
  const today = dateIn(now, tz);
  const maxDate = addDays(today, MAX_DAYS_AHEAD);
  const ms = scheduleInstant(value);
  const slots = useMemo(() => (value.date && value.date >= today ? slotsFor(value.date, tz, now) : []), [value.date, tz, now, today]);
  const inList = slots.some((s) => s.time === value.time);
  const otherName = value.pickIn === 'ist' ? `${tzLabel(value.tz)} (${value.tz.tz})` : 'India (Asia/Kolkata)';

  const slotText = (slotMs: number) => {
    if (isIndia) return fmtTime(slotMs, tz);
    const shift = dayShift(slotMs, tz, other);
    return `${fmtTime(slotMs, tz)}  ·  ${fmtTime(slotMs, other)} ${tzAbbr(slotMs, other)}${shift ? ` (${shift})` : ''}`;
  };
  const pickLabel = (p: PickIn) => (p === 'ist' ? 'India time (IST)' : `My time (${tzAbbr(ms ?? now, value.tz.tz)})`);

  return (
    <fieldset className="rounded-2xl border border-line bg-card-2/40 p-4 sm:p-5 dark:bg-white/[0.02]">
      <legend className="flex items-center gap-2 px-1 text-sm font-semibold text-fg">
        <CalendarClock className="h-4 w-4 text-brand dark:text-indigo-300" aria-hidden="true" />Preferred date &amp; time<span className="text-rose-600 dark:text-rose-400" aria-hidden="true"> *</span>
      </legend>

      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        <div>
          <label htmlFor="demo-tz" className={labelCls}>Your country / time zone</label>
          <TimezonePicker id="demo-tz" value={value.tz} extra={detected} at={ms ?? now} className={inputCls(false)}
            onChange={(o) => onChange({ ...value, tz: o, pickIn: o.tz === IST_TZ ? 'local' : value.pickIn })} />
        </div>
        {!isIndia && (
          <div role="radiogroup" aria-label="Choose the time in" className="flex rounded-xl border border-line bg-bg/60 p-1">
            {(['local', 'ist'] as const).map((p) => (
              <button key={p} type="button" role="radio" aria-checked={value.pickIn === p} onClick={() => onChange(switchPickIn(value, p))}
                className={cn('focus-ring h-9 whitespace-nowrap rounded-lg px-3 text-xs font-semibold transition',
                  value.pickIn === p ? 'bg-gradient-to-r from-brand to-pulse text-white shadow-sm' : 'text-muted hover:text-fg')}>
                {pickLabel(p)}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-date" className={labelCls}>Preferred date <span className="font-normal text-subtle">({value.pickIn === 'ist' ? 'IST' : tzAbbr(ms ?? now, value.tz.tz)})</span></label>
          <input id="contact-date" type="date" min={today} max={maxDate} value={value.date} required
            aria-invalid={errors.date ? true : undefined} aria-describedby={errors.date ? 'contact-date-error' : undefined}
            onChange={(e) => onChange({ ...value, date: e.target.value })} onBlur={() => onBlurField('date')}
            className={cn(inputCls(!!errors.date), 'dark:[color-scheme:dark]')} />
          {errorSlot('contact-date-error', errors.date)}
        </div>
        <div>
          <label htmlFor="contact-time" className={labelCls}>Preferred time <span className="font-normal text-subtle">(30-minute slots)</span></label>
          <div className="relative">
            <select id="contact-time" value={value.time} disabled={!value.date || value.date < today} required
              aria-invalid={errors.time ? true : undefined} aria-describedby={cn(errors.time && 'contact-time-error', 'contact-time-match')}
              onChange={(e) => onChange({ ...value, time: e.target.value })} onBlur={() => onBlurField('time')}
              className={cn(inputCls(!!errors.time), 'cursor-pointer appearance-none pe-10 tabular-nums disabled:cursor-not-allowed disabled:opacity-60', !value.time && 'text-subtle')}>
              <option value="" disabled>{!value.date ? 'Choose a date first' : slots.length ? 'Select a time…' : 'No upcoming slots on this date'}</option>
              {/* A chosen time that is no longer offered (it has passed) stays visible so its error makes sense. */}
              {value.time && !inList && <option value={value.time} disabled>{value.time} (unavailable)</option>}
              {slots.map((s) => <option key={s.time} value={s.time} className="text-fg">{slotText(s.ms)}</option>)}
            </select>
            <ChevronDown className="pointer-events-none absolute end-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" aria-hidden="true" />
          </div>
          {errorSlot('contact-time-error', errors.time)}
          {value.date === today && slots.length > 0 && !errors.time && <p className="mt-1.5 text-xs text-subtle">Times that have passed today are hidden; the earliest slot is at least an hour from now.</p>}
        </div>
      </div>

      {/* Live match between the two clocks. */}
      <div id="contact-time-match" aria-live="polite" className="mt-4">
        {ms != null && !errors.date && !errors.time ? (
          <div className="grid gap-2 rounded-xl border border-brand/25 bg-brand/[0.06] p-3 text-sm sm:grid-cols-2 dark:border-indigo-400/25 dark:bg-indigo-500/10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-subtle">{isIndia ? 'Your time (India)' : `Selected country time · ${tzLabel(value.tz)}`}</p>
              <p className="mt-0.5 font-semibold text-fg">{whenIn(ms, value.tz.tz)}</p>
            </div>
            {!isIndia && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-subtle">India (IST) equivalent · Asia/Kolkata</p>
                <p className="mt-0.5 font-semibold text-fg">
                  {whenIn(ms, IST_TZ)}
                  {dayShift(ms, value.tz.tz, IST_TZ) && <span className="ms-2 rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-bold text-amber-700 dark:text-amber-300">{dayShift(ms, value.tz.tz, IST_TZ)}</span>}
                </p>
              </div>
            )}
            {!isIndia && (
              <p className="flex items-center gap-1.5 text-xs text-muted sm:col-span-2">
                <ArrowLeftRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Matches {fmtTime(ms, other)} {tzAbbr(ms, other)} in {otherName}{dayShift(ms, tz, other) ? ` (${dayShift(ms, tz, other)})` : ''}.
              </p>
            )}
          </div>
        ) : (
          <p className="text-xs text-subtle">
            {isIndia ? 'Pick a date and time in India Standard Time (IST).' : `Pick in your own time or in India time; we show the matching ${value.pickIn === 'ist' ? tzLabel(value.tz) : 'IST'} time as you choose.`}
          </p>
        )}
      </div>
    </fieldset>
  );
}

