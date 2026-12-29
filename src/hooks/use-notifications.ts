import { useCallback, useEffect, useState } from 'react';
import { AppState, type AppStateStatus } from 'react-native';

import {
  type NotificationPermissionState,
  type NotificationPermissionSummary,
  getNotificationPermissionStatus,
  getScheduledRemindersCount,
  openNotificationSettings,
  requestNotificationPermission,
} from '@/lib/notifications';

const INITIAL_PERMISSION: NotificationPermissionSummary = {
  state: 'not_requested',
  granted: false,
  canAskAgain: true,
  isProvisional: false,
};

export interface UseNotificationsResult {
  permission: NotificationPermissionSummary;
  permissionState: NotificationPermissionState;
  scheduledCount: number;
  loading: boolean;
  error: string | null;
  requestPermission: () => Promise<NotificationPermissionSummary>;
  refreshPermissions: () => Promise<void>;
  openSettings: () => Promise<boolean>;
}

/**
 * Custom hook exposing local notification permission state, system settings actions,
 * and scheduled reminder counts. Automatically refreshes when the app becomes active.
 */
export function useNotifications(): UseNotificationsResult {
  const [permission, setPermission] = useState<NotificationPermissionSummary>(INITIAL_PERMISSION);
  const [scheduledCount, setScheduledCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadStatus = useCallback(async () => {
    try {
      const [perm, count] = await Promise.all([
        getNotificationPermissionStatus(),
        getScheduledRemindersCount(),
      ]);
      setPermission(perm);
      setScheduledCount(count);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to check notification permissions.');
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshPermissions = useCallback(async () => {
    setLoading(true);
    await loadStatus();
  }, [loadStatus]);

  useEffect(() => {
    let active = true;

    Promise.all([getNotificationPermissionStatus(), getScheduledRemindersCount()])
      .then(([perm, count]) => {
        if (active) {
          setPermission(perm);
          setScheduledCount(count);
          setError(null);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Unable to check notification permissions.',
          );
          setLoading(false);
        }
      });

    const subscription = AppState.addEventListener('change', (nextState: AppStateStatus) => {
      if (nextState === 'active') {
        void loadStatus();
      }
    });

    return () => {
      active = false;
      subscription.remove();
    };
  }, [loadStatus]);

  const requestPermission = useCallback(async (): Promise<NotificationPermissionSummary> => {
    setLoading(true);
    setError(null);
    try {
      const next = await requestNotificationPermission();
      const count = await getScheduledRemindersCount();
      setPermission(next);
      setScheduledCount(count);
      return next;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to request notification permission.';
      setError(message);
      return permission;
    } finally {
      setLoading(false);
    }
  }, [permission]);

  const openSettings = useCallback(async (): Promise<boolean> => {
    setError(null);
    const opened = await openNotificationSettings();
    if (!opened) {
      setError('Unable to open system notification settings.');
    }
    return opened;
  }, []);

  return {
    permission,
    permissionState: permission.state,
    scheduledCount,
    loading,
    error,
    requestPermission,
    refreshPermissions,
    openSettings,
  };
}
