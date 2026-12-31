import { router } from 'expo-router';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { HabitCard } from '@/components/habit-card';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useHabits } from '@/hooks/use-habits';
import { useTheme } from '@/hooks/use-theme';
import { formatDisplayDate, isHabitScheduledOnDate, toLocalDateKey } from '@/utils';

export default function HabitsScreen() {
  const theme = useTheme();
  const { habits, loading, error, completeHabit, refreshHabits } = useHabits();

  const todayKey = toLocalDateKey();
  const todayLabel = formatDisplayDate();

  const scheduledToday = habits.filter((habit) =>
    isHabitScheduledOnDate(habit.frequency, todayKey),
  );
  const otherHabits = habits.filter(
    (habit) => !isHabitScheduledOnDate(habit.frequency, todayKey),
  );

  const completedTodayCount = scheduledToday.filter((habit) =>
    habit.completedDates.includes(todayKey),
  ).length;
  const totalTodayCount = scheduledToday.length;
  const progressRatio = totalTodayCount > 0 ? completedTodayCount / totalTodayCount : 0;

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={loading}
              onRefresh={() => void refreshHabits()}
              tintColor={theme.primary}
            />
          }>
          <View style={styles.header}>
            <View style={styles.headerTitles}>
              <ThemedText type="small" themeColor="textSecondary">
                {todayLabel}
              </ThemedText>
              <ThemedText type="title">Habits</ThemedText>
            </View>

            <Pressable
              onPress={() => router.push('/habit/form')}
              style={({ pressed }) => [
                styles.addButton,
                { backgroundColor: theme.primary },
                pressed && styles.pressed,
              ]}>
              <ThemedText style={styles.addButtonText}>+ Add Habit</ThemedText>
            </Pressable>
          </View>

          <ThemedView
            type="backgroundElement"
            style={[styles.summaryCard, { borderColor: theme.border }]}>
            <View style={styles.summaryRow}>
              <ThemedText type="smallBold">Today&apos;s Progress</ThemedText>
              <ThemedText type="smallBold" style={{ color: theme.primary }}>
                {completedTodayCount} / {totalTodayCount} completed
              </ThemedText>
            </View>
            <View style={[styles.progressTrack, { backgroundColor: theme.backgroundSelected }]}>
              <View
                style={[
                  styles.progressFill,
                  {
                    backgroundColor:
                      totalTodayCount > 0 && completedTodayCount === totalTodayCount
                        ? theme.success
                        : theme.primary,
                    width: `${Math.round(progressRatio * 100)}%`,
                  },
                ]}
              />
            </View>
          </ThemedView>

          {error ? (
            <ThemedView
              type="backgroundElement"
              style={[styles.stateCard, { borderColor: theme.danger }]}>
              <ThemedText type="smallBold" style={{ color: theme.danger }}>
                Something went wrong
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {error}
              </ThemedText>
              <Pressable
                onPress={() => void refreshHabits()}
                style={({ pressed }) => [
                  styles.retryButton,
                  { borderColor: theme.border, backgroundColor: theme.card },
                  pressed && styles.pressed,
                ]}>
                <ThemedText type="smallBold">Retry</ThemedText>
              </Pressable>
            </ThemedView>
          ) : null}

          {loading ? (
            <View style={styles.loadingState}>
              <ActivityIndicator size="large" color={theme.primary} />
              <ThemedText type="small" themeColor="textSecondary">
                Loading your habits...
              </ThemedText>
            </View>
          ) : habits.length === 0 ? (
            <ThemedView
              type="backgroundElement"
              style={[styles.stateCard, { borderColor: theme.border }]}>
              <ThemedText style={styles.emptyEmoji}>🌱</ThemedText>
              <ThemedText type="subtitle">No habits yet</ThemedText>
              <ThemedText type="small" themeColor="textSecondary" style={styles.emptyText}>
                Start building consistency by creating your first daily or weekly habit.
              </ThemedText>
              <Pressable
                onPress={() => router.push('/habit/form')}
                style={({ pressed }) => [
                  styles.addButton,
                  { backgroundColor: theme.primary },
                  pressed && styles.pressed,
                ]}>
                <ThemedText style={styles.addButtonText}>Create First Habit</ThemedText>
              </Pressable>
            </ThemedView>
          ) : (
            <>
              <View style={styles.section}>
                <ThemedText type="smallBold" themeColor="textSecondary">
                  SCHEDULED FOR TODAY ({scheduledToday.length})
                </ThemedText>

                {scheduledToday.length === 0 ? (
                  <ThemedView
                    type="backgroundElement"
                    style={[styles.stateCard, { borderColor: theme.border }]}>
                    <ThemedText type="small" themeColor="textSecondary">
                      No habits scheduled for today.
                    </ThemedText>
                  </ThemedView>
                ) : (
                  scheduledToday.map((habit) => (
                    <HabitCard
                      key={habit.id}
                      habit={habit}
                      isCompletedToday={habit.completedDates.includes(todayKey)}
                      isScheduledToday
                      onComplete={(id) => void completeHabit(id)}
                    />
                  ))
                )}
              </View>

              {otherHabits.length > 0 ? (
                <View style={styles.section}>
                  <ThemedText type="smallBold" themeColor="textSecondary">
                    OTHER WEEKLY HABITS ({otherHabits.length})
                  </ThemedText>
                  {otherHabits.map((habit) => (
                    <HabitCard
                      key={habit.id}
                      habit={habit}
                      isCompletedToday={habit.completedDates.includes(todayKey)}
                      isScheduledToday={false}
                      onComplete={(id) => void completeHabit(id)}
                    />
                  ))}
                </View>
              ) : null}
            </>
          )}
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  headerTitles: {
    flex: 1,
    gap: 2,
  },
  addButton: {
    flexShrink: 0,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two + 2,
    borderRadius: Spacing.three,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  summaryCard: {
    padding: Spacing.three,
    borderRadius: Spacing.three,
    borderWidth: 1,
    gap: Spacing.two,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  section: {
    gap: Spacing.three,
  },
  loadingState: {
    paddingVertical: Spacing.six,
    alignItems: 'center',
    gap: Spacing.three,
  },
  stateCard: {
    padding: Spacing.four,
    borderRadius: Spacing.three,
    borderWidth: 1,
    alignItems: 'center',
    gap: Spacing.two,
  },
  emptyEmoji: {
    fontSize: 36,
  },
  emptyText: {
    textAlign: 'center',
  },
  retryButton: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.two,
    borderWidth: 1,
  },
  pressed: {
    opacity: 0.75,
  },
});
