import * as SQLite from 'expo-sqlite';

// Single shared connection. expo-sqlite's async API is used everywhere so the
// UI thread is never blocked by storage work.
let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

const DB_NAME = 'hydrohabit.db';

async function migrate(db: SQLite.SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA journal_mode = WAL;');
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS water_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      entry_uuid TEXT NOT NULL UNIQUE,
      amount_ml INTEGER NOT NULL,
      logged_at TEXT NOT NULL,
      day_key TEXT NOT NULL,
      synced INTEGER NOT NULL DEFAULT 0,
      deleted INTEGER NOT NULL DEFAULT 0
    );
  `);
  await db.execAsync(
    'CREATE INDEX IF NOT EXISTS idx_entries_day ON water_entries (day_key);'
  );
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      device_uuid TEXT NOT NULL,
      daily_goal_ml INTEGER NOT NULL,
      theme_color TEXT NOT NULL,
      container_type TEXT NOT NULL,
      units TEXT NOT NULL,
      reminders_enabled INTEGER NOT NULL,
      reminder_interval_hours INTEGER NOT NULL,
      reminder_start_minutes INTEGER NOT NULL,
      reminder_end_minutes INTEGER NOT NULL,
      preset_volumes TEXT NOT NULL
    );
  `);
}

export async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await SQLite.openDatabaseAsync(DB_NAME);
      await migrate(db);
      return db;
    })();
  }
  return dbPromise;
}
