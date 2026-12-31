import { useCallback, useEffect, useState } from 'react';

import {
  cancelHabitReminders,
  rescheduleHabitReminders,
  scheduleHabitReminders,
} from '@/lib/notifications';
import {
  addHabit as addHabitToStorage,
  completeHabitInStorage,
  deleteHabit as deleteHabitFromStorage,
  getHabitById,
  getHabits,
  setHabitNotificationIds,
  updateHabit as updateHabitInStorage,
} from '@/lib/storage';
import type { Habit, HabitFormInput } from '@/types';

type HabitsListener = (habits: Habit[]) => void;

const listeners = new Set<HabitsListener>();
let cachedHabits: Habit[] | null = null;

function broadcastHabits(habits: Habit[]) {
  cachedHabits = habits;
  for (const listener of listeners) {
    listener(habits);
  }
}

export interface UseHabitsResult {
  habits: Habit[];
  loading: boolean;
  error: string | null;
  createHabit: (input: HabitFormInput) => Promise<Habit>;
  updateHabit: (id: string, input: HabitFormInput) => Promise<Habit>;
  deleteHabit: (id: string) => Promise<boolean>;
  completeHabit: (id: string, dateKey?: string) => Promise<Habit>;
  refreshHabits: () => Promise<void>;
}

/**
 * Custom hook exposing habit state, CRUD/completion actions, and integrated
 * local reminder scheduling/cancellation while keeping UI components free of
 * notification side effects.
 */
export function useHabits(): UseHabitsResult {
  const [habits, setHabits] = useState<Habit[]>(() => cachedHabits ?? []);
  const [loading, setLoading] = useState<boolean>(cachedHabits === null);
  const [error, setError] = useState<string | null>(null);

  const refreshHabits = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const loaded = await getHabits();
      broadcastHabits(loaded);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load habits.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const listener: HabitsListener = (nextHabits) => {
      setHabits(nextHabits);
      setLoading(false);
    };
    listeners.add(listener);

    let active = true;
    if (cachedHabits === null) {
      getHabits()
        .then((loaded) => {
          if (active) {
            broadcastHabits(loaded);
          }
        })
        .catch((err) => {
          if (active) {
            setError(err instanceof Error ? err.message : 'Unable to load habits.');
            setLoading(false);
          }
        });
    }

    return () => {
      active = false;
      listeners.delete(listener);
    };
  }, []);

  const createHabit = useCallback(async (input: HabitFormInput): Promise<Habit> => {
    setError(null);
    try {
      const created = await addHabitToStorage(input);
      // Broadcast immediately so the new habit appears even if notification scheduling is slow or denied.
      const initialList = await getHabits();
      broadcastHabits(initialList);

      let finalHabit = created;
      try {
        const scheduleResult = await scheduleHabitReminders(created);
        if (scheduleResult.notificationIds.length > 0) {
          finalHabit = await setHabitNotificationIds(created.id, scheduleResult.notificationIds);
          const updatedList = await getHabits();
          broadcastHabits(updatedList);
        }
        if (scheduleResult.error) {
          setError(scheduleResult.error);
        }
      } catch {
        // Notification scheduling must never block habit creation.
      }

      return finalHabit;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to create habit.';
      setError(message);
      throw new Error(message);
    }
  }, []);

  const updateHabit = useCallback(async (id: string, input: HabitFormInput): Promise<Habit> => {
    setError(null);
    try {
      const previous = await getHabitById(id);
      const updated = await updateHabitInStorage(id, input);
      const initialList = await getHabits();
      broadcastHabits(initialList);

      let finalHabit = updated;
      try {
        const scheduleResult = await rescheduleHabitReminders(
          previous?.notificationIds ?? updated.notificationIds,
          updated,
        );
        finalHabit = await setHabitNotificationIds(updated.id, scheduleResult.notificationIds);
        const updatedList = await getHabits();
        broadcastHabits(updatedList);
        if (scheduleResult.error) {
          setError(scheduleResult.error);
        }
      } catch {
        // Notification rescheduling must never block habit updates.
      }

      return finalHabit;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to update habit.';
      setError(message);
      throw new Error(message);
    }
  }, []);

  const deleteHabit = useCallback(async (id: string): Promise<boolean> => {
    setError(null);
    try {
      const existing = await getHabitById(id);
      if (existing && existing.notificationIds.length > 0) {
        await cancelHabitReminders(existing.notificationIds).catch(() => undefined);
      }

      const removed = await deleteHabitFromStorage(id);
      const updatedList = await getHabits();
      broadcastHabits(updatedList);
      return removed;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to delete habit.';
      setError(message);
      throw new Error(message);
    }
  }, []);

  const completeHabit = useCallback(async (id: string, dateKey?: string): Promise<Habit> => {
    setError(null);
    try {
      const updated = await completeHabitInStorage(id, dateKey);
      const updatedList = await getHabits();
      broadcastHabits(updatedList);
      return updated;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to complete habit.';
      setError(message);
      throw new Error(message);
    }
  }, []);

  return {
    habits,
    loading,
    error,
    createHabit,
    updateHabit,
    deleteHabit,
    completeHabit,
    refreshHabits,
  };
}
