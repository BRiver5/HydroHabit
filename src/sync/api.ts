import {
  getUnsyncedEntries,
  markSynced,
  purgeSyncedDeletions,
} from '../db/entries';

// Optional, best-effort backup/sync. The whole app works with zero network
// connectivity; this module only pushes local changes when a backend URL is
// configured and reachable. Any failure is swallowed so logging/viewing never
// blocks on the network.
//
// Point the app at a running backend by setting EXPO_PUBLIC_API_URL, e.g.
//   EXPO_PUBLIC_API_URL=http://192.168.1.20:8000
// When unset, sync is simply disabled.

const API_BASE = (process.env.EXPO_PUBLIC_API_URL ?? '').replace(/\/$/, '');

export function isSyncEnabled(): boolean {
  return API_BASE.length > 0;
}

const TIMEOUT_MS = 6000;

async function request(
  path: string,
  init: RequestInit
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return await fetch(`${API_BASE}${path}`, {
      ...init,
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json', ...(init.headers ?? {}) },
    });
  } finally {
    clearTimeout(timer);
  }
}

let inFlight = false;

/** Push all locally unsynced creations and deletions. No-op if disabled. */
export async function syncNow(deviceUuid: string): Promise<void> {
  if (!isSyncEnabled() || inFlight) return;
  inFlight = true;
  try {
    const pending = await getUnsyncedEntries();
    for (const e of pending) {
      if (e.deleted) {
        const res = await request(
          `/devices/${deviceUuid}/entries/${e.entryUuid}`,
          { method: 'DELETE' }
        );
        if (res.ok || res.status === 404) await markSynced(e.entryUuid);
      } else {
        const res = await request(`/devices/${deviceUuid}/entries`, {
          method: 'POST',
          body: JSON.stringify({
            entry_uuid: e.entryUuid,
            amount_ml: e.amountMl,
            logged_at: e.loggedAt,
          }),
        });
        if (res.ok) await markSynced(e.entryUuid);
      }
    }
    await purgeSyncedDeletions();
  } finally {
    inFlight = false;
  }
}

/** Push the current settings snapshot. No-op if disabled. */
export async function syncSettings(
  deviceUuid: string,
  body: Record<string, unknown>
): Promise<void> {
  if (!isSyncEnabled()) return;
  try {
    await request(`/devices/${deviceUuid}/settings`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  } catch {
    // best-effort
  }
}
