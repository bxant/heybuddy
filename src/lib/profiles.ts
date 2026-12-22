import AsyncStorage from '@react-native-async-storage/async-storage';

import type { PracticeMark } from '@/lib/practice';
import { newId } from '@/lib/sets';
import {
  FIRST_PROFILE_ID,
  readProfileData,
  removeOldSets,
  removeProfileData,
  savePractice,
  saveSets,
  saveSettings,
  storedProfileIds,
  writeProfileData,
  type Settings,
} from '@/lib/storage';
import type { MySet } from '@/lib/types';

/**
 * Learner profiles: who uses this device. Each has its own sets, cards, photos, settings and practice marks, stored under its
 * own keys (src/lib/storage.ts). The app itself never sends a profile anywhere.
 */
export type Profile = ProfileInfo & { id: string };

/** What an adult can fill in about a learner. Everything but the name and picture is optional, and missing when empty. */
export type ProfileInfo = { name: string; avatar: string } & Partial<Record<(typeof ABOUT_FIELDS)[number]['key'], string>>;

/** The optional texts, in the order they are shown. */
export const ABOUT_FIELDS = [
  { key: 'communicates', label: 'How I communicate' },
  { key: 'likes', label: 'Things I like' },
  { key: 'helps', label: 'What helps me' },
] as const;

/** Never empty, and currentId is always one of the profiles. */
export type ProfileList = { profiles: Profile[]; currentId: string };

/** A profile with everything that belongs to it, as it travels in a progress file (src/lib/backup.ts). */
export type ProfileContent = ProfileInfo & { settings: Settings; sets: MySet[]; practice: PracticeMark[] };

const PROFILES_KEY = 'heybuddy.profiles.v1';

export const MAX_PROFILE_NAME = 30;
export const MAX_ABOUT = 120;

/** Pictures to choose from. All are bundled Twemoji, so no photo of the learner is needed. */
export const AVATARS: { emoji: string; label: string }[] = [
  { emoji: '🌟', label: 'Star' },
  { emoji: '🐶', label: 'Dog' },
  { emoji: '🐱', label: 'Cat' },
  { emoji: '🐰', label: 'Rabbit' },
  { emoji: '🐻', label: 'Bear' },
  { emoji: '🐼', label: 'Panda' },
  { emoji: '🦊', label: 'Fox' },
  { emoji: '🦁', label: 'Lion' },
  { emoji: '🐯', label: 'Tiger' },
  { emoji: '🐸', label: 'Frog' },
  { emoji: '🐢', label: 'Turtle' },
  { emoji: '🐧', label: 'Penguin' },
  { emoji: '🦉', label: 'Owl' },
  { emoji: '🦋', label: 'Butterfly' },
  { emoji: '🐬', label: 'Dolphin' },
  { emoji: '🦄', label: 'Unicorn' },
  { emoji: '🌻', label: 'Sunflower' },
  { emoji: '🎈', label: 'Balloon' },
  { emoji: '🚗', label: 'Car' },
  { emoji: '🚒', label: 'Fire truck' },
];

function cleanAvatar(avatar: unknown): string {
  return AVATARS.find((a) => a.emoji === avatar)?.emoji ?? AVATARS[0].emoji;
}

const cleanText = (text: unknown, max: number) => (typeof text === 'string' ? text.trim().slice(0, max).trim() : '');

function cleanName(name: unknown, fallback = 'Learner'): string {
  return cleanText(name, MAX_PROFILE_NAME) || fallback;
}

/** Only the known fields of a profile, each made safe to store and show. */
export function cleanInfo(raw: { [K in keyof ProfileInfo]?: unknown }, fallbackName?: string): ProfileInfo {
  const info: ProfileInfo = { name: cleanName(raw.name, fallbackName), avatar: cleanAvatar(raw.avatar) };
  for (const { key } of ABOUT_FIELDS) {
    const text = cleanText(raw[key], MAX_ABOUT);
    if (text) info[key] = text;
  }
  return info;
}

/** A name from a progress file, made distinct when another profile here has it: "Sam" becomes "Sam (2)", then "Sam (3)". */
function distinctName(name: string, others: Profile[]): string {
  const base = name.replace(/ \(\d+\)$/, '');
  let distinct = name;
  for (let n = 2; others.some((p) => p.name === distinct); n += 1) {
    const ending = ` (${n})`;
    distinct = base.slice(0, MAX_PROFILE_NAME - ending.length).trimEnd() + ending;
  }
  return distinct;
}

function newProfile(info: ProfileInfo, others: Profile[]): Profile {
  let n = 1;
  while (others.some((p) => p.name === `Learner ${n}`)) n += 1;
  return { id: newId('profile'), ...cleanInfo(info, `Learner ${n}`) };
}

