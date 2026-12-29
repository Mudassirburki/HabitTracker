/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://unistyl.es/), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#11181C',
    background: '#FFFFFF',
    backgroundElement: '#F4F5F7',
    backgroundSelected: '#E6E8EC',
    textSecondary: '#60646C',
    card: '#FFFFFF',
    border: '#E2E4E9',
    primary: '#2563EB',
    primaryMuted: '#DBEAFE',
    success: '#16A34A',
    successMuted: '#DCFCE7',
    warning: '#D97706',
    danger: '#DC2626',
    tint: '#2563EB',
  },
  dark: {
    text: '#ECEDEE',
    background: '#0D0E10',
    backgroundElement: '#1B1D21',
    backgroundSelected: '#272A30',
    textSecondary: '#9BA1A6',
    card: '#16181C',
    border: '#2A2D34',
    primary: '#60A5FA',
    primaryMuted: '#1E3A5F',
    success: '#4ADE80',
    successMuted: '#14532D',
    warning: '#FBBF24',
    danger: '#F87171',
    tint: '#60A5FA',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
