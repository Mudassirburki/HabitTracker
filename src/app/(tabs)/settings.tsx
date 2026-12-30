import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useHabits } from '@/hooks/use-habits';
import { useNotifications } from '@/hooks/use-notifications';
import { usePushNotifications } from '@/hooks/use-push-notifications';
import { useTheme } from '@/hooks/use-theme';
import {
  HABIT_REMINDER_CHANNEL_ID,
  HABIT_REMINDER_CHANNEL_NAME,
  type NotificationPermissionState,
  type PushRegistrationStatus,
} from '@/lib/notifications';

function getPermissionLabel(state: NotificationPermissionState, isProvisional: boolean): string {
  switch (state) {
    case 'granted':
      return isProvisional ? 'Granted (Provisional)' : 'Granted';
    case 'denied':
      return 'Denied';
    case 'cannot_ask_again':
      return 'Denied (System Settings Required)';
    case 'not_requested':
      return 'Not Requested';
    case 'unavailable':
      return 'Unavailable on Web';
  }
}

function getPushStatusLabel(status: PushRegistrationStatus): string {
  switch (status) {
    case 'registered':
      return 'Registered';
    case 'permission_denied':
      return 'Permission Denied';
    case 'missing_project_id':
      return 'Missing EAS Project ID';
    case 'unavailable':
      return 'Device Required';
    case 'error':
      return 'Registration Error';
    case 'unregistered':
      return 'Not Registered';
  }
}

