import { Stack, router, useLocalSearchParams } from 'expo-router';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useHabits } from '@/hooks/use-habits';
import { useTheme } from '@/hooks/use-theme';
import { formatFrequencySummary, formatReminderTime, toLocalDateKey } from '@/utils';

export default function HabitDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const theme = useTheme();
  const { habits, loading, completeHabit, deleteHabit } = useHabits();

  const habit = id ? habits.find((item) => item.id === id) : undefined;
  const todayKey = toLocalDateKey();

  async function confirmAndDelete() {
    if (!habit) {
      return;
    }

    if (Platform.OS === 'web') {
      const confirmed =
        typeof window !== 'undefined'
          ? window.confirm(`Delete "${habit.name}"? This cannot be undone.`)
          : true;
      if (confirmed) {
        await deleteHabit(habit.id);
        router.replace('/');
      }
      return;
    }

    Alert.alert('Delete Habit', `Delete "${habit.name}"? This cannot be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          void (async () => {
            await deleteHabit(habit.id);
            router.replace('/');
          })();
        },
      },
    ]);
  }

  if (loading) {
    return (
      <ThemedView style={styles.centerContainer}>
        <Stack.Screen options={{ title: 'Habit Details' }} />
        <ActivityIndicator size="large" color={theme.primary} />
      </ThemedView>
    );
  }

  if (!habit) {
    return (
      <ThemedView style={styles.centerContainer}>
        <Stack.Screen options={{ title: 'Habit Not Found' }} />
        <ThemedView
          type="backgroundElement"
          style={[styles.card, { borderColor: theme.danger, maxWidth: MaxContentWidth }]}>
          <ThemedText type="subtitle">Habit not found</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            No habit exists for ID: <ThemedText type="code">{id ?? 'missing'}</ThemedText>
          </ThemedText>
          <Pressable
            onPress={() => router.replace('/')}
            style={({ pressed }) => [
              styles.primaryButton,
              { backgroundColor: theme.primary },
              pressed && styles.pressed,
            ]}>
            <ThemedText type="smallBold" style={styles.primaryButtonText}>
              Back to Habits
            </ThemedText>
          </Pressable>
        </ThemedView>
      </ThemedView>
    );
  }

  const isCompletedToday = habit.completedDates.includes(todayKey);
  const recentDates = [...habit.completedDates].reverse().slice(0, 14);
  const streakLabel = `${habit.streak} ${habit.streak === 1 ? 'day' : 'days'}`;

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen options={{ title: habit.name }} />
      <SafeAreaView style={styles.safeArea} edges={['bottom']}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}>
          <ThemedView
            type="backgroundElement"
            style={[styles.heroCard, { borderColor: theme.border }]}>
            <View style={[styles.heroEmojiBadge, { backgroundColor: theme.card }]}>
              <ThemedText style={styles.heroEmoji}>{habit.emoji}</ThemedText>
            </View>
            <ThemedText type="title" style={styles.heroTitle}>
              {habit.name}
            </ThemedText>
            <View style={[styles.streakPill, { backgroundColor: theme.primaryMuted }]}>
              <ThemedText type="smallBold" style={{ color: theme.primary }}>
                🔥 Current Streak: {streakLabel}
              </ThemedText>
            </View>
          </ThemedView>

          <ThemedView
            type="backgroundElement"
            style={[styles.card, { borderColor: theme.border }]}>
            <View style={styles.metaRow}>
              <ThemedText type="small" themeColor="textSecondary" style={styles.metaLabel}>
                Frequency
              </ThemedText>
              <ThemedText type="smallBold" style={styles.metaValue}>
                {formatFrequencySummary(habit.frequency)}
              </ThemedText>
            </View>
            <View style={[styles.divider, { backgroundColor: theme.border }]} />
            <View style={styles.metaRow}>
              <ThemedText type="small" themeColor="textSecondary" style={styles.metaLabel}>
                Reminder Time
              </ThemedText>
              <ThemedText type="smallBold" style={styles.metaValue}>
                {formatReminderTime(habit.frequency.hour, habit.frequency.minute)}
              </ThemedText>
            </View>
            <View style={[styles.divider, { backgroundColor: theme.border }]} />
            <View style={styles.metaRow}>
              <ThemedText type="small" themeColor="textSecondary" style={styles.metaLabel}>
                Last Completed
              </ThemedText>
              <ThemedText type="smallBold" style={styles.metaValue}>
                {habit.lastCompletedISO ?? 'Never'}
              </ThemedText>
            </View>
            <View style={[styles.divider, { backgroundColor: theme.border }]} />
            <View style={styles.metaRow}>
              <ThemedText type="small" themeColor="textSecondary" style={styles.metaLabel}>
                Total Completions
              </ThemedText>
              <ThemedText type="smallBold" style={styles.metaValue}>
                {habit.completedDates.length}
              </ThemedText>
            </View>
          </ThemedView>

          <Pressable
            disabled={isCompletedToday}
            onPress={() => void completeHabit(habit.id)}
            style={({ pressed }) => [
              styles.primaryButton,
              {
                backgroundColor: isCompletedToday ? theme.successMuted : theme.primary,
              },
              pressed && !isCompletedToday && styles.pressed,
            ]}>
            <ThemedText
              type="smallBold"
              style={{ color: isCompletedToday ? theme.success : '#FFFFFF' }}>
              {isCompletedToday ? 'Completed Today ✓' : 'Mark as Done'}
            </ThemedText>
          </Pressable>

          <ThemedView
            type="backgroundElement"
            style={[styles.card, { borderColor: theme.border }]}>
            <ThemedText type="smallBold">Completion History</ThemedText>
            {recentDates.length === 0 ? (
              <ThemedText type="small" themeColor="textSecondary">
                No completions recorded yet.
              </ThemedText>
            ) : (
              <View style={styles.historyChips}>
                {recentDates.map((date) => (
                  <View
                    key={date}
                    style={[
                      styles.historyChip,
                      { backgroundColor: theme.card, borderColor: theme.border },
                    ]}>
                    <ThemedText type="code">{date}</ThemedText>
                  </View>
                ))}
              </View>
            )}
          </ThemedView>

          <View style={styles.actionRow}>
            <Pressable
              onPress={() => router.push({ pathname: '/habit/form', params: { id: habit.id } })}
              style={({ pressed }) => [
                styles.secondaryButton,
                { borderColor: theme.border, backgroundColor: theme.card },
                pressed && styles.pressed,
              ]}>
              <ThemedText type="smallBold">Edit Habit</ThemedText>
            </Pressable>

            <Pressable
              onPress={() => void confirmAndDelete()}
              style={({ pressed }) => [
                styles.dangerButton,
                { borderColor: theme.danger },
                pressed && styles.pressed,
              ]}>
              <ThemedText type="smallBold" style={{ color: theme.danger }}>
                Delete
              </ThemedText>
            </Pressable>
          </View>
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
  centerContainer: {
    flex: 1,
    padding: Spacing.four,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    flex: 1,
    width: '100%',
  },
  scrollContent: {
    padding: Spacing.four,
    paddingBottom: Spacing.six,
    gap: Spacing.four,
  },
  heroCard: {
    width: '100%',
    padding: Spacing.four,
    borderRadius: Spacing.three,
    borderWidth: 1,
    alignItems: 'center',
    gap: Spacing.three,
  },
  heroEmojiBadge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroEmoji: {
    fontSize: 38,
    lineHeight: 46,
  },
  heroTitle: {
    textAlign: 'center',
  },
  streakPill: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one + 2,
    borderRadius: Spacing.three,
  },
  card: {
    width: '100%',
    padding: Spacing.four,
    borderRadius: Spacing.three,
    borderWidth: 1,
    gap: Spacing.three,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: Spacing.three,
  },
  metaLabel: {
    flexShrink: 0,
  },
  metaValue: {
    flex: 1,
    textAlign: 'right',
  },
  divider: {
    height: 1,
    width: '100%',
  },
  historyChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  historyChip: {
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    borderRadius: Spacing.two,
    borderWidth: 1,
  },
  primaryButton: {
    minHeight: 48,
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.four,
    borderRadius: Spacing.two,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: '#FFFFFF',
  },
  actionRow: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  secondaryButton: {
    flex: 1,
    minHeight: 48,
    paddingVertical: Spacing.three,
    borderRadius: Spacing.two,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dangerButton: {
    flex: 1,
    minHeight: 48,
    paddingVertical: Spacing.three,
    borderRadius: Spacing.two,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.75,
  },
});
