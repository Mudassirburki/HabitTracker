import { Link, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export default function HabitDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const theme = useTheme();

  return (
    <ThemedView style={styles.container}>
      <ThemedView
        type="backgroundElement"
        style={[styles.card, { borderColor: theme.border }]}>
        <ThemedText type="subtitle">Habit Detail</ThemedText>
        <ThemedText themeColor="textSecondary">
          Route parameter id: <ThemedText type="code">{id ?? 'none'}</ThemedText>
        </ThemedText>
        <ThemedText themeColor="textSecondary">
          Full habit details, completion history, and notification deep-linking behavior will be
          implemented in Phases 2–4.
        </ThemedText>

        {id ? (
          <Link href={{ pathname: '/habit/form', params: { id } }} asChild>
            <Pressable
              style={({ pressed }) => [
                styles.button,
                { backgroundColor: theme.primary },
                pressed && styles.pressed,
              ]}>
              <ThemedText style={styles.buttonText}>Edit Habit</ThemedText>
            </Pressable>
          </Link>
        ) : null}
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
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.75,
  },
});