export default function SettingsScreen() {
  const theme = useTheme();
  const {
    permission,
    permissionState,
    scheduledCount,
    loading,
    error,
    requestPermission,
    refreshPermissions,
    openSettings,
  } = useNotifications();
  const { habits } = useHabits();
  const {
    expoPushToken,
    registrationStatus,
    projectId,
    backendConfigured,
    loading: pushLoading,
    sendingTestPush,
    copied,
    error: pushError,
    lastPushResult,
    registerToken,
    copyToken,
    sendTestPush,
  } = usePushNotifications();

  const storedReminderIdsCount = habits.reduce(
    (sum, habit) => sum + habit.notificationIds.length,
    0,
  );
  const firstHabitId = habits[0]?.id;

  const statusColor =
    permissionState === 'granted'
      ? theme.success
      : permissionState === 'denied' || permissionState === 'cannot_ask_again'
        ? theme.danger
        : theme.warning;

  const pushStatusColor =
    registrationStatus === 'registered'
      ? theme.success
      : registrationStatus === 'error' || registrationStatus === 'permission_denied'
        ? theme.danger
        : theme.warning;

  const showRequestButton =
    permissionState === 'not_requested' ||
    (permissionState === 'denied' && permission.canAskAgain);

  const showOpenSettingsButton =
    Platform.OS !== 'web' &&
    (permissionState === 'denied' || permissionState === 'cannot_ask_again');

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}>
          <ThemedText type="title">Settings</ThemedText>

          <ThemedView
            type="backgroundElement"
            style={[styles.card, { borderColor: theme.border }]}>
            <View style={styles.cardHeader}>
              <ThemedText type="subtitle">Local Reminders</ThemedText>
              {loading ? <ActivityIndicator size="small" color={theme.primary} /> : null}
            </View>
            <View style={styles.metaRow}>
              <ThemedText type="small" themeColor="textSecondary">
                Permission Status
              </ThemedText>
              <ThemedText type="smallBold" style={{ color: statusColor }}>
                {getPermissionLabel(permissionState, permission.isProvisional)}
              </ThemedText>
            </View>

            <View style={styles.metaRow}>
              <ThemedText type="small" themeColor="textSecondary">
                Scheduled Reminders (OS)
              </ThemedText>
              <ThemedText type="smallBold">{scheduledCount}</ThemedText>
            </View>

            <View style={styles.metaRow}>
              <ThemedText type="small" themeColor="textSecondary">
                Stored Habit Reminder IDs
              </ThemedText>
              <ThemedText type="smallBold">{storedReminderIdsCount}</ThemedText>
            </View>

            {Platform.OS === 'android' ? (
              <>
                <View style={styles.metaRow}>
                  <ThemedText type="small" themeColor="textSecondary">
                    Android Channel
                  </ThemedText>
                  <ThemedText type="smallBold">{HABIT_REMINDER_CHANNEL_NAME}</ThemedText>
                </View>
                <View style={styles.metaRow}>
                  <ThemedText type="small" themeColor="textSecondary">
                    Channel ID / Importance
                  </ThemedText>
                  <ThemedText type="code">{HABIT_REMINDER_CHANNEL_ID} (HIGH)</ThemedText>
                </View>
              </>
            ) : null}

            {permissionState === 'unavailable' ? (
              <ThemedText type="small" themeColor="textSecondary">
                Local scheduled notifications are only supported on iOS and Android devices.
              </ThemedText>
            ) : null}

            {permissionState === 'denied' || permissionState === 'cannot_ask_again' ? (
              <ThemedText type="small" style={{ color: theme.danger }}>
                Notifications are disabled. You can still create and track habits, or enable
                notifications in system settings to receive reminders.
              </ThemedText>
            ) : null}

            {error ? (
              <ThemedText type="small" style={{ color: theme.danger }}>
                {error}
              </ThemedText>
            ) : null}

            <View style={styles.buttonRow}>
              {showRequestButton ? (
                <Pressable
                  disabled={loading}
                  onPress={() => void requestPermission()}
                  style={({ pressed }) => [
                    styles.primaryButton,
                    { backgroundColor: theme.primary },
                    pressed && styles.pressed,
                  ]}>
                  <ThemedText type="smallBold" style={styles.primaryButtonText}>
                    Request Permission
                  </ThemedText>
                </Pressable>
              ) : null}

              {showOpenSettingsButton ? (
                <Pressable
                  onPress={() => void openSettings()}
                  style={({ pressed }) => [
                    styles.primaryButton,
                    { backgroundColor: theme.danger },
                    pressed && styles.pressed,
                  ]}>
                  <ThemedText type="smallBold" style={styles.primaryButtonText}>
                    Open System Settings
                  </ThemedText>
                </Pressable>
              ) : null}

              <Pressable
                disabled={loading}
                onPress={() => void refreshPermissions()}
                style={({ pressed }) => [
                  styles.secondaryButton,
                  { borderColor: theme.border, backgroundColor: theme.card },
                  pressed && styles.pressed,
                ]}>
                <ThemedText type="smallBold">Refresh Status</ThemedText>
              </Pressable>
            </View>
          </ThemedView>

          <ThemedView
            type="backgroundElement"
            style={[styles.card, { borderColor: theme.border }]}>
            <View style={styles.cardHeader}>
              <ThemedText type="subtitle">Push Notifications</ThemedText>
              {pushLoading || sendingTestPush ? (
                <ActivityIndicator size="small" color={theme.primary} />
              ) : null}
            </View>

            <View style={styles.metaRow}>
              <ThemedText type="small" themeColor="textSecondary">
                Registration Status
              </ThemedText>
              <ThemedText type="smallBold" style={{ color: pushStatusColor }}>
                {getPushStatusLabel(registrationStatus)}
              </ThemedText>
            </View>

            <View style={styles.metaRow}>
              <ThemedText type="small" themeColor="textSecondary">
                EAS Project ID
              </ThemedText>
              <ThemedText type="code" numberOfLines={1}>
                {projectId ?? 'Not configured'}
              </ThemedText>
            </View>

            <View style={styles.tokenBox}>
              <ThemedText type="small" themeColor="textSecondary">
                Expo Push Token
              </ThemedText>
              <ThemedText type="code" selectable>
                {expoPushToken ?? 'No token registered yet'}
              </ThemedText>
            </View>

            {lastPushResult ? (
              <ThemedText
                type="small"
                style={{ color: lastPushResult.ok ? theme.success : theme.danger }}>
                {lastPushResult.ok
                  ? `Last Push Ticket: ${lastPushResult.ticketId ?? 'Accepted'}`
                  : `Last Push Failed: ${lastPushResult.error ?? 'Unknown error'}`}
              </ThemedText>
            ) : null}

            {pushError ? (
              <ThemedText type="small" style={{ color: theme.danger }}>
                {pushError}
              </ThemedText>
            ) : null}

            {!backendConfigured ? (
              <ThemedText type="small" themeColor="textSecondary">
                Push backend is not configured (set EXPO_PUBLIC_PUSH_BACKEND_URL to enable Test
                Push).
              </ThemedText>
            ) : null}

            <View style={styles.buttonRow}>
              <Pressable
                disabled={pushLoading}
                onPress={() => void registerToken(true)}
                style={({ pressed }) => [
                  styles.primaryButton,
                  { backgroundColor: theme.primary },
                  pressed && styles.pressed,
                ]}>
                <ThemedText type="smallBold" style={styles.primaryButtonText}>
                  {expoPushToken ? 'Refresh Token' : 'Register Token'}
                </ThemedText>
              </Pressable>

              {expoPushToken ? (
                <Pressable
                  onPress={() => void copyToken()}
                  style={({ pressed }) => [
                    styles.secondaryButton,
                    { borderColor: theme.border, backgroundColor: theme.card },
                    pressed && styles.pressed,
                  ]}>
                  <ThemedText type="smallBold">{copied ? 'Copied ✓' : 'Copy Token'}</ThemedText>
                </Pressable>
              ) : null}

              {backendConfigured && expoPushToken ? (
                <Pressable
                  disabled={sendingTestPush}
                  onPress={() => void sendTestPush(firstHabitId)}
                  style={({ pressed }) => [
                    styles.secondaryButton,
                    { borderColor: theme.primary, backgroundColor: theme.card },
                    pressed && styles.pressed,
                  ]}>
                  <ThemedText type="smallBold" style={{ color: theme.primary }}>
                    {sendingTestPush ? 'Sending...' : 'Send Test Push'}
                  </ThemedText>
                </Pressable>
              ) : null}
            </View>
          </ThemedView>
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
  },
  safeArea: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
  },
  scrollContent: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    paddingBottom: BottomTabInset + Spacing.five,
    gap: Spacing.four,
  },
  card: {
    padding: Spacing.four,
    borderRadius: Spacing.three,
    borderWidth: 1,
    gap: Spacing.three,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.two,
  },
  tokenBox: {
    gap: Spacing.one,
  },
  buttonRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
    paddingTop: Spacing.one,
  },
  primaryButton: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two + 2,
    borderRadius: Spacing.two,
  },
  primaryButtonText: {
    color: '#FFFFFF',
  },
  secondaryButton: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two + 2,
    borderRadius: Spacing.two,
    borderWidth: 1,
  },
  pressed: {
    opacity: 0.75,
  },
});
