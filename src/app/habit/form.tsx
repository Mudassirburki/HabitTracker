import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useHabits } from '@/hooks/use-habits';
import { useTheme } from '@/hooks/use-theme';
import type { Habit, HabitFormInput, HabitFrequency, Weekday } from '@/types';
import { WEEKDAY_LABELS, formatReminderTime, validateHabitInput } from '@/utils';

const EMOJI_OPTIONS = ['💧', '🏃', '📚', '🧘', '💪', '🥗', '✍️', '😴', '🎯', '🧹', '💻', '☀️'];

interface HabitFormContentProps {
  initialHabit?: Habit;
  onSubmit: (payload: HabitFormInput) => Promise<void>;
}

function navigateBackSafely() {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace('/');
  }
}

function HabitFormContent({ initialHabit, onSubmit }: HabitFormContentProps) {
  const isEditing = Boolean(initialHabit);
  const theme = useTheme();

  const [name, setName] = useState(initialHabit?.name ?? '');
  const [emoji, setEmoji] = useState(initialHabit?.emoji ?? EMOJI_OPTIONS[0]);
  const [kind, setKind] = useState<'daily' | 'weekly'>(initialHabit?.frequency.kind ?? 'daily');
  const [weekdays, setWeekdays] = useState<Weekday[]>(
    initialHabit?.frequency.kind === 'weekly' ? initialHabit.frequency.weekdays : [1, 3, 5],
  );
  const [hour, setHour] = useState(initialHabit?.frequency.hour ?? 9);
  const [minute, setMinute] = useState(initialHabit?.frequency.minute ?? 0);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function toggleWeekday(day: Weekday) {
    setFormError(null);
    setWeekdays((prev) =>
      prev.includes(day) ? prev.filter((item) => item !== day) : [...prev, day].sort((a, b) => a - b),
    );
  }

  function stepHour(delta: number) {
    setHour((prev) => (prev + delta + 24) % 24);
  }

  function stepMinute(delta: number) {
    setMinute((prev) => (prev + delta + 60) % 60);
  }

  async function handleSave() {
    if (submitting) {
      return;
    }

    const frequency: HabitFrequency =
      kind === 'daily'
        ? { kind: 'daily', hour, minute }
        : { kind: 'weekly', weekdays, hour, minute };

    const payload: HabitFormInput = {
      name,
      emoji,
      frequency,
    };

    const validationError = validateHabitInput(payload);
    if (validationError) {
      setFormError(validationError);
      return;
    }

    setFormError(null);
    setSubmitting(true);
    try {
      await onSubmit(payload);
      navigateBackSafely();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save habit.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.keyboardAvoid}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <SafeAreaView style={styles.safeArea} edges={['bottom']}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={styles.section}>
            <ThemedText type="smallBold">Habit Name</ThemedText>
            <TextInput
              value={name}
              onChangeText={(text) => {
                setName(text);
                if (formError) {
                  setFormError(null);
                }
              }}
              placeholder="e.g., Drink 2L of water"
              placeholderTextColor={theme.textSecondary}
              maxLength={60}
              returnKeyType="done"
              style={[
                styles.input,
                {
                  color: theme.text,
                  backgroundColor: theme.backgroundElement,
                  borderColor: formError && !name.trim() ? theme.danger : theme.border,
                },
              ]}
            />
          </View>

          <View style={styles.section}>
            <ThemedText type="smallBold">Emoji</ThemedText>
            <View style={styles.emojiGrid}>
              {EMOJI_OPTIONS.map((option) => {
                const selected = emoji === option;
                return (
                  <Pressable
                    key={option}
                    onPress={() => setEmoji(option)}
                    style={({ pressed }) => [
                      styles.emojiItem,
                      {
                        backgroundColor: selected ? theme.primaryMuted : theme.backgroundElement,
                        borderColor: selected ? theme.primary : theme.border,
                      },
                      pressed && styles.pressed,
                    ]}>
                    <ThemedText style={styles.emojiText}>{option}</ThemedText>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.section}>
            <ThemedText type="smallBold">Frequency</ThemedText>
            <View style={styles.segmentedRow}>
              {(['daily', 'weekly'] as const).map((option) => {
                const active = kind === option;
                return (
                  <Pressable
                    key={option}
                    onPress={() => {
                      setKind(option);
                      setFormError(null);
                    }}
                    style={({ pressed }) => [
                      styles.segmentButton,
                      {
                        backgroundColor: active ? theme.primary : theme.backgroundElement,
                        borderColor: active ? theme.primary : theme.border,
                      },
                      pressed && styles.pressed,
                    ]}>
                    <ThemedText
                      type="smallBold"
                      style={{ color: active ? '#FFFFFF' : theme.text }}>
                      {option === 'daily' ? 'Daily' : 'Weekly'}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {kind === 'weekly' ? (
            <View style={styles.section}>
              <ThemedText type="smallBold">Select Weekdays</ThemedText>
              <View style={styles.weekdayRow}>
                {WEEKDAY_LABELS.map((day) => {
                  const selected = weekdays.includes(day.value);
                  return (
                    <Pressable
                      key={day.value}
                      onPress={() => toggleWeekday(day.value)}
                      style={({ pressed }) => [
                        styles.weekdayChip,
                        {
                          backgroundColor: selected ? theme.primary : theme.backgroundElement,
                          borderColor: selected ? theme.primary : theme.border,
                        },
                        pressed && styles.pressed,
                      ]}>
                      <ThemedText
                        type="smallBold"
                        style={{ color: selected ? '#FFFFFF' : theme.text }}>
                        {day.short}
                      </ThemedText>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ) : null}

          <View style={styles.section}>
            <ThemedText type="smallBold">Reminder Time</ThemedText>
            <ThemedView
              type="backgroundElement"
              style={[styles.timeCard, { borderColor: theme.border }]}>
              <ThemedText type="subtitle">{formatReminderTime(hour, minute)}</ThemedText>

              <View style={styles.timeControls}>
                <View style={styles.stepperGroup}>
                  <ThemedText type="small" themeColor="textSecondary">
                    Hour
                  </ThemedText>
                  <View style={styles.stepperButtons}>
                    <Pressable
                      onPress={() => stepHour(-1)}
                      style={[
                        styles.stepBtn,
                        { borderColor: theme.border, backgroundColor: theme.card },
                      ]}>
                      <ThemedText type="smallBold">-</ThemedText>
                    </Pressable>
                    <ThemedText type="smallBold" style={styles.stepValue}>
                      {String(hour).padStart(2, '0')}
                    </ThemedText>
                    <Pressable
                      onPress={() => stepHour(1)}
                      style={[
                        styles.stepBtn,
                        { borderColor: theme.border, backgroundColor: theme.card },
                      ]}>
                      <ThemedText type="smallBold">+</ThemedText>
                    </Pressable>
                  </View>
                </View>

                <View style={styles.stepperGroup}>
                  <ThemedText type="small" themeColor="textSecondary">
                    Minute
                  </ThemedText>
                  <View style={styles.stepperButtons}>
                    <Pressable
                      onPress={() => stepMinute(-5)}
                      style={[
                        styles.stepBtn,
                        { borderColor: theme.border, backgroundColor: theme.card },
                      ]}>
                      <ThemedText type="smallBold">-</ThemedText>
                    </Pressable>
                    <ThemedText type="smallBold" style={styles.stepValue}>
                      {String(minute).padStart(2, '0')}
                    </ThemedText>
                    <Pressable
                      onPress={() => stepMinute(5)}
                      style={[
                        styles.stepBtn,
                        { borderColor: theme.border, backgroundColor: theme.card },
                      ]}>
                      <ThemedText type="smallBold">+</ThemedText>
                    </Pressable>
                  </View>
                </View>
              </View>
            </ThemedView>
          </View>

          {formError ? (
            <ThemedView
              type="backgroundElement"
              style={[styles.errorBanner, { borderColor: theme.danger }]}>
              <ThemedText type="smallBold" style={{ color: theme.danger }}>
                {formError}
              </ThemedText>
            </ThemedView>
          ) : null}

          <View style={styles.actions}>
            <Pressable
              disabled={submitting}
              onPress={navigateBackSafely}
              style={({ pressed }) => [
                styles.secondaryButton,
                { borderColor: theme.border, backgroundColor: theme.card },
                pressed && styles.pressed,
              ]}>
              <ThemedText type="smallBold">Cancel</ThemedText>
            </Pressable>

            <Pressable
              disabled={submitting}
              onPress={() => void handleSave()}
              style={({ pressed }) => [
                styles.primaryButton,
                { backgroundColor: theme.primary, opacity: submitting ? 0.7 : 1 },
                pressed && !submitting && styles.pressed,
              ]}>
              {submitting ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <ThemedText type="smallBold" style={styles.primaryButtonText}>
                  {isEditing ? 'Save Changes' : 'Create Habit'}
                </ThemedText>
              )}
            </Pressable>
          </View>
        </ScrollView>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

export default function HabitFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const isEditing = Boolean(id);
  const theme = useTheme();
  const { habits, loading, createHabit, updateHabit } = useHabits();

  const existingHabit = isEditing ? habits.find((item) => item.id === id) : undefined;

  if (isEditing && loading) {
    return (
      <ThemedView style={styles.centerContainer}>
        <Stack.Screen options={{ title: 'Edit Habit' }} />
        <ActivityIndicator size="large" color={theme.primary} />
      </ThemedView>
    );
  }

  if (isEditing && !loading && !existingHabit) {
    return (
      <ThemedView style={styles.centerContainer}>
        <Stack.Screen options={{ title: 'Habit Not Found' }} />
        <ThemedView
          type="backgroundElement"
          style={[styles.errorCard, { borderColor: theme.danger }]}>
          <ThemedText type="subtitle">Habit not found</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            The requested habit could not be loaded for editing.
          </ThemedText>
          <Pressable
            onPress={navigateBackSafely}
            style={({ pressed }) => [
              styles.secondaryButton,
              { borderColor: theme.border, backgroundColor: theme.card },
              pressed && styles.pressed,
            ]}>
            <ThemedText type="smallBold">Go Back</ThemedText>
          </Pressable>
        </ThemedView>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen options={{ title: isEditing ? 'Edit Habit' : 'New Habit' }} />
      <HabitFormContent
        key={existingHabit?.id ?? 'new'}
        initialHabit={existingHabit}
        onSubmit={async (payload) => {
          if (isEditing && id) {
            await updateHabit(id, payload);
          } else {
            await createHabit(payload);
          }
        }}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
  },
  keyboardAvoid: {
    flex: 1,
    width: '100%',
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
  section: {
    gap: Spacing.two,
  },
  input: {
    borderWidth: 1,
    borderRadius: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    fontSize: 16,
  },
  emojiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  emojiItem: {
    width: 48,
    height: 48,
    borderRadius: Spacing.two,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiText: {
    fontSize: 22,
  },
  segmentedRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  segmentButton: {
    flex: 1,
    paddingVertical: Spacing.two + 2,
    borderRadius: Spacing.two,
    borderWidth: 1,
    alignItems: 'center',
  },
  weekdayRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  weekdayChip: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.two,
    borderWidth: 1,
  },
  timeCard: {
    padding: Spacing.three,
    borderRadius: Spacing.three,
    borderWidth: 1,
    gap: Spacing.three,
  },
  timeControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  stepperGroup: {
    flex: 1,
    gap: Spacing.one,
  },
  stepperButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  stepBtn: {
    width: 36,
    height: 36,
    borderRadius: Spacing.two,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepValue: {
    minWidth: 28,
    textAlign: 'center',
  },
  errorBanner: {
    padding: Spacing.three,
    borderRadius: Spacing.two,
    borderWidth: 1,
  },
  errorCard: {
    width: '100%',
    maxWidth: MaxContentWidth,
    padding: Spacing.four,
    borderRadius: Spacing.three,
    borderWidth: 1,
    gap: Spacing.three,
    alignItems: 'flex-start',
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.three,
    paddingTop: Spacing.two,
  },
  primaryButton: {
    flex: 1,
    minHeight: 46,
    paddingVertical: Spacing.three,
    borderRadius: Spacing.two,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: '#FFFFFF',
  },
  secondaryButton: {
    minHeight: 46,
    paddingHorizontal: Spacing.four,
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
