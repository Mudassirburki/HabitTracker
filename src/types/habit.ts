/**
 * Frequency options supported for habit tracking and reminder scheduling.
 */
export type HabitFrequency = 'daily' | 'weekly';

/**
 * Local reminder time stored in 24-hour clock format.
 */
export interface ReminderTime {
  hour: number;
  minute: number;
}

/**
 * Core habit entity persisted in local storage.
 */
export interface Habit {
  id: string;
  title: string;
  emoji: string;
  frequency: HabitFrequency;
  /**
   * Weekday index (1 = Sunday ... 7 = Saturday, matching Expo Notifications weekday)
   * when `frequency === 'weekly'`.
   */
  weeklyDay?: number;
  reminderTime?: ReminderTime;
  /**
   * ISO date strings (`YYYY-MM-DD`) representing completed days.
   */
  completedDates: string[];
  /**
   * Scheduled local notification identifiers associated with this habit.
   */
  notificationIds: string[];
  createdAt: string;
  updatedAt: string;
}

/**
 * Input shape used when creating or editing a habit.
 */
export interface HabitFormValues {
  title: string;
  emoji: string;
  frequency: HabitFrequency;
  weeklyDay?: number;
  reminderTime?: ReminderTime;
}
