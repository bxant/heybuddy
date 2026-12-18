import AsyncStorage from '@react-native-async-storage/async-storage';

import { loadMySets } from '@/lib/my-sets';
import type { MySet } from '@/lib/types';

/** Sets made before sets could be mixed. Read once and converted; never written again, so it stays as a backup. */
const OLD_SETS_KEY = 'heybuddy.sets.v1';
const SETS_KEY = 'heybuddy.sets.v2';
const SETTINGS_KEY = 'heybuddy.settings.v1';

export type Settings = {
  /** Shuffle on/off per deck id (missing = off). */
  shuffle: Record<string, boolean>;
};
export const DEFAULT_SETTINGS: Settings = { shuffle: {} };

export async function loadSets(): Promise<MySet[]> {
  try {
    const raw = await AsyncStorage.getItem(SETS_KEY);
    if (raw) return loadMySets(JSON.parse(raw), null);
    const old = await AsyncStorage.getItem(OLD_SETS_KEY);
    return loadMySets(null, old ? JSON.parse(old) : []);
  } catch {
    return [];
  }
}

export async function saveSets(sets: MySet[]): Promise<void> {
  await AsyncStorage.setItem(SETS_KEY, JSON.stringify(sets));
}

export async function loadSettings(): Promise<Settings> {
  try {
    const raw = await AsyncStorage.getItem(SETTINGS_KEY);
    const parsed = raw ? (JSON.parse(raw) as Partial<Settings>) : {};
    const shuffle: Record<string, boolean> = {};
    if (parsed.shuffle && typeof parsed.shuffle === 'object') {
      for (const [k, v] of Object.entries(parsed.shuffle)) if (v === true) shuffle[k] = true;
    }
    return { shuffle };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(settings: Settings): Promise<void> {
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}
