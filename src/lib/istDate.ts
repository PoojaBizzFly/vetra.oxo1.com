/**
 * Calendar dates in India Standard Time (UTC+05:30, no daylight saving), whatever timezone the build
 * server or the visitor's device uses. Plain arithmetic, so the server and the browser always agree.
 */
const IST_OFFSET_MS = 330 * 60_000;

export const IST_TIME_ZONE = 'Asia/Kolkata';

/** The IST calendar day of a timestamp, as "YYYY-MM-DD". */
export const istDay = (ms: number): string => new Date(ms + IST_OFFSET_MS).toISOString().slice(0, 10);

/** The timestamp of 00:00 IST on a calendar day (`month` is 1-12; `day` may overflow into the next month). */
export const istMidnight = (year: number, month: number, day: number): number =>
  Date.UTC(year, month - 1, day) - IST_OFFSET_MS;

/** The timestamp of 00:00 IST on a "YYYY-MM-DD" day. */
export const istDayStart = (day: string): number => {
  const [y, m, d] = day.split('-').map(Number);
  return istMidnight(y, m, d);
};
