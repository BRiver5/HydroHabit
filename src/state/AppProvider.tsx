import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { ActivityIndicator, AppState, View } from 'react-native';
import {
  addEntry,
  deleteEntry,
  getEntriesForDay,
  type WaterEntry,
} from '../db/entries';
import {
  loadSettings,
  saveSettings,
  type AppSettings,
} from '../db/settings';
import { getDeviceUuid } from './device';
import { dayKey } from '../utils/date';
import { STATIC, THEMES, DEFAULT_THEME } from '../theme/themes';
import { rescheduleReminders } from '../notifications/reminders';
import { syncNow, syncSettings } from '../sync/api';

interface AppContextValue {
  ready: boolean;
  settings: AppSettings;
  todayEntries: WaterEntry[];
  todayTotalMl: number;
  /** Increments on every entry mutation so screens can recompute history. */
  dataVersion: number;
  addWater: (ml: number) => Promise<void>;
  removeEntry: (id: number) => Promise<void>;
  updateSettings: (patch: Partial<AppSettings>) => Promise<void>;
  refreshToday: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [todayEntries, setTodayEntries] = useState<WaterEntry[]>([]);
  const [dataVersion, setDataVersion] = useState(0);

  const refreshToday = useCallback(async () => {
    const entries = await getEntriesForDay(dayKey());
    setTodayEntries(entries);
  }, []);

  // First launch / cold start: device identity, settings, today's log.
  useEffect(() => {
    let mounted = true;
    (async () => {
      const uuid = await getDeviceUuid();
      const s = await loadSettings(uuid);
      const entries = await getEntriesForDay(dayKey());
      if (!mounted) return;
      setSettings(s);
      setTodayEntries(entries);
      setReady(true);
      // Best-effort background sync; never blocks the UI.
      syncNow(uuid).catch(() => {});
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // Refresh "today" when the app returns to the foreground (handles the day
  // rolling over while the app was backgrounded).
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        refreshToday().catch(() => {});
      }
    });
    return () => sub.remove();
  }, [refreshToday]);

  const addWater = useCallback(
    async (ml: number) => {
      if (!Number.isFinite(ml) || ml <= 0) return;
      await addEntry(ml);
      await refreshToday();
      setDataVersion((v) => v + 1);
      const uuid = settings?.deviceUuid;
      if (uuid) syncNow(uuid).catch(() => {});
    },
    [refreshToday, settings?.deviceUuid]
  );

  const removeEntry = useCallback(
    async (id: number) => {
      await deleteEntry(id);
      await refreshToday();
      setDataVersion((v) => v + 1);
      const uuid = settings?.deviceUuid;
      if (uuid) syncNow(uuid).catch(() => {});
    },
    [refreshToday, settings?.deviceUuid]
  );

  const updateSettings = useCallback(
    async (patch: Partial<AppSettings>) => {
      setSettings((prev) => {
        if (!prev) return prev;
        const next = { ...prev, ...patch };
        // Persist + side effects off the render path.
        saveSettings(next).catch(() => {});
        const reminderKeys: (keyof AppSettings)[] = [
          'remindersEnabled',
          'reminderIntervalHours',
          'reminderStartMinutes',
          'reminderEndMinutes',
        ];
        if (reminderKeys.some((k) => k in patch)) {
          rescheduleReminders(next).catch(() => {});
        }
        syncSettings(next.deviceUuid, {
          daily_goal_ml: next.dailyGoalMl,
          theme_color: next.themeColor,
          container_type: next.containerType,
          units: next.units,
          reminders_enabled: next.remindersEnabled,
          reminder_interval_hours: next.reminderIntervalHours,
          reminder_start_minutes: next.reminderStartMinutes,
          reminder_end_minutes: next.reminderEndMinutes,
        }).catch(() => {});
        return next;
      });
    },
    []
  );

  if (!ready || !settings) {
    // Brief branded loading state while the DB opens on cold start.
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: STATIC.background,
        }}
      >
        <ActivityIndicator size="large" color={THEMES[DEFAULT_THEME].primary} />
      </View>
    );
  }

  const todayTotalMl = todayEntries.reduce((sum, e) => sum + e.amountMl, 0);

  return (
    <AppContext.Provider
      value={{
        ready,
        settings,
        todayEntries,
        todayTotalMl,
        dataVersion,
        addWater,
        removeEntry,
        updateSettings,
        refreshToday,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
