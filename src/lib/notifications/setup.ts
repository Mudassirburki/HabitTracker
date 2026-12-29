import * as Notifications from 'expo-notifications';
import { AndroidImportance, IosAuthorizationStatus } from 'expo-notifications';
import { Linking, Platform } from 'react-native';

export const HABIT_REMINDER_CHANNEL_ID = 'habit-reminders';
export const HABIT_REMINDER_CHANNEL_NAME = 'Habit Reminders';
export const HABIT_REMINDER_CHANNEL_DESCRIPTION =
  'Scheduled reminders for daily and weekly habits.';

export type NotificationPermissionState =
  | 'not_requested'
  | 'granted'
  | 'denied'
  | 'cannot_ask_again'
  | 'unavailable';

export interface NotificationPermissionSummary {
  state: NotificationPermissionState;
  granted: boolean;
  canAskAgain: boolean;
  isProvisional: boolean;
}

let foregroundHandlerRegistered = false;

/**
 * Registers the global foreground notification handler once at module scope.
 */
export function registerForegroundNotificationHandler(): void {
  if (foregroundHandlerRegistered || Platform.OS === 'web') {
    return;
  }

  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
      priority: Notifications.AndroidNotificationPriority.HIGH,
    }),
  });

  foregroundHandlerRegistered = true;
}

registerForegroundNotificationHandler();

/**
 * Creates the Android high-importance notification channel.
 * Must be called BEFORE requesting notification permissions on Android 13+,
 * because Android 13 requires at least one channel to exist before the OS
 * permission dialog can be displayed.
 */
export async function ensureAndroidNotificationChannel(): Promise<void> {
  if (Platform.OS !== 'android') {
    return;
  }

  await Notifications.setNotificationChannelAsync(HABIT_REMINDER_CHANNEL_ID, {
    name: HABIT_REMINDER_CHANNEL_NAME,
    description: HABIT_REMINDER_CHANNEL_DESCRIPTION,
    importance: AndroidImportance.HIGH,
    sound: 'default',
    enableVibrate: true,
    vibrationPattern: [0, 250, 250, 250],
  });
}

export function interpretPermissionStatus(
  response: Notifications.NotificationPermissionsStatus,
): NotificationPermissionSummary {
  if (Platform.OS === 'ios' && response.ios) {
    const iosStatus = response.ios.status;
    if (
      iosStatus === IosAuthorizationStatus.AUTHORIZED ||
      iosStatus === IosAuthorizationStatus.EPHEMERAL
    ) {
      return {
        state: 'granted',
        granted: true,
        canAskAgain: response.canAskAgain,
        isProvisional: false,
      };
    }

    if (iosStatus === IosAuthorizationStatus.PROVISIONAL) {
      return {
        state: 'granted',
        granted: true,
        canAskAgain: response.canAskAgain,
        isProvisional: true,
      };
    }

    if (iosStatus === IosAuthorizationStatus.NOT_DETERMINED) {
      return {
        state: 'not_requested',
        granted: false,
        canAskAgain: true,
        isProvisional: false,
      };
    }

    return {
      state: response.canAskAgain ? 'denied' : 'cannot_ask_again',
      granted: false,
      canAskAgain: response.canAskAgain,
      isProvisional: false,
    };
  }

  if (response.granted || response.status === Notifications.PermissionStatus.GRANTED) {
    return {
      state: 'granted',
      granted: true,
      canAskAgain: response.canAskAgain,
      isProvisional: false,
    };
  }

  if (response.status === Notifications.PermissionStatus.UNDETERMINED) {
    return {
      state: 'not_requested',
      granted: false,
      canAskAgain: true,
      isProvisional: false,
    };
  }

  return {
    state: response.canAskAgain ? 'denied' : 'cannot_ask_again',
    granted: false,
    canAskAgain: response.canAskAgain,
    isProvisional: false,
  };
}

/**
 * Checks the current notification permission status without prompting the user.
 */
export async function getNotificationPermissionStatus(): Promise<NotificationPermissionSummary> {
  if (Platform.OS === 'web') {
    return {
      state: 'unavailable',
      granted: false,
      canAskAgain: false,
      isProvisional: false,
    };
  }

  try {
    await ensureAndroidNotificationChannel();
    const current = await Notifications.getPermissionsAsync();
    return interpretPermissionStatus(current);
  } catch {
    return {
      state: 'denied',
      granted: false,
      canAskAgain: false,
      isProvisional: false,
    };
  }
}

/**
 * Requests notification permission safely:
 * 1. Creates the Android notification channel first (required for Android 13+).
 * 2. Checks existing permissions to avoid re-prompting unnecessarily.
 * 3. Returns the resulting permission summary without throwing.
 */
export async function requestNotificationPermission(): Promise<NotificationPermissionSummary> {
  if (Platform.OS === 'web') {
    return {
      state: 'unavailable',
      granted: false,
      canAskAgain: false,
      isProvisional: false,
    };
  }

  try {
    await ensureAndroidNotificationChannel();

    const existing = await Notifications.getPermissionsAsync();
    const interpreted = interpretPermissionStatus(existing);
    if (interpreted.granted || interpreted.state === 'cannot_ask_again') {
      return interpreted;
    }

    const requested = await Notifications.requestPermissionsAsync({
      ios: {
        allowAlert: true,
        allowBadge: true,
        allowSound: true,
      },
    });
    return interpretPermissionStatus(requested);
  } catch {
    return {
      state: 'denied',
      granted: false,
      canAskAgain: false,
      isProvisional: false,
    };
  }
}

/**
 * Opens the OS application settings screen so the user can re-enable notifications.
 */
export async function openNotificationSettings(): Promise<boolean> {
  if (Platform.OS === 'web') {
    return false;
  }

  try {
    await Linking.openSettings();
    return true;
  } catch {
    return false;
  }
}
