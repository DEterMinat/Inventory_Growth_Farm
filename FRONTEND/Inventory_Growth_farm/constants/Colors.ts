/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

const tintColorLight = '#3B82F6';
const tintColorDark = '#60A5FA';

export const Colors = {
  light: {
    text: '#1F2937',
    background: '#FFFFFF',
    tint: tintColorLight,
    icon: '#6B7280',
    tabIconDefault: '#9CA3AF',
    tabIconSelected: tintColorLight,
    // Modern inventory colors
    primary: '#3B82F6',
    secondary: '#10B981',
    success: '#059669',
    warning: '#F59E0B',
    error: '#EF4444',
    surface: '#F8FAFC',
    border: '#E5E7EB',
    muted: '#6B7280',
  },
  dark: {
    text: '#F9FAFB',
    background: '#111827',
    tint: tintColorDark,
    icon: '#9CA3AF',
    tabIconDefault: '#6B7280',
    tabIconSelected: tintColorDark,
    // Modern inventory colors
    primary: '#60A5FA',
    secondary: '#34D399',
    success: '#10B981',
    warning: '#FBBF24',
    error: '#F87171',
    surface: '#1F2937',
    border: '#374151',
    muted: '#9CA3AF',
  },
};
