import type { Habit, HabitFrequency } from '@/types';

import {
  addDaysToDateKey,
  getWeekdayFromDateKey,
  isValidDateKey,
  toLocalDateKey,
} from './date';

const MAX_LOOKBACK_DAYS = 3650;

/**
 * Deduplicates, validates, and sorts `YYYY-MM-DD` completion dates ascending.
 */
export function normalizeCompletedDates(dates: string[]): string[] {
  const unique = new Set<string>();
  for (const date of dates) {
    if (isValidDateKey(date)) {
      unique.add(date);
    }
  }
  return Array.from(unique).sort();
}

/**
 * Calculates the current streak for a daily or weekly habit relative to `referenceDateKey`.
 *
 * Daily rules:
 * - Completing today counts toward the streak and walks backwards day-by-day.
 * - If today is not yet completed, an unbroken streak ending yesterday remains active.
 * - Missing a day resets the streak to 0 (and the next completion starts at 1).
 *
 * Weekly rules:
 * - Counts consecutive scheduled weekdays completed.
 * - Unscheduled days never break a streak.
 * - If today is scheduled and not yet completed, the streak up to the previous scheduled
 *   weekday remains active until that day is missed.
 */
export function calculateStreak(
  frequency: HabitFrequency,
  completedDates: string[],
  referenceDateKey: string = toLocalDateKey(),
): number {
  const normalized = normalizeCompletedDates(completedDates);
  if (normalized.length === 0) {
    return 0;
  }

  const completedSet = new Set(normalized);

  if (frequency.kind === 'daily') {
    const yesterday = addDaysToDateKey(referenceDateKey, -1);
    let cursor = completedSet.has(referenceDateKey)
      ? referenceDateKey
      : completedSet.has(yesterday)
        ? yesterday
        : null;

    if (!cursor) {
      return 0;
    }

    let streak = 0;
    while (completedSet.has(cursor) && streak < MAX_LOOKBACK_DAYS) {
      streak += 1;
      cursor = addDaysToDateKey(cursor, -1);
    }
    return streak;
  }

  const scheduledDays = new Set(frequency.weekdays);
  if (scheduledDays.size === 0) {
    return 0;
  }

  let streak = 0;
  let cursor = referenceDateKey;
  let checkedToday = false;

  for (let i = 0; i < MAX_LOOKBACK_DAYS; i += 1) {
    const weekday = getWeekdayFromDateKey(cursor);
    const isScheduled = scheduledDays.has(weekday);

    if (isScheduled) {
      if (completedSet.has(cursor)) {
        streak += 1;
      } else if (!checkedToday && cursor === referenceDateKey) {
        // Today is still in progress; allow the streak from the previous scheduled weekday.
      } else {
        break;
      }
    }

    checkedToday = true;
    cursor = addDaysToDateKey(cursor, -1);
  }

  return streak;
}

/**
 * Returns an updated Habit with `dateKey` recorded once and streak recalculated.
 * Completing the same date twice is a no-op for `completedDates` and `streak`.
 */
export function applyHabitCompletion(
  habit: Habit,
  dateKey: string = toLocalDateKey(),
): Habit {
  if (!isValidDateKey(dateKey)) {
    throw new Error(`Invalid completion date: ${dateKey}`);
  }

  const normalized = normalizeCompletedDates([...habit.completedDates, dateKey]);
  const streak = calculateStreak(habit.frequency, normalized, dateKey);
  const lastCompletedISO = normalized.length > 0 ? normalized[normalized.length - 1] : null;

  return {
    ...habit,
    completedDates: normalized,
    lastCompletedISO,
    streak,
    updatedAt: new Date().toISOString(),
  };
}
