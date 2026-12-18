import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { builtInSets } from '@/lib/sets';
import {
  addRestoredProfile,
  createProfile,
  deleteProfile,
  loadProfiles,
  replaceProfile,
  selectProfile,
  updateProfile,
  type Profile,
  type ProfileContent,
  type ProfileList,
} from '@/lib/profiles';
import { DEFAULT_SETTINGS, loadSets, loadSettings, saveSets, saveSettings } from '@/lib/storage';
import type { CardSet, MySet } from '@/lib/types';

/**
 * Changes to the learner profiles. Each rejects when the device can't store the change (usually: storage full), and
 * then nothing has changed.
 */
type ProfileActions = {
  add: (name: string, avatar: string) => Promise<void>;
  edit: (id: string, name: string, avatar: string) => Promise<void>;
  /** Show another learner's sets and settings. Rejects if the current learner's last change still isn't saved. */
  use: (id: string) => Promise<void>;
  remove: (id: string) => Promise<void>;
  /** Everything in these profiles, for a progress file. */
  read: (ids: string[]) => Promise<ProfileContent[]>;
  /** Add a profile from a progress file, or put it in place of the profile `replaceId`. */
  restore: (content: ProfileContent, replaceId?: string) => Promise<void>;
};

type AppState = {
  ready: boolean;
  profiles: Profile[];
  /** The learner whose sets and settings the app shows. */
  profile: Profile;
  profileActions: ProfileActions;
  /** Whether a deck plays in shuffled order (remembered per deck). */
  isShuffled: (deckId: string) => boolean;
  setShuffled: (deckId: string, on: boolean) => void;
  builtIn: CardSet[];
  customSets: MySet[];
  /** A built-in letter or color set. */
  getBuiltIn: (id: string) => CardSet | undefined;
  getMySet: (id: string) => MySet | undefined;
  upsertSet: (set: MySet) => Promise<void>;
  deleteSet: (id: string) => Promise<void>;
  /** The last change to the sets could not be stored on this device. It is still in memory. */
  saveFailed: boolean;
  /** Try to store the sets again. */
  retrySave: () => Promise<void>;
};

const Ctx = createContext<AppState | null>(null);

