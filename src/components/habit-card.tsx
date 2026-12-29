import { Link } from 'expo-router';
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

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.card,
          borderColor: isCompletedToday ? theme.success : theme.border,
        },
      ]}>
      <Link href={{ pathname: '/habit/[id]', params: { id: habit.id } }} asChild>
        <Pressable style={({ pressed }) => [styles.mainRow, pressed && styles.pressed]}>
          <View
            style={[
              styles.emojiBadge,
              {
                backgroundColor: isCompletedToday
                  ? theme.successMuted
                  : theme.backgroundElement,
              },
            ]}>
            <ThemedText style={styles.emoji}>{habit.emoji}</ThemedText>
          </View>

          <View style={styles.info}>
            <ThemedText type="smallBold" numberOfLines={1}>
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
                backgroundColor:
                  habit.streak > 0 ? theme.primaryMuted : theme.backgroundElement,
              },
            ]}>
            <ThemedText
              type="smallBold"
              style={{
                color: habit.streak > 0 ? theme.primary : theme.textSecondary,
              }}>
              🔥 {habit.streak}
            </ThemedText>
          </View>
        </Pressable>
      </Link>

      <View style={[styles.footer, { borderTopColor: theme.border }]}>
        <ThemedText
          type="small"
          style={{
            color: isCompletedToday
              ? theme.success
              : isScheduledToday
                ? theme.textSecondary
                : theme.warning,
          }}>
          {isCompletedToday
            ? 'Completed today'
            : isScheduledToday
              ? 'Pending today'
              : 'Not scheduled today'}
        </ThemedText>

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
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.three,
    gap: Spacing.three,
  },
  emojiBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 22,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  streakBadge: {
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    borderRadius: Spacing.two,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderTopWidth: 1,
  },
  doneButton: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one + 2,
    borderRadius: Spacing.two,
  },
  pressed: {
    opacity: 0.75,
  },
});
