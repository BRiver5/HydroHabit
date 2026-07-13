// Date helpers. All grouping is done on the device's local calendar day so the
// day boundary matches what the user sees on their clock.

/** Local YYYY-MM-DD key for a date (defaults to now). */
export function dayKey(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Start-of-day Date for a given date. */
export function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

/** Add (or subtract) whole days, returning a new Date. */
export function addDays(d: Date, n: number): Date {
  const out = new Date(d);
  out.setDate(out.getDate() + n);
  return out;
}

/** Monday-based start of the ISO week containing d. */
export function startOfWeek(d: Date): Date {
  const s = startOfDay(d);
  const dow = (s.getDay() + 6) % 7; // 0 = Monday
  return addDays(s, -dow);
}

export function startOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

export function daysInMonth(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
}

const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export function weekdayShort(d: Date): string {
  return WEEKDAYS_SHORT[d.getDay()];
}

export function monthShort(d: Date): string {
  return MONTHS_SHORT[d.getMonth()];
}

/** e.g. "Sun, Jun 21" */
export function formatDayLabel(d: Date): string {
  return `${weekdayShort(d)}, ${monthShort(d)} ${d.getDate()}`;
}

/** Localized full header date, e.g. "Monday, July 13". */
export function formatHeaderDate(d: Date = new Date()): string {
  try {
    return d.toLocaleDateString(undefined, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    });
  } catch {
    return `${weekdayShort(d)}, ${monthShort(d)} ${d.getDate()}`;
  }
}

/** HH:MM (24h) timestamp for a record row. */
export function formatTime(d: Date): string {
  const h = String(d.getHours()).padStart(2, '0');
  const m = String(d.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

/** Parse a stored ISO timestamp to a Date. */
export function parseTs(ts: string): Date {
  return new Date(ts);
}