const BUILT_IN = builtInSets();
const NO_PROFILE: Profile = { id: '', name: '', avatar: '' };

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const settingsRef = useRef(DEFAULT_SETTINGS);
  const [customSets, setCustomSets] = useState<MySet[]>([]);
  const setsRef = useRef<MySet[]>([]);
  const [saveFailed, setSaveFailed] = useState(false);
  const saveFailedRef = useRef(false);
  const noteSaved = useCallback((saved: boolean) => {
    saveFailedRef.current = !saved;
    setSaveFailed(!saved);
  }, []);

  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [profile, setProfile] = useState(NO_PROFILE);
  /** Whose sets and settings are in the refs above. Saves go to this profile. */
  const profileId = useRef('');

  /** Load a profile's data, then swap everything at once. */
  const open = useCallback(async (id: string) => {
    const [settings, sets] = await Promise.all([loadSettings(id), loadSets(id)]);
    profileId.current = id;
    settingsRef.current = settings;
    setSettings(settings);
    setsRef.current = sets;
    setCustomSets(sets);
    noteSaved(true);
  }, [noteSaved]);

  /** Show the saved list. The open profile stays open unless it is gone, perhaps deleted in another tab. */
  const showList = useCallback(
    async (list: ProfileList) => {
      if (!list.profiles.some((p) => p.id === profileId.current)) await open(list.currentId);
      setProfiles(list.profiles);
      setProfile(list.profiles.find((p) => p.id === profileId.current)!);
    },
    [open],
  );

  useEffect(() => {
    let alive = true;
    void (async () => {
      await showList(await loadProfiles());
      if (alive) setReady(true);
    })();
    return () => {
      alive = false;
    };
  }, [showList]);

  const updateSettings = useCallback((patch: (s: typeof DEFAULT_SETTINGS) => typeof DEFAULT_SETTINGS) => {
    const next = patch(settingsRef.current);
    settingsRef.current = next;
    setSettings(next);
    void saveSettings(profileId.current, next);
  }, []);

  const isShuffled = useCallback((deckId: string) => settings.shuffle[deckId] === true, [settings]);

  const setShuffled = useCallback(
    (deckId: string, on: boolean) => {
      updateSettings((s) => {
        const shuffle = { ...s.shuffle };
        if (on) shuffle[deckId] = true;
        else delete shuffle[deckId];
        return { ...s, shuffle };
      });
    },
    [updateSettings],
  );

  const getBuiltIn = useCallback((id: string) => BUILT_IN.find((s) => s.id === id), []);
  const getMySet = useCallback((id: string) => customSets.find((s) => s.id === id), [customSets]);

  const retrySave = useCallback(async () => {
    try {
      await saveSets(profileId.current, setsRef.current);
      noteSaved(true);
    } catch {
      // Usually the browser's storage limit. SaveWarning tells the user; the change stays usable until the app closes.
      noteSaved(false);
    }
  }, [noteSaved]);

  const commit = useCallback(
    async (next: MySet[]) => {
      setsRef.current = next;
      setCustomSets(next);
      await retrySave();
    },
    [retrySave],
  );

  const upsertSet = useCallback(
    async (set: MySet) => {
      const prev = setsRef.current;
      const stamped = { ...set, updatedAt: Date.now() };
      await commit(
        prev.some((s) => s.id === set.id) ? prev.map((s) => (s.id === set.id ? stamped : s)) : [...prev, stamped],
      );
    },
    [commit],
  );

  const deleteSet = useCallback(
    async (id: string) => {
      await commit(setsRef.current.filter((s) => s.id !== id));
    },
    [commit],
  );

  const profileActions = useMemo<ProfileActions>(() => {
    // One change at a time, in the order asked for.
    let last: Promise<unknown> = Promise.resolve();
    const inTurn = <A extends unknown[], T>(action: (...args: A) => Promise<T>) =>
      (...args: A): Promise<T> => {
        const result = last.then(() => action(...args));
        last = result.catch(() => undefined);
        return result;
      };
    return {
      add: inTurn(async (name, avatar) => showList(await createProfile(name, avatar))),
      edit: inTurn(async (id, name, avatar) => showList(await updateProfile(id, name, avatar))),
      use: inTurn(async (id) => {
        if (id === profileId.current) return;
        if (saveFailedRef.current) await saveSets(profileId.current, setsRef.current);
        const list = await selectProfile(id);
        await open(id);
        await showList(list);
      }),
      remove: inTurn(async (id) => {
        await showList(await deleteProfile(id));
        // There may be room now for a change that did not fit.
        if (saveFailedRef.current) await retrySave();
      }),
      read: inTurn(async (ids) => {
        const { profiles } = await loadProfiles();
        return Promise.all(
          profiles
            .filter((p) => ids.includes(p.id))
            .map(async ({ id, name, avatar }): Promise<ProfileContent> => {
              // The open profile may hold a change that did not fit in the storage: the file should have it too.
              if (id === profileId.current) return { name, avatar, settings: settingsRef.current, sets: setsRef.current };
              return { name, avatar, settings: await loadSettings(id), sets: await loadSets(id) };
            }),
        );
      }),
      restore: inTurn(async (content, replaceId) => {
        const list = replaceId ? await replaceProfile(replaceId, content) : await addRestoredProfile(content);
        if (replaceId === profileId.current) await open(replaceId);
        await showList(list);
      }),
    };
  }, [open, showList, retrySave]);

  const value = useMemo<AppState>(
    () => ({
      ready,
      profiles,
      profile,
      profileActions,
      isShuffled,
      setShuffled,
      builtIn: BUILT_IN,
      customSets,
      getBuiltIn,
      getMySet,
      upsertSet,
      deleteSet,
      saveFailed,
      retrySave,
    }),
    [ready, profiles, profile, profileActions, isShuffled, setShuffled, customSets, getBuiltIn, getMySet, upsertSet, deleteSet, saveFailed, retrySave],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAppState(): AppState {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAppState outside AppStateProvider');
  return v;
}
