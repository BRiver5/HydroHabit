import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider, useApp } from '../src/state/AppProvider';
import { ThemeProvider } from '../src/theme/ThemeProvider';
import {
  configureNotifications,
  rescheduleReminders,
} from '../src/notifications/reminders';

function ThemedApp() {
  const { settings } = useApp();

  // Make sure scheduled reminders reflect current settings on every cold start.
  useEffect(() => {
    if (settings.remindersEnabled) {
      rescheduleReminders(settings).catch(() => {});
    }
    // Only on mount — later changes are handled by updateSettings.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <ThemeProvider name={settings.themeColor}>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'fade',
          contentStyle: { backgroundColor: '#F5F8FC' },
        }}
      >
        <Stack.Screen name="(tabs)" />
      </Stack>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  useEffect(() => {
    configureNotifications().catch(() => {});
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AppProvider>
          <ThemedApp />
        </AppProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
