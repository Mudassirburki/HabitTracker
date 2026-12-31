import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { STORAGE_KEYS } from '@/lib/storage/keys';

import { getNotificationPermissionStatus, requestNotificationPermission } from './setup';

const EXPO_TOKEN_REGEX = /^Expo(nent)?PushToken\[[^\]]+\]$/;

/**
 * Expo Push Token (`ExponentPushToken[...]`) vs. Native Device Push Token:
 * - Expo Push Token is an Expo-managed identifier tied to your EAS `projectId` and
 *   routed through Expo's Push Service (which forwards to FCM on Android / APNs on iOS).
 * - Native Device Push Token (`Notifications.getDevicePushTokenAsync()`) is the raw
 *   FCM or APNs token used only when talking directly to Firebase or Apple servers.
 */
export type PushRegistrationStatus =
  | 'unregistered'
  | 'registered'
  | 'permission_denied'
  | 'missing_project_id'
  | 'unavailable'
  | 'error';

export interface StoredPushTokenRecord {
  token: string;
  projectId: string;
  updatedAt: string;
}

export interface PushTokenRegistrationResult {
  status: PushRegistrationStatus;
  token: string | null;
  projectId: string | null;
  error: string | null;
  fromCache: boolean;
}

export function isValidExpoPushToken(token: string): boolean {
  return EXPO_TOKEN_REGEX.test(token.trim());
}

/**
 * Reads the EAS Project ID from Expo config (`extra.eas.projectId` or `easConfig.projectId`).
 */
export function getEasProjectId(): string | null {
  const fromExpoConfig = (Constants.expoConfig?.extra as { eas?: { projectId?: unknown } } | undefined)
    ?.eas?.projectId;
  if (typeof fromExpoConfig === 'string' && fromExpoConfig.trim().length > 0) {
    return fromExpoConfig.trim();
  }

  const fromEasConfig = (Constants.easConfig as { projectId?: unknown } | null | undefined)
    ?.projectId;
  if (typeof fromEasConfig === 'string' && fromEasConfig.trim().length > 0) {
    return fromEasConfig.trim();
  }

  return null;
}

export async function getStoredPushTokenRecord(): Promise<StoredPushTokenRecord | null> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.PUSH_TOKEN);
    if (!raw) {
      return null;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return null;
    }
    const record = parsed as Record<string, unknown>;
    if (
      typeof record.token === 'string' &&
      isValidExpoPushToken(record.token) &&
      typeof record.projectId === 'string' &&
      record.projectId.length > 0
    ) {
      return {
        token: record.token,
        projectId: record.projectId,
        updatedAt: typeof record.updatedAt === 'string' ? record.updatedAt : new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function saveStoredPushTokenRecord(record: StoredPushTokenRecord): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.PUSH_TOKEN, JSON.stringify(record));
}

export async function clearStoredPushToken(): Promise<void> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEYS.PUSH_TOKEN);
  } catch {
    // Ignore storage cleanup errors.
  }
}

/**
 * Registers the device for an Expo Push Token using SDK 58 `getExpoPushTokenAsync`.
 * Avoids unnecessary repeated network calls when a valid token for the same `projectId`
 * is already persisted, unless `forceRefresh` is true.
 */
export async function registerForExpoPushToken(options?: {
  forceRefresh?: boolean;
}): Promise<PushTokenRegistrationResult> {
  const projectId = getEasProjectId();

  if (Platform.OS === 'web') {
    return {
      status: 'unavailable',
      token: null,
      projectId,
      error: 'Remote push tokens are not supported on web.',
      fromCache: false,
    };
  }

  if (!Device.isDevice) {
    return {
      status: 'unavailable',
      token: null,
      projectId,
      error: 'Push notifications require a physical Android or iOS device.',
      fromCache: false,
    };
  }

  if (!projectId) {
    return {
      status: 'missing_project_id',
      token: null,
      projectId: null,
      error: 'Missing EAS projectId in app.json (extra.eas.projectId). Run eas init to link.',
      fromCache: false,
    };
  }

  let permission = await getNotificationPermissionStatus();
  if (!permission.granted) {
    permission = await requestNotificationPermission();
  }

  if (!permission.granted) {
    return {
      status: 'permission_denied',
      token: null,
      projectId,
      error: 'Notification permission was denied.',
      fromCache: false,
    };
  }

  if (!options?.forceRefresh) {
    const cached = await getStoredPushTokenRecord();
    if (cached && cached.projectId === projectId) {
      return {
        status: 'registered',
        token: cached.token,
        projectId,
        error: null,
        fromCache: true,
      };
    }
  }

  try {
    const response = await Notifications.getExpoPushTokenAsync({ projectId });
    const token = response.data?.trim();
    if (!token || !isValidExpoPushToken(token)) {
      return {
        status: 'error',
        token: null,
        projectId,
        error: 'Received an invalid Expo Push Token.',
        fromCache: false,
      };
    }

    const existing = await getStoredPushTokenRecord();
    if (!existing || existing.token !== token || existing.projectId !== projectId) {
      await saveStoredPushTokenRecord({
        token,
        projectId,
        updatedAt: new Date().toISOString(),
      });
    }

    return {
      status: 'registered',
      token,
      projectId,
      error: null,
      fromCache: false,
    };
  } catch (err) {
    const rawMessage =
      err instanceof Error ? err.message : 'Failed to fetch Expo Push Token.';
    const friendlyMessage =
      rawMessage.includes('FirebaseApp') || rawMessage.includes('googleServicesFile')
        ? 'Android FCM is not configured yet. Add google-services.json in app.json (android.googleServicesFile) and rebuild your EAS development build.'
        : rawMessage;
    return {
      status: 'error',
      token: null,
      projectId,
      error: friendlyMessage,
      fromCache: false,
    };
  }
}
