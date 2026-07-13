import { getDb } from './database';
import type { ThemeName } from '../theme/themes';
import { DEFAULT_THEME } from '../theme/themes';
import type { ContainerType } from '../utils/containers';
import type { Units } from '../utils/units';

export interface AppSettings {
  deviceUuid: string;
  dailyGoalMl: number;
  themeColor: ThemeName;
  containerType: ContainerType;
  units: Units;
  remindersEnabled: boolean;
  reminderIntervalHours: number;
  reminderStartMinutes: number; // minutes from midnight
  reminderEndMinutes: number;
  presetVolumes: number[]; // quick-add presets, in ml
}

interface SettingsRow {
  device_uuid: string;
  daily_goal_ml: number;
  theme_color: string;
  container_type: string;
  units: string;
  reminders_enabled: number;
  reminder_interval_hours: number;
  reminder_start_minutes: number;
  reminder_end_minutes: number;
  preset_volumes: string;
}

export const DEFAULT_PRESETS = [100, 150, 200, 250, 300];

export function defaultSettings(deviceUuid: string): AppSettings {
  return {
    deviceUuid,
    dailyGoalMl: 2000,
    themeColor: DEFAULT_THEME,
    containerType: 'glass',
    units: 'ml',
    remindersEnabled: false,
    reminderIntervalHours: 2,
    reminderStartMinutes: 8 * 60, // 08:00
    reminderEndMinutes: 22 * 60, // 22:00
    presetVolumes: DEFAULT_PRESETS,
  };
}

function mapRow(r: SettingsRow): AppSettings {
  return {
    deviceUuid: r.device_uuid,
    dailyGoalMl: r.daily_goal_ml,
    themeColor: r.theme_color as ThemeName,
    containerType: r.container_type as ContainerType,
    units: r.units as Units,
    remindersEnabled: r.reminders_enabled === 1,
    reminderIntervalHours: r.reminder_interval_hours,
    reminderStartMinutes: r.reminder_start_minutes,
    reminderEndMinutes: r.reminder_end_minutes,
    presetVolumes: safeParsePresets(r.preset_volumes),
  };
}

function safeParsePresets(raw: string): number[] {
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.every((n) => typeof n === 'number')) {
      return parsed;
    }
  } catch {
    // fall through
  }
  return DEFAULT_PRESETS;
}

/** Load settings, creating the default row on first launch. */
export async function loadSettings(deviceUuid: string): Promise<AppSettings> {
  const db = await getDb();
  const row = await db.getFirstAsync<SettingsRow>(
    'SELECT * FROM settings WHERE id = 1'
  );
  if (row) return mapRow(row);

  const s = defaultSettings(deviceUuid);
  await db.runAsync(
    `INSERT INTO settings
       (id, device_uuid, daily_goal_ml, theme_color, container_type, units,
        reminders_enabled, reminder_interval_hours, reminder_start_minutes,
        reminder_end_minutes, preset_volumes)
     VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    s.deviceUuid,
    s.dailyGoalMl,
    s.themeColor,
    s.containerType,
    s.units,
    s.remindersEnabled ? 1 : 0,
    s.reminderIntervalHours,
    s.reminderStartMinutes,
    s.reminderEndMinutes,
    JSON.stringify(s.presetVolumes)
  );
  return s;
}

/** Persist the full settings row (id = 1). */
export async function saveSettings(s: AppSettings): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `UPDATE settings SET
       device_uuid = ?, daily_goal_ml = ?, theme_color = ?, container_type = ?,
       units = ?, reminders_enabled = ?, reminder_interval_hours = ?,
       reminder_start_minutes = ?, reminder_end_minutes = ?, preset_volumes = ?
     WHERE id = 1`,
    s.deviceUuid,
    s.dailyGoalMl,
    s.themeColor,
    s.containerType,
    s.units,
    s.remindersEnabled ? 1 : 0,
    s.reminderIntervalHours,
    s.reminderStartMinutes,
    s.reminderEndMinutes,
    JSON.stringify(s.presetVolumes)
  );
}
