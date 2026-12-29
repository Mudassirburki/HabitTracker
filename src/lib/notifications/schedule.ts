import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import type { Habit, Weekday } from '@/types';

import {
  HABIT_REMINDER_CHANNEL_ID,
  ensureAndroidNotificationChannel,
  getNotificationPermissionStatus,
} from './setup';

export interface ScheduleHabitResult {
  notificationIds: string[];
  error: string | null;
}

/**
 * Maps JS `Date.prototype.getDay()` (`0 = Sunday ... 6 = Saturday`)
 * to Expo Notifications weekday numbering (`1 = Sunday ... 7 = Saturday`).
 */
export function mapWeekdayToExpo(weekday: Weekday): number {
  return weekday + 1;
}

export function buildHabitNotificationContent(
  habit: Pick<Habit, 'id' | 'name' | 'emoji'>,
): Notifications.NotificationContentInput {
  return {
    title: `Time to ${habit.name} ${habit.emoji}`,
    body: "It's time for your daily habit. Tap to view your progress.",
    data: {
      screen: '/habit',
      habitId: habit.id,
    },
    sound: 'default',
    priority: Notifications.AndroidNotificationPriority.HIGH,
  };
}

/**
 * Schedules local daily or weekly reminders for a habit.
 * Returns any successfully scheduled notification IDs even if a partial failure occurs,
 * and returns `notificationIds: []` cleanly when permission is denied or on web.
 */
export async function scheduleHabitReminders(habit: Habit): Promise<ScheduleHabitResult> {
  if (Platform.OS === 'web') {
    return { notificationIds: [], error: null };
  }

  try {
    await ensureAndroidNotificationChannel();
    const permission = await getNotificationPermissionStatus();
    if (!permission.granted) {
      return { notificationIds: [], error: null };
    }

    const content = buildHabitNotificationContent(habit);
    const { hour, minute } = habit.frequency;

    if (habit.frequency.kind === 'daily') {
      const id = await Notifications.scheduleNotificationAsync({
        content,
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          channelId: HABIT_REMINDER_CHANNEL_ID,
          hour,
          minute,
        },
      });
      return { notificationIds: [id], error: null };
    }

    const uniqueWeekdays = Array.from(new Set(habit.frequency.weekdays)).sort((a, b) => a - b);
    const scheduledIds: string[] = [];
    let firstError: string | null = null;

    for (const day of uniqueWeekdays) {
      try {
        const id = await Notifications.scheduleNotificationAsync({
          content,
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
            channelId: HABIT_REMINDER_CHANNEL_ID,
            weekday: mapWeekdayToExpo(day),
            hour,
            minute,
          },
        });
        scheduledIds.push(id);
      } catch (err) {
        if (!firstError) {
          firstError =
            err instanceof Error ? err.message : 'Failed to schedule one or more weekly reminders.';
        }
      }
    }

    return { notificationIds: scheduledIds, error: firstError };
  } catch (err) {
    return {
      notificationIds: [],
      error: err instanceof Error ? err.message : 'Failed to schedule habit reminders.',
    };
  }
}

/**
 * Cancels a single scheduled notification by its identifier.
 */
export async function cancelNotificationById(notificationId: string): Promise<void> {
  if (Platform.OS === 'web' || !notificationId) {
    return;
  }

  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch {
    // Ignore errors when a notification ID has already fired or been removed.
  }
}

/**
 * Cancels only the scheduled notifications belonging to a specific habit.
 * Never calls `cancelAllScheduledNotificationsAsync()`.
 */
export async function cancelHabitReminders(notificationIds: string[]): Promise<void> {
  if (Platform.OS === 'web' || notificationIds.length === 0) {
    return;
  }

  await Promise.allSettled(notificationIds.map((id) => cancelNotificationById(id)));
}

/**
 * Cancels previous reminders for a habit and schedules updated reminders.
 */
export async function rescheduleHabitReminders(
  previousNotificationIds: string[],
  updatedHabit: Habit,
): Promise<ScheduleHabitResult> {
  await cancelHabitReminders(previousNotificationIds);
  return scheduleHabitReminders(updatedHabit);
}

/**
 * Returns the total number of currently scheduled local notifications.
 */
export async function getScheduledRemindersCount(): Promise<number> {
  if (Platform.OS === 'web') {
    return 0;
  }

  try {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    return scheduled.length;
  } catch {
    return 0;
  }
}
