import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { handleNotificationDeepLinkResponse } from '@/lib/notifications';

function navigateToHabitDetail(habitId: string): void {
  router.push({ pathname: '/habit/[id]', params: { id: habitId } });
}

/**
 * Listens for both cold-start (`getLastNotificationResponse`) and
 * foreground/background (`addNotificationResponseReceivedListener`) notification taps,
 * routing local and remote push notifications through the same shared handler.
 */
export function useNotificationDeepLink(): void {
  useEffect(() => {
    if (Platform.OS === 'web') {
      return;
    }

    const initialResponse = Notifications.getLastNotificationResponse();
    if (initialResponse) {
      handleNotificationDeepLinkResponse(initialResponse, navigateToHabitDetail);
    }

    const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
      handleNotificationDeepLinkResponse(response, navigateToHabitDetail);
    });

    return () => {
      subscription.remove();
    };
  }, []);
}
