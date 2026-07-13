import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import * as Crypto from 'expo-crypto';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Anonymous, per-install device identity. No email, no login — this UUID is the
// only key ever sent to the optional backend. Stored in the OS secure store
// (Keychain / Keystore); web falls back to AsyncStorage since SecureStore has
// no web implementation.

const KEY = 'hydrohabit_device_uuid';
const isWeb = Platform.OS === 'web';

async function readStored(): Promise<string | null> {
  if (isWeb) return AsyncStorage.getItem(KEY);
  return SecureStore.getItemAsync(KEY);
}

async function writeStored(value: string): Promise<void> {
  if (isWeb) {
    await AsyncStorage.setItem(KEY, value);
    return;
  }
  await SecureStore.setItemAsync(KEY, value);
}

/** Return the device UUID, generating and persisting one on first launch. */
export async function getDeviceUuid(): Promise<string> {
  const existing = await readStored();
  if (existing) return existing;
  const uuid = Crypto.randomUUID();
  await writeStored(uuid);
  return uuid;
}
