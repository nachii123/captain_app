import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import 'react-native-reanimated';

import { AppThemeProvider, useTheme } from '@/lib/theme';
import { initNotifications } from '@/lib/notifications';
import { initAuth } from '@/lib/auth';

export const unstable_settings = {
  anchor: '(tabs)',
};

function InnerLayout() {
  const { isDark, colors } = useTheme();
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    initAuth().then(() => setAuthReady(true));
  }, []);

  // ─── System-level background fix ───────────────────────────────────────────
  // Sets the Android root window background at the OS level.
  // React Navigation's ThemeProvider and contentStyle only cover the React
  // layer — the OS window background (white by default) still shows through
  // for one frame during screen transitions. This call eliminates that gap.
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(colors.bg);
  }, [colors.bg]);

  useEffect(() => {
    initNotifications();
  }, []);

  if (!authReady) {
    return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  }

  const navTheme = isDark
    ? { ...DarkTheme,    colors: { ...DarkTheme.colors,    background: colors.bg, card: colors.bg, border: colors.divider } }
    : { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: colors.bg, card: colors.bg, border: colors.divider } };

  const cardStyle = { backgroundColor: colors.bg };
  const animation = 'slide_from_right' as const;

  return (
    // Root View provides an immediate paint of the correct background color
    // on both iOS and Android before any navigator renders, eliminating the
    // white-frame flash during the slide-back animation.
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ThemeProvider value={navTheme}>
        <Stack screenOptions={{
          headerShown: false,
          contentStyle: cardStyle,
          gestureEnabled: true,
          fullScreenGestureEnabled: true,
          // Keeps the previous screen (Home/Tabs) attached to the view
          // hierarchy while a stack screen is open. Without this, Android
          // detaches the previous screen and must re-render it on back,
          // adding another frame of white.
          detachPreviousScreen: false,
        }}>
          <Stack.Screen name="(tabs)"           options={{ headerShown: false, contentStyle: cardStyle }} />
          <Stack.Screen name="menu"             options={{ headerShown: false, animation, contentStyle: cardStyle, gestureEnabled: true }} />
          <Stack.Screen name="customer-details" options={{ headerShown: false, animation, contentStyle: cardStyle, gestureEnabled: true }} />
          <Stack.Screen name="new-session"      options={{ headerShown: false, animation: 'slide_from_bottom', contentStyle: cardStyle, gestureEnabled: true }} />
          <Stack.Screen name="menu-details"     options={{ headerShown: false, animation, contentStyle: cardStyle, gestureEnabled: true }} />
          <Stack.Screen name="modal"            options={{ presentation: 'modal', title: 'Modal', contentStyle: cardStyle }} />
        </Stack>
        <StatusBar style={isDark ? 'light' : 'dark'} backgroundColor={colors.bg} />
      </ThemeProvider>
    </View>
  );
}

export default function RootLayout() {
  return (
    <AppThemeProvider>
      <InnerLayout />
    </AppThemeProvider>
  );
}
