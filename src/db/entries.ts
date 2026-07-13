import * as Crypto from 'expo-crypto';
import { getDb } from './database';
import { dayKey } from '../utils/date';

export interface WaterEntry {
  id: number;
  entryUuid: string;
  amountMl: number;
  loggedAt: string; // ISO timestamp
  dayKey: string;
  synced: boolean;
}

interface EntryRow {
  id: number;
  entry_uuid: string;
  amount_ml: number;
  logged_at: string;
  day_key: string;
  synced: number;
}

function mapRow(r: EntryRow): WaterEntry {
  return {
    id: r.id,
    entryUuid: r.entry_uuid,
    amountMl: r.amount_ml,
    loggedAt: r.logged_at,
    dayKey: r.day_key,
    synced: r.synced === 1,
  };
}

/** Insert a new water entry logged at the given time (defaults to now). */
export async function addEntry(
  amountMl: number,
  loggedAt: Date = new Date()
): Promise<WaterEntry> {
  const db = await getDb();
  const entry: WaterEntry = {
    id: 0,
    entryUuid: Crypto.randomUUID(),
    amountMl: Math.round(amountMl),
    loggedAt: loggedAt.toISOString(),
    dayKey: dayKey(loggedAt),
    synced: false,
  };
  const res = await db.runAsync(
    `INSERT INTO water_entries
       (entry_uuid, amount_ml, logged_at, day_key, synced, deleted)
     VALUES (?, ?, ?, ?, 0, 0)`,
    entry.entryUuid,
    entry.amountMl,
    entry.loggedAt,
    entry.dayKey
  );
  return { ...entry, id: res.lastInsertRowId };
}

/** Soft-delete an entry so the deletion can also be synced to the backend. */
export async function deleteEntry(id: number): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    'UPDATE water_entries SET deleted = 1, synced = 0 WHERE id = ?',
    id
  );
}

export async function getEntriesForDay(key: string): Promise<WaterEntry[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<EntryRow>(
    `SELECT id, entry_uuid, amount_ml, logged_at, day_key, synced
       FROM water_entries
      WHERE day_key = ? AND deleted = 0
      ORDER BY logged_at DESC`,
    key
  );
  return rows.map(mapRow);
}

export interface DayTotal {
  dayKey: string;
  totalMl: number;
}

/** Total ml per day for the inclusive [startKey, endKey] range. */
export async function getDailyTotals(
  startKey: string,
  endKey: string
): Promise<DayTotal[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ day_key: string; total: number }>(
    `SELECT day_key, SUM(amount_ml) AS total
       FROM water_entries
      WHERE deleted = 0 AND day_key BETWEEN ? AND ?
      GROUP BY day_key`,
    startKey,
    endKey
  );
  return rows.map((r) => ({ dayKey: r.day_key, totalMl: r.total }));
}

/** All entries never synced or pending deletion — used by best-effort sync. */
export async function getUnsyncedEntries(): Promise<
  Array<WaterEntry & { deleted: boolean }>
> {
  const db = await getDb();
  const rows = await db.getAllAsync<EntryRow & { deleted: number }>(
    `SELECT id, entry_uuid, amount_ml, logged_at, day_key, synced, deleted
       FROM water_entries
      WHERE synced = 0`
  );
  return rows.map((r) => ({ ...mapRow(r), deleted: r.deleted === 1 }));
}

export async function markSynced(entryUuid: string): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    'UPDATE water_entries SET synced = 1 WHERE entry_uuid = ?',
    entryUuid
  );
}

/** Hard-remove rows that were soft-deleted and have since been synced. */
export async function purgeSyncedDeletions(): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    'DELETE FROM water_entries WHERE deleted = 1 AND synced = 1'
  );
}
