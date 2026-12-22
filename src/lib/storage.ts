import AsyncStorage from '@react-native-async-storage/async-storage';

import { ASK_STEPS, type AskStep } from '@/lib/exchange';
import { sanitizeHands, type HandState } from '@/lib/hands';
import { loadMySets } from '@/lib/my-sets';
import { sanitizeMarks, type PracticeMark } from '@/lib/practice';
import type { MySet } from '@/lib/types';

/** Sets made before sets could be mixed. Read once and converted; never written again, so it stays as a backup. */
const OLD_SETS_KEY = 'heybuddy.sets.v1';
const SETS_KEY = 'heybuddy.sets.v2';
const SETTINGS_KEY = 'heybuddy.settings.v1';
const PRACTICE_KEY = 'heybuddy.practice.v1';

/**
 * The profile that owns everything saved before profiles existed. It goes on using the original keys, so nothing is
 * copied or moved (a copy might not fit in a nearly full browser storage) and older versions of the app still read it.
 */
export const FIRST_PROFILE_ID = 'first';

/** Where a profile keeps its data. Every other profile adds its id to the key. */
const keyFor = (key: string, profileId: string) => (profileId === FIRST_PROFILE_ID ? key : `${key}.${profileId}`);
const dataKeys = (profileId: string) => [
  keyFor(SETS_KEY, profileId),
  keyFor(SETTINGS_KEY, profileId),
  keyFor(PRACTICE_KEY, profileId),
  ...(profileId === FIRST_PROFILE_ID ? [OLD_SETS_KEY] : []),
];

export type Settings = {
  /** Shuffle on/off per deck id (missing = off). */
  shuffle: Record<string, boolean>;
  /** Hand size and current round per deck id, for decks studied a hand at a time (missing = not started). */
  hands?: Record<string, HandState>;
  /** The step the Ask screen is on (missing = the first). */
  askStep?: AskStep;
};
export const DEFAULT_SETTINGS: Settings = { shuffle: {} };

let last: Promise<unknown> = Promise.resolve();
/** Runs one use of the stored data at a time, in the order asked for, so none sees another half done. */
function inTurn<T>(action: () => Promise<T>): Promise<T> {
  const result = last.then(action);
  last = result.catch(() => undefined);
  return result;
}

const read = (key: string) => inTurn(() => AsyncStorage.getItem(key));

/**
 * Saves an entry and reads it back: Android can store an entry that is too large for it to read again. If that
 * happens, the entry keeps its previous value.
 */
const write = (key: string, value: string) =>
  inTurn(async () => {
    const previous = await AsyncStorage.getItem(key);
    await AsyncStorage.setItem(key, value);
    const stored = await AsyncStorage.getItem(key).catch(() => null);
    if (stored === value) return;
    if (previous === null) await AsyncStorage.removeItem(key);
    else await AsyncStorage.setItem(key, previous);
    throw new Error('The saved data could not be read back.');
  });

/** Like the other loads, rejects when the stored data can't be read, so it is never mistaken for an empty profile. */
export async function loadSets(profileId: string): Promise<MySet[]> {
  const raw = await read(keyFor(SETS_KEY, profileId));
  if (raw) return loadMySets(JSON.parse(raw), null);
  const old = profileId === FIRST_PROFILE_ID ? await read(OLD_SETS_KEY) : null;
  return loadMySets(null, old ? JSON.parse(old) : []);
}

export async function saveSets(profileId: string, sets: MySet[]): Promise<void> {
  await write(keyFor(SETS_KEY, profileId), JSON.stringify(sets));
}

/** Defensive parse of saved settings. */
export function sanitizeSettings(raw: unknown): Settings {
  const shuffle: Record<string, boolean> = {};
  const { shuffle: saved, askStep } = (raw as Partial<Settings> | null | undefined) ?? {};
  if (saved && typeof saved === 'object') {
    for (const [k, v] of Object.entries(saved)) if (v === true) shuffle[k] = true;
  }
  const hands = sanitizeHands((raw as Partial<Settings> | null | undefined)?.hands);
  return {
    shuffle,
    ...(Object.keys(hands).length > 0 ? { hands } : {}),
    ...(askStep && ASK_STEPS.includes(askStep) ? { askStep } : {}),
  };
}

export async function loadSettings(profileId: string): Promise<Settings> {
  const raw = await read(keyFor(SETTINGS_KEY, profileId));
  return sanitizeSettings(raw ? JSON.parse(raw) : null);
}

export async function saveSettings(profileId: string, settings: Settings): Promise<void> {
  await write(keyFor(SETTINGS_KEY, profileId), JSON.stringify(settings));
}

export async function loadPractice(profileId: string): Promise<PracticeMark[]> {
  const raw = await read(keyFor(PRACTICE_KEY, profileId));
  return sanitizeMarks(raw ? JSON.parse(raw) : null);
}

export async function savePractice(profileId: string, marks: PracticeMark[]): Promise<void> {
  await write(keyFor(PRACTICE_KEY, profileId), JSON.stringify(marks));
}

/** Everything stored for a profile, exactly as stored, so a failed change can be undone. */
export async function readProfileData(profileId: string): Promise<[string, string | null][]> {
  return Promise.all(dataKeys(profileId).map(async (key): Promise<[string, string | null]> => [key, await read(key)]));
}

export async function writeProfileData(data: [string, string | null][]): Promise<void> {
  await inTurn(async () => {
    // Removals first: they make room for what is written.
    for (const [key] of data) await AsyncStorage.removeItem(key);
    for (const [key, value] of data) if (value !== null) await AsyncStorage.setItem(key, value);
  });
}

export async function removeProfileData(profileId: string): Promise<void> {
  await inTurn(async () => {
    for (const key of dataKeys(profileId)) await AsyncStorage.removeItem(key);
  });
}

/** Removes the first profile's untouched copy of sets in the oldest format, once the user has replaced that profile. */
export async function removeOldSets(profileId: string): Promise<void> {
  if (profileId === FIRST_PROFILE_ID) await inTurn(() => AsyncStorage.removeItem(OLD_SETS_KEY));
}

/** The profiles that have anything stored, for rebuilding a damaged profile list. The first profile always counts. */
export async function storedProfileIds(): Promise<string[]> {
  const ids = new Set([FIRST_PROFILE_ID]);
  for (const key of await AsyncStorage.getAllKeys()) {
    for (const kind of [SETS_KEY, SETTINGS_KEY, PRACTICE_KEY]) if (key.startsWith(`${kind}.`)) ids.add(key.slice(kind.length + 1));
  }
  return [...ids];
}
