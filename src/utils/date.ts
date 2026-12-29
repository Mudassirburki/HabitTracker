import type { HabitFrequency, Weekday } from '@/types';

const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export const WEEKDAY_LABELS: readonly { value: Weekday; short: string; long: string }[] = [
  { value: 0, short: 'Sun', long: 'Sunday' },
  { value: 1, short: 'Mon', long: 'Monday' },
  { value: 2, short: 'Tue', long: 'Tuesday' },
  { value: 3, short: 'Wed', long: 'Wednesday' },
  { value: 4, short: 'Thu', long: 'Thursday' },
  { value: 5, short: 'Fri', long: 'Friday' },
  { value: 6, short: 'Sat', long: 'Saturday' },
];

/**
 * Formats a Date instance as a local `YYYY-MM-DD` calendar key.
 * Uses local calendar components to avoid UTC conversion bugs.
 */
export function toLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Checks whether a string is a valid `YYYY-MM-DD` local calendar key.
 */
export function isValidDateKey(value: string): boolean {
  if (!DATE_KEY_PATTERN.test(value)) {
    return false;
  }
  const [yearStr, monthStr, dayStr] = value.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  const parsed = new Date(year, month - 1, day, 12, 0, 0, 0);
  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  );
}

/**
 * Parses a `YYYY-MM-DD` key into a local Date anchored at 12:00 PM
 * to avoid daylight-saving-time midnight shifts.
 */
export function parseLocalDateKey(dateKey: string): Date {
  const [yearStr, monthStr, dayStr] = dateKey.split('-');
  return new Date(Number(yearStr), Number(monthStr) - 1, Number(dayStr), 12, 0, 0, 0);
}

/**
 * Adds a signed number of calendar days to a `YYYY-MM-DD` local date key.
 */
export function addDaysToDateKey(dateKey: string, days: number): string {
  const date = parseLocalDateKey(dateKey);
  date.setDate(date.getDate() + days);
  return toLocalDateKey(date);
}

/**
 * Returns the local weekday (`0` = Sunday ... `6` = Saturday) for a `YYYY-MM-DD` key.
 */
export function getWeekdayFromDateKey(dateKey: string): Weekday {
  return parseLocalDateKey(dateKey).getDay() as Weekday;
}

/**
 * Returns whether a habit is scheduled on the given local `YYYY-MM-DD` date.
 */
export function isHabitScheduledOnDate(
  frequency: HabitFrequency,
  dateKey: string = toLocalDateKey(),
): boolean {
  if (frequency.kind === 'daily') {
    return true;
  }
  const weekday = getWeekdayFromDateKey(dateKey);
  return frequency.weekdays.includes(weekday);
}

/**
 * Formats 24-hour time into a readable 12-hour label (e.g. `8:05 AM`).
 */
export function formatReminderTime(hour: number, minute: number): string {
  const period = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  const displayMinute = String(minute).padStart(2, '0');
  return `${displayHour}:${displayMinute} ${period}`;
}

/**
 * Formats a human-readable header date (e.g. `Tuesday, Dec 29`).
 */
export function formatDisplayDate(date: Date = new Date()): string {
  return date.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Formats a human-readable frequency summary for display.
 */
export function formatFrequencySummary(frequency: HabitFrequency): string {
  if (frequency.kind === 'daily') {
    return 'Every day';
  }
  const sorted = [...frequency.weekdays].sort((a, b) => a - b);
  const labels = sorted
    .map((day) => WEEKDAY_LABELS.find((item) => item.value === day)?.short)
    .filter((label): label is string => Boolean(label));
  return labels.length > 0 ? labels.join(', ') : 'Weekly';
}