function sanitizeList(raw: unknown): ProfileList | null {
  const list = raw as { profiles?: unknown; currentId?: unknown } | null;
  if (!list || !Array.isArray(list.profiles)) return null;
  const profiles: Profile[] = [];
  for (const p of list.profiles) {
    if (typeof p?.id !== 'string' || !p.id || profiles.some((q) => q.id === p.id)) continue;
    profiles.push({ id: p.id, ...cleanInfo(p) });
  }
  if (profiles.length === 0) return null;
  return { profiles, currentId: profiles.find((p) => p.id === list.currentId)?.id ?? profiles[0].id };
}

/**
 * The saved list. Without one (the first launch with profiles, or a damaged list), everything already stored gets a
 * profile: the data saved before profiles existed is the first one.
 */
export async function readList(): Promise<ProfileList> {
  const raw = await AsyncStorage.getItem(PROFILES_KEY);
  if (raw) {
    try {
      const saved = sanitizeList(JSON.parse(raw));
      if (saved) return saved;
    } catch {
      // Not readable: rebuild it below.
    }
  }
  const ids = await storedProfileIds();
  return {
    profiles: ids.map((id, i) => ({ id, name: `Learner ${i + 1}`, avatar: AVATARS[i % AVATARS.length].emoji })),
    currentId: FIRST_PROFILE_ID,
  };
}

async function writeList(list: ProfileList): Promise<ProfileList> {
  await AsyncStorage.setItem(PROFILES_KEY, JSON.stringify(list));
  return list;
}

/** Applies a change to the list as stored now, so a second open tab can't undo a profile made in the first. */
async function changeList(change: (list: ProfileList) => ProfileList): Promise<ProfileList> {
  return writeList(change(await readList()));
}

function requireProfile(list: ProfileList, id: string): void {
  if (!list.profiles.some((p) => p.id === id)) throw new Error('That profile is not on this device any more.');
}

export async function loadProfiles(): Promise<ProfileList> {
  let list: ProfileList;
  try {
    list = await readList();
  } catch {
    return { profiles: [{ id: FIRST_PROFILE_ID, name: 'Learner 1', avatar: AVATARS[0].emoji }], currentId: FIRST_PROFILE_ID };
  }
  // If the storage is too full for even this, the next launch builds the same list again.
  return writeList(list).catch(() => list);
}

export async function createProfile(info: ProfileInfo): Promise<ProfileList> {
  return changeList((list) => ({ ...list, profiles: [...list.profiles, newProfile(info, list.profiles)] }));
}

export async function updateProfile(id: string, info: ProfileInfo): Promise<ProfileList> {
  return changeList((list) => {
    requireProfile(list, id);
    return {
      ...list,
      profiles: list.profiles.map((p) => (p.id === id ? { id, ...cleanInfo(info, p.name) } : p)),
    };
  });
}

export async function selectProfile(id: string): Promise<ProfileList> {
  return changeList((list) => {
    requireProfile(list, id);
    return { ...list, currentId: id };
  });
}

/** Deletes a profile and all its data. Deleting the only one leaves a new, empty one. */
export async function deleteProfile(id: string): Promise<ProfileList> {
  const before = await readList();
  // Data first: it frees the room the list may need.
  await removeProfileData(id);
  const left = before.profiles.filter((p) => p.id !== id);
  const profiles = left.length > 0 ? left : [newProfile({ name: '', avatar: '' }, [])];
  return writeList({ profiles, currentId: profiles.find((p) => p.id === before.currentId)?.id ?? profiles[0].id });
}

/** Adds a profile from a progress file. If it doesn't fit, nothing is left behind. */
export async function addRestoredProfile(content: ProfileContent): Promise<ProfileList> {
  const profile = newProfile(content, []);
  try {
    await saveSets(profile.id, content.sets);
    await saveSettings(profile.id, content.settings);
    await savePractice(profile.id, content.practice);
    return await changeList((list) => ({
      ...list,
      profiles: [...list.profiles, { ...profile, name: distinctName(profile.name, list.profiles) }],
    }));
  } catch (e) {
    await removeProfileData(profile.id);
    throw e;
  }
}

/** Replaces a profile, everything about the learner included, with one from a progress file. If it doesn't fit, nothing changes. */
export async function replaceProfile(id: string, content: ProfileContent): Promise<ProfileList> {
  const now = await readList();
  requireProfile(now, id);
  const name = distinctName(cleanName(content.name), now.profiles.filter((p) => p.id !== id));
  const before = await readProfileData(id);
  try {
    await saveSets(id, content.sets);
    await saveSettings(id, content.settings);
    await savePractice(id, content.practice);
    const list = await updateProfile(id, { ...content, name });
    await removeOldSets(id);
    return list;
  } catch (e) {
    await writeProfileData(before);
    throw e;
  }
}
