/**
 * Weekday convention used across the entire HabitTracker app:
 * Matches JavaScript `Date.prototype.getDay()`:
 * 0 = Sunday, 1 = Monday, 2 = Tuesday, 3 = Wednesday, 4 = Thursday, 5 = Friday, 6 = Saturday.
 *
 * Note for Phase 3: Expo Notifications uses 1 = Sunday ... 7 = Saturday,
 * so scheduling will map `weekday + 1`.
 */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface DailyFrequency {
  kind: 'daily';
  hour: number;
  minute: number;
}

export interface WeeklyFrequency {
  kind: 'weekly';
  weekdays: Weekday[];
  hour: number;
  minute: number;
}

export type HabitFrequency = DailyFrequency | WeeklyFrequency;

/**
 * Core habit entity persisted in AsyncStorage.
 */
export interface Habit {
  id: string;
  name: string;
  emoji: string;
  frequency: HabitFrequency;
  streak: number;
  /**
   * Local calendar date (`YYYY-MM-DD`) of the most recent completion, or `null`.
   */
  lastCompletedISO: string | null;
  /**
   * Unique local calendar dates (`YYYY-MM-DD`) on which the habit was completed.
   */
  completedDates: string[];
  /**
   * Scheduled local notification identifiers (populated in Phase 3).
   */
  notificationIds: string[];
  createdAt: string;
  updatedAt: string;
}

/**
 * Input payload for creating or editing a habit.
 */
export interface HabitFormInput {
  name: string;
  emoji: string;
  frequency: HabitFrequency;
}
