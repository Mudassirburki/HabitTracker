import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { Habit } from '@/types';
import { formatFrequencySummary, formatReminderTime } from '@/utils';

interface HabitCardProps {
  habit: Habit;
  isCompletedToday: boolean;
  isScheduledToday: boolean;
  onComplete: (id: string) => void;
}

export function HabitCard({
  habit,
  isCompletedToday,
  isScheduledToday,
  onComplete,
}: HabitCardProps) {
  const theme = useTheme();
  const reminderLabel = formatReminderTime(habit.frequency.hour, habit.frequency.minute);
  const frequencyLabel = formatFrequencySummary(habit.frequency);
  const streakLabel = `${habit.streak} ${habit.streak === 1 ? 'day' : 'days'}`;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.card,
          borderColor: isCompletedToday ? theme.success : theme.border,
        },
      ]}>
      <Pressable
        onPress={() => router.push({ pathname: '/habit/[id]', params: { id: habit.id } })}
        style={({ pressed }) => [styles.mainRow, pressed && styles.pressed]}>
        <View
          style={[
            styles.emojiBadge,
            {
              backgroundColor: isCompletedToday ? theme.successMuted : theme.backgroundElement,
            },
          ]}>
          <ThemedText style={styles.emoji}>{habit.emoji}</ThemedText>
        </View>

        <View style={styles.info}>
          <ThemedText type="default" style={styles.habitName} numberOfLines={1}>
            {habit.name}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary" numberOfLines={1}>
            {reminderLabel} · {frequencyLabel}
          </ThemedText>
        </View>

        <View
          style={[
            styles.streakBadge,
            {
              backgroundColor: habit.streak > 0 ? theme.primaryMuted : theme.backgroundElement,
            },
          ]}>
          <ThemedText
            type="smallBold"
            style={{
              color: habit.streak > 0 ? theme.primary : theme.textSecondary,
            }}>
            🔥 {streakLabel}
          </ThemedText>
        </View>
      </Pressable>

      <View style={[styles.footer, { borderTopColor: theme.border }]}>
        <View
          style={[
            styles.statusPill,
            {
              backgroundColor: isCompletedToday
                ? theme.successMuted
                : theme.backgroundElement,
            },
          ]}>
          <ThemedText
            type="smallBold"
            style={{
              color: isCompletedToday
                ? theme.success
                : isScheduledToday
                  ? theme.textSecondary
                  : theme.warning,
            }}>
            {isCompletedToday
              ? 'Completed'
              : isScheduledToday
                ? 'Pending today'
                : 'Off today'}
          </ThemedText>
        </View>

        <Pressable
          disabled={isCompletedToday}
          onPress={() => onComplete(habit.id)}
          style={({ pressed }) => [
            styles.doneButton,
            {
              backgroundColor: isCompletedToday ? theme.successMuted : theme.primary,
            },
            pressed && !isCompletedToday && styles.pressed,
          ]}>
          <ThemedText
            type="smallBold"
            style={{
              color: isCompletedToday ? theme.success : '#FFFFFF',
            }}>
            {isCompletedToday ? 'Done ✓' : 'Mark as Done'}
          </ThemedText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Spacing.three,
    borderWidth: 1,
    overflow: 'hidden',
    elevation: 1,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    gap: Spacing.three,
  },
  emojiBadge: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 22,
    lineHeight: 28,
  },
  info: {
    flex: 1,
    gap: 3,
  },
  habitName: {
    fontWeight: '600',
  },
  streakBadge: {
    paddingHorizontal: Spacing.two + 2,
    paddingVertical: Spacing.one + 1,
    borderRadius: Spacing.two,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two + 2,
    borderTopWidth: 1,
  },
  statusPill: {
    paddingHorizontal: Spacing.two + 2,
    paddingVertical: Spacing.one,
    borderRadius: Spacing.two,
  },
  doneButton: {
    minHeight: 36,
    minWidth: 112,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one + 2,
    borderRadius: Spacing.two,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.75,
  },
});
