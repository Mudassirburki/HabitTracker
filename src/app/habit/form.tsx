import { Stack, router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export default function HabitFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const isEditing = Boolean(id);
  const theme = useTheme();

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen options={{ title: isEditing ? 'Edit Habit' : 'New Habit' }} />
      <ThemedView
        type="backgroundElement"
        style={[styles.card, { borderColor: theme.border }]}>
        <ThemedText type="subtitle">{isEditing ? 'Edit Habit' : 'Create Habit'}</ThemedText>
        <ThemedText themeColor="textSecondary">
          {isEditing
            ? `Editing habit id: ${id}. Form fields and persistence will be implemented in Phase 2.`
            : 'Habit form fields (title, emoji, frequency, reminder time) will be implemented in Phase 2.'}
        </ThemedText>

        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [
            styles.button,
            { borderColor: theme.border, backgroundColor: theme.card },
            pressed && styles.pressed,
          ]}>
          <ThemedText type="smallBold">Close</ThemedText>
        </Pressable>
      </ThemedView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: Spacing.four,
    alignItems: 'center',
  },
  card: {
    width: '100%',
    maxWidth: MaxContentWidth,
    padding: Spacing.four,
    borderRadius: Spacing.three,
    borderWidth: 1,
    gap: Spacing.three,
  },
  button: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.two,
    borderWidth: 1,
  },
  pressed: {
    opacity: 0.75,
  },
});
