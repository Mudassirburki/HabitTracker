import * as Clipboard from 'expo-clipboard';
import { useCallback, useEffect, useState } from 'react';

import {
  type PushRegistrationStatus,
  type SendTestPushResult,
  getEasProjectId,
  getPushBackendUrl,
  getStoredPushTokenRecord,
  registerForExpoPushToken,
  sendTestPushViaBackend,
} from '@/lib/notifications';

export interface UsePushNotificationsResult {
  expoPushToken: string | null;
  registrationStatus: PushRegistrationStatus;
  projectId: string | null;
  backendConfigured: boolean;
  loading: boolean;
  sendingTestPush: boolean;
  copied: boolean;
  error: string | null;
  lastPushResult: SendTestPushResult | null;
  registerToken: (forceRefresh?: boolean) => Promise<void>;
  copyToken: () => Promise<boolean>;
  sendTestPush: (habitId?: string) => Promise<void>;
}

/**
 * Custom hook exposing Expo Push Token registration, clipboard copy,
 * and optional user-initiated test push via the configured backend.
 */
export function usePushNotifications(): UsePushNotificationsResult {
  const [expoPushToken, setExpoPushToken] = useState<string | null>(null);
  const [registrationStatus, setRegistrationStatus] =
    useState<PushRegistrationStatus>('unregistered');
  const [loading, setLoading] = useState<boolean>(true);
  const [sendingTestPush, setSendingTestPush] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [lastPushResult, setLastPushResult] = useState<SendTestPushResult | null>(null);

  const projectId = getEasProjectId();
  const backendConfigured = getPushBackendUrl() !== null;

  useEffect(() => {
    let active = true;

    getStoredPushTokenRecord()
      .then((cached) => {
        if (!active) {
          return;
        }
        if (cached && (!projectId || cached.projectId === projectId)) {
          setExpoPushToken(cached.token);
          setRegistrationStatus('registered');
        } else if (!projectId) {
          setRegistrationStatus('missing_project_id');
        }
        setLoading(false);
      })
      .catch(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [projectId]);

  const registerToken = useCallback(async (forceRefresh = false) => {
    setLoading(true);
    setError(null);
    setCopied(false);

    try {
      const result = await registerForExpoPushToken({ forceRefresh });
      setExpoPushToken(result.token);
      setRegistrationStatus(result.status);
      setError(result.error);
    } catch (err) {
      setRegistrationStatus('error');
      setError(err instanceof Error ? err.message : 'Unable to register push token.');
    } finally {
      setLoading(false);
    }
  }, []);

  const copyToken = useCallback(async (): Promise<boolean> => {
    if (!expoPushToken) {
      return false;
    }
    try {
      await Clipboard.setStringAsync(expoPushToken);
      setCopied(true);
      return true;
    } catch {
      setError('Unable to copy push token to clipboard.');
      return false;
    }
  }, [expoPushToken]);

  const sendTestPush = useCallback(
    async (habitId?: string) => {
      if (!expoPushToken) {
        setError('Register an Expo Push Token before sending a test push.');
        return;
      }

      setSendingTestPush(true);
      setError(null);
      try {
        const result = await sendTestPushViaBackend({
          token: expoPushToken,
          title: 'HabitTracker Test Push',
          body: 'Tap to open your habit detail screen.',
          data: habitId ? { screen: '/habit', habitId } : { screen: '/habit', habitId: 'test' },
        });
        setLastPushResult(result);
        if (result.deviceNotRegistered) {
          setExpoPushToken(null);
          setRegistrationStatus('unregistered');
        }
        if (!result.ok && result.error) {
          setError(result.error);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to send test push.');
      } finally {
        setSendingTestPush(false);
      }
    },
    [expoPushToken],
  );

  return {
    expoPushToken,
    registrationStatus,
    projectId,
    backendConfigured,
    loading,
    sendingTestPush,
    copied,
    error,
    lastPushResult,
    registerToken,
    copyToken,
    sendTestPush,
  };
}
