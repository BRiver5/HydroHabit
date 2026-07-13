# HydroHabit — Daily Water Reminder

Offline-first water intake tracker. Tap a container size to log water, watch the
animated progress ring fill, review history charts, and get local reminders. No
registration, no login — an anonymous device UUID is the only identity.

## Stack

- **App:** Expo SDK 54, React Native, TypeScript, Expo Router (tabs)
- **Animations:** react-native-reanimated (timing-based only — no springs/bounce)
- **Local storage:** expo-sqlite (async), device UUID in expo-secure-store
- **Charts:** react-native-gifted-charts (real stored data only)
- **Reminders:** expo-notifications (local, fully offline)
- **Backend (optional sync):** FastAPI + SQLAlchemy + SQLite

The app is fully usable with **zero network connectivity**. The backend is a
best-effort backup/sync target only and never blocks logging or viewing.

## Run the app

```bash
npm install
npx expo start
```

Then open in Expo Go or a dev build (Android/iOS). Notifications and the SQLite
store require a real device or emulator (not web).

## Run the backend (optional)

```bash
cd backend
python -m venv .venv
.venv/Scripts/activate        # Windows
# source .venv/bin/activate   # macOS/Linux
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000
```

Point the app at it by setting an env var before `expo start`:

```bash
EXPO_PUBLIC_API_URL=http://<your-lan-ip>:8000
```

When unset, sync is simply disabled and everything runs locally.

## Data & privacy

No accounts, no email, no passwords. Only an anonymous device UUID and water
volumes are ever stored/synced. All core features work offline.

## Project layout

```
app/                     Expo Router routes
  _layout.tsx            Providers, theme, status bar
  (tabs)/                Home · History · (center FAB) · Settings
src/
  db/                    expo-sqlite database, entries & settings CRUD
  state/                 AppProvider (source of truth), device UUID
  theme/                 palettes + animated theme provider
  components/            ProgressRing, TabBar, charts UI, modals, etc.
  notifications/         local reminder scheduling
  sync/                  best-effort backend sync client
  utils/                 units, dates, history aggregation, containers
backend/                 FastAPI + SQLAlchemy (optional sync)
```
