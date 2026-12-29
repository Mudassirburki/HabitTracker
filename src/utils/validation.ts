import type { HabitFormInput } from '@/types';

/**
 * Validates habit creation/edit form input and returns a user-friendly error or `null`.
 */
export function validateHabitInput(input: HabitFormInput): string | null {
  const trimmedName = input.name.trim();
  if (!trimmedName) {
    return 'Please enter a habit name.';
  }
  if (trimmedName.length > 60) {
    return 'Habit name must be 60 characters or fewer.';
  }
  if (!input.emoji.trim()) {
    return 'Please select an emoji.';
  }

  const { hour, minute } = input.frequency;
  if (!Number.isInteger(hour) || hour < 0 || hour > 23) {
    return 'Reminder hour must be between 0 and 23.';
  }
  if (!Number.isInteger(minute) || minute < 0 || minute > 59) {
    return 'Reminder minute must be between 0 and 59.';
  }

  if (input.frequency.kind === 'weekly') {
    const validDays = input.frequency.weekdays.filter(
      (day) => Number.isInteger(day) && day >= 0 && day <= 6,
    );
    if (validDays.length === 0) {
      return 'Select at least one weekday for a weekly habit.';
    }
  }

  return null;
}
