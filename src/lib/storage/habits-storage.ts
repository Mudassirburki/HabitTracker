import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Habit, HabitFormInput, HabitFrequency, Weekday } from '@/types';
import {
  applyHabitCompletion,
  calculateStreak,
  normalizeCompletedDates,
  toLocalDateKey,
  validateHabitInput,
} from '@/utils';

import { STORAGE_KEYS } from './keys';

function generateHabitId(): string {
  return `habit_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function normalizeFrequency(frequency: HabitFrequency): HabitFrequency {
  const hour = Math.max(0, Math.min(23, Math.trunc(frequency.hour)));
  const minute = Math.max(0, Math.min(59, Math.trunc(frequency.minute)));

  if (frequency.kind === 'daily') {
    return { kind: 'daily', hour, minute };
  }

  const uniqueWeekdays = Array.from(
    new Set(
      frequency.weekdays.filter(
        (day): day is Weekday => Number.isInteger(day) && day >= 0 && day <= 6,
      ),
    ),
  ).sort((a, b) => a - b);

  return {
    kind: 'weekly',
    weekdays: uniqueWeekdays,
    hour,
    minute,
  };
}

function isValidHabitRecord(value: unknown): value is Habit {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const record = value as Record<string, unknown>;
  if (
    typeof record.id !== 'string' ||
    typeof record.name !== 'string' ||
    typeof record.emoji !== 'string' ||
    !record.frequency ||
    typeof record.frequency !== 'object'
  ) {
    return false;
  }

  const freq = record.frequency as Record<string, unknown>;
  if (freq.kind !== 'daily' && freq.kind !== 'weekly') {
    return false;
  }
  if (typeof freq.hour !== 'number' || typeof freq.minute !== 'number') {
    return false;
  }
  if (freq.kind === 'weekly' && !Array.isArray(freq.weekdays)) {
    return false;
  }

  return true;
}

function sanitizeHabit(raw: Habit): Habit {
  const frequency = normalizeFrequency(raw.frequency);
  const completedDates = Array.isArray(raw.completedDates)
    ? normalizeCompletedDates(raw.completedDates.filter((d): d is string => typeof d === 'string'))
    : [];
  const notificationIds = Array.isArray(raw.notificationIds)
    ? Array.from(new Set(raw.notificationIds.filter((id): id is string => typeof id === 'string')))
    : [];
  const lastCompletedISO =
    completedDates.length > 0 ? completedDates[completedDates.length - 1] : null;
  const streak = calculateStreak(frequency, completedDates);

  return {
    id: raw.id,
    name: raw.name.trim(),
    emoji: raw.emoji,
    frequency,
    streak,
    lastCompletedISO,
    completedDates,
    notificationIds,
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : new Date().toISOString(),
  };
}

function deduplicateHabits(habits: Habit[]): Habit[] {
  const seen = new Set<string>();
  const result: Habit[] = [];
  for (const habit of habits) {
    if (!seen.has(habit.id)) {
      seen.add(habit.id);
      result.push(sanitizeHabit(habit));
    }
  }
  return result;
}

/**
 * Reads all persisted habits from AsyncStorage.
 * Returns an empty array on empty storage, malformed JSON, or storage read errors.
 */
export async function getHabits(): Promise<Habit[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.HABITS);
    if (!raw) {
      return [];
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return deduplicateHabits(parsed.filter(isValidHabitRecord));
  } catch {
    return [];
  }
}

/**
 * Persists the given habit list to AsyncStorage after deduplicating by `id`.
 */
export async function saveHabits(habits: Habit[]): Promise<void> {
  const clean = deduplicateHabits(habits);
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.HABITS, JSON.stringify(clean));
  } catch (err) {
    throw new Error(
      err instanceof Error ? `Failed to save habits: ${err.message}` : 'Failed to save habits.',
    );
  }
}

/**
 * Finds a single habit by `id`, or returns `null` if not found.
 */
export async function getHabitById(id: string): Promise<Habit | null> {
  if (!id) {
    return null;
  }
  const habits = await getHabits();
  return habits.find((habit) => habit.id === id) ?? null;
}

/**
 * Validates, creates, and persists a new habit.
 */
export async function addHabit(input: HabitFormInput): Promise<Habit> {
  const validationError = validateHabitInput(input);
  if (validationError) {
    throw new Error(validationError);
  }

  const now = new Date().toISOString();
  const newHabit: Habit = {
    id: generateHabitId(),
    name: input.name.trim(),
    emoji: input.emoji,
    frequency: normalizeFrequency(input.frequency),
    streak: 0,
    lastCompletedISO: null,
    completedDates: [],
    notificationIds: [],
    createdAt: now,
    updatedAt: now,
  };

  const existing = await getHabits();
  await saveHabits([newHabit, ...existing]);
  return newHabit;
}

/**
 * Updates an existing habit while preserving its `id`, completion history, and `notificationIds`.
 */
export async function updateHabit(id: string, input: HabitFormInput): Promise<Habit> {
  const validationError = validateHabitInput(input);
  if (validationError) {
    throw new Error(validationError);
  }

  const existing = await getHabits();
  const index = existing.findIndex((habit) => habit.id === id);
  if (index === -1) {
    throw new Error('Habit not found.');
  }

  const current = existing[index];
  const nextFrequency = normalizeFrequency(input.frequency);
  const recalculatedStreak = calculateStreak(nextFrequency, current.completedDates);

  const updated: Habit = {
    ...current,
    id: current.id,
    name: input.name.trim(),
    emoji: input.emoji,
    frequency: nextFrequency,
    streak: recalculatedStreak,
    completedDates: current.completedDates,
    lastCompletedISO: current.lastCompletedISO,
    notificationIds: current.notificationIds,
    createdAt: current.createdAt,
    updatedAt: new Date().toISOString(),
  };

  const nextHabits = [...existing];
  nextHabits[index] = updated;
  await saveHabits(nextHabits);
  return updated;
}

/**
 * Deletes a habit by `id`. Returns `true` if a habit was removed, `false` otherwise.
 */
export async function deleteHabit(id: string): Promise<boolean> {
  const existing = await getHabits();
  const filtered = existing.filter((habit) => habit.id !== id);
  if (filtered.length === existing.length) {
    return false;
  }
  await saveHabits(filtered);
  return true;
}

/**
 * Marks a habit as completed for `dateKey` (defaults to today's local date)
 * and persists the updated streak and completion history.
 */
export async function completeHabitInStorage(
  id: string,
  dateKey: string = toLocalDateKey(),
): Promise<Habit> {
  const existing = await getHabits();
  const index = existing.findIndex((habit) => habit.id === id);
  if (index === -1) {
    throw new Error('Habit not found.');
  }

  const updated = applyHabitCompletion(existing[index], dateKey);
  const nextHabits = [...existing];
  nextHabits[index] = updated;
  await saveHabits(nextHabits);
  return updated;
}

/**
 * Updates the persisted `notificationIds` for a habit while preserving all other fields.
 */
export async function setHabitNotificationIds(
  id: string,
  notificationIds: string[],
): Promise<Habit> {
  const existing = await getHabits();
  const index = existing.findIndex((habit) => habit.id === id);
  if (index === -1) {
    throw new Error('Habit not found.');
  }

  const uniqueIds = Array.from(new Set(notificationIds.filter(Boolean)));
  const updated: Habit = {
    ...existing[index],
    notificationIds: uniqueIds,
    updatedAt: new Date().toISOString(),
  };

  const nextHabits = [...existing];
  nextHabits[index] = updated;
  await saveHabits(nextHabits);
  return updated;
}
