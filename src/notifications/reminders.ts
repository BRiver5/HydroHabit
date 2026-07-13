import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import type { AppSettings } from '../db/settings';

// Local, fully-offline reminder scheduling. One repeating DAILY trigger is
// created for each reminder time inside the [start, end] window, so reminders
// keep firing every day without any backend involvement.

const isWeb = Platform.OS === 'web';
const ANDROID_CHANNEL = 'reminders';

const MESSAGES = [
  'Time for some water 💧',
  'Stay hydrated — take a sip!',
  'A little water break?',
  'Your body called: it wants water.',
];

let handlerConfigured = false;

/** Configure the foreground handler + Android channel. Call once at startup. */
export async function configureNotifications(): Promise<void> {
  if (isWeb || handlerConfigured) return;
  handlerConfigured = true;

  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL, {
      name: 'Water reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
      lockscreenVisibility:
        Notifications.AndroidNotificationVisibility.PUBLIC,
    });
  }
}

/** Ask for permission; returns true if granted. */
export async function requestPermission(): Promise<boolean> {
  if (isWeb) return false;
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const req = await Notifications.requestPermissionsAsync();
  return req.granted;
}

/** Reminder times (minutes from midnight) for the configured window/interval. */
function reminderTimes(s: AppSettings): number[] {
  const times: number[] = [];
  const step = Math.max(1, s.reminderIntervalHours) * 60;
  let t = s.reminderStartMinutes;
  // Only fire strictly within the window; guard against an inverted window.
  if (s.reminderEndMinutes <= s.reminderStartMinutes) return times;
  while (t <= s.reminderEndMinutes) {
    times.push(t);
    t += step;
  }
  return times;
}

/**
 * Cancel every scheduled reminder and, if enabled, re-create them from the
 * current settings. Called whenever any reminder setting changes.
 */
export async function rescheduleReminders(s: AppSettings): Promise<void> {
  if (isWeb) return;
  await configureNotifications();
  await Notifications.cancelAllScheduledNotificationsAsync();

  if (!s.remindersEnabled) return;

  const granted = await requestPermission();
  if (!granted) return;

  const times = reminderTimes(s);
  for (let i = 0; i < times.length; i++) {
    const minutes = times[i];
    const hour = Math.floor(minutes / 60);
    const minute = minutes % 60;
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'HydroHabit',
        body: MESSAGES[i % MESSAGES.length],
        ...(Platform.OS === 'android'
          ? { channelId: ANDROID_CHANNEL }
          : {}),
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
      },
    });
  }
}
