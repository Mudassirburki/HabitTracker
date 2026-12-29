import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

export interface HabitDeepLinkTarget {
  habitId: string;
  responseKey: string;
}

const handledResponseKeys = new Set<string>();
const MAX_TRACKED_RESPONSES = 100;

function trackHandledKey(key: string): void {
  if (handledResponseKeys.size >= MAX_TRACKED_RESPONSES) {
    const oldest = handledResponseKeys.values().next().value;
    if (oldest) {
      handledResponseKeys.delete(oldest);
    }
  }
  handledResponseKeys.add(key);
}

/**
 * Extracts and validates a habit deep-link target from a local or remote
 * `NotificationResponse`. Returns `null` if the payload is missing or invalid.
 */
export function extractHabitDeepLink(
  response: Notifications.NotificationResponse | null | undefined,
): HabitDeepLinkTarget | null {
  if (!response) {
    return null;
  }

  const data = response.notification?.request?.content?.data as
    | Record<string, unknown>
    | undefined;
  if (!data || data.screen !== '/habit' || typeof data.habitId !== 'string') {
    return null;
  }

  const habitId = data.habitId.trim();
  if (!habitId) {
    return null;
  }

  const requestId = response.notification.request.identifier || habitId;
  const actionId = response.actionIdentifier || Notifications.DEFAULT_ACTION_IDENTIFIER;
  const responseKey = `${requestId}:${actionId}:${habitId}`;

  return { habitId, responseKey };
}

/**
 * Shared handler for both local and remote push notification tap events.
 * Prevents duplicate navigation for the same notification response (e.g. cold-start
 * `getLastNotificationResponse` + listener firing) and clears the last response.
 */
export function handleNotificationDeepLinkResponse(
  response: Notifications.NotificationResponse | null | undefined,
  navigateToHabit: (habitId: string) => void,
): boolean {
  const target = extractHabitDeepLink(response);
  if (!target) {
    return false;
  }

  if (handledResponseKeys.has(target.responseKey)) {
    return false;
  }

  trackHandledKey(target.responseKey);

  if (Platform.OS !== 'web') {
    try {
      Notifications.clearLastNotificationResponse();
    } catch {
      // Ignore if native module is unavailable.
    }
  }

  navigateToHabit(target.habitId);
  return true;
}

/**
 * Resets tracked response keys (for testing).
 */
export function resetHandledNotificationResponses(): void {
  handledResponseKeys.clear();
}
