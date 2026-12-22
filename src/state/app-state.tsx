import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { clearSavedFiles } from '@/lib/backup-file';
import { ASK_STEPS, type AskStep } from '@/lib/exchange';
import type { HandState } from '@/lib/hands';
import { builtInSets } from '@/lib/sets';
import { clearMark, tapMark, type CardRef, type PracticeMark } from '@/lib/practice';
import {
  addRestoredProfile,
  createProfile,
  deleteProfile,
  loadProfiles,
  readList,
  replaceProfile,
  selectProfile,
  updateProfile,
  type Profile,
  type ProfileContent,
  type ProfileList,
} from '@/lib/profiles';
import { DEFAULT_SETTINGS, loadPractice, loadSets, loadSettings, savePractice, saveSets, saveSettings } from '@/lib/storage';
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
  /** Everything in one profile, for a progress file. */
  read: (id: string) => Promise<ProfileContent>;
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
  /** The hand size and round of a deck studied a hand at a time (remembered per deck). */
  getHand: (deckId: string) => HandState;
  setHand: (deckId: string, hand: HandState) => void;
  /** The step the Ask screen is on (remembered). */
  askStep: AskStep;
  setAskStep: (step: AskStep) => void;
  builtIn: CardSet[];
  customSets: MySet[];
  /** A built-in letter or color set. */
  getBuiltIn: (id: string) => CardSet | undefined;
  getMySet: (id: string) => MySet | undefined;
  upsertSet: (set: MySet) => Promise<void>;
  deleteSet: (id: string) => Promise<void>;
  /** Cards noted as needing practice, for the current profile. */
  practice: PracticeMark[];
  /** Note a card as needing practice, or take back the note just made. */
  tapPractice: (card: CardRef) => void;
  /** Clear one card's notes, or all of them. */
  clearPractice: (card?: CardRef) => void;
  /** The last change to the sets or practice notes could not be stored on this device. It is still in memory. */
  saveFailed: boolean;
  /** The current profile's stored data could not be read. It stays as it is: nothing is saved over it. */
  readFailed: boolean;
  /** Try to store them again. */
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
  const [practice, setPractice] = useState<PracticeMark[]>([]);
  const practiceRef = useRef<PracticeMark[]>([]);
  const [saveFailed, setSaveFailed] = useState(false);
  const [readFailed, setReadFailed] = useState(false);
  const unreadable = useRef(false);
  /** What could not be stored. */
  const unsaved = useRef(new Set<'sets' | 'practice'>());

  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [profile, setProfile] = useState(NO_PROFILE);
  /** Whose sets and settings are in the refs above. Saves go to this profile. */
  const profileId = useRef('');

  /** Load a profile's data, then swap everything at once. */
  const open = useCallback(async (id: string) => {
    const stored = await Promise.all([loadSettings(id), loadSets(id), loadPractice(id)]).catch(() => null);
    const [settings, sets, practice] = stored ?? [DEFAULT_SETTINGS, [], []];
    profileId.current = id;
    unreadable.current = !stored;
    setReadFailed(!stored);
    settingsRef.current = settings;
    setSettings(settings);
    setsRef.current = sets;
    setCustomSets(sets);
    practiceRef.current = practice;
    setPractice(practice);
    unsaved.current.clear();
    setSaveFailed(false);
  }, []);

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
    if (!unreadable.current) void saveSettings(profileId.current, next).catch(() => undefined);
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

  const getHand = useCallback((deckId: string) => settings.hands?.[deckId] ?? {}, [settings]);
  const setHand = useCallback(
    (deckId: string, hand: HandState) => updateSettings((s) => ({ ...s, hands: { ...s.hands, [deckId]: hand } })),
    [updateSettings],
  );
  const askStep = settings.askStep ?? ASK_STEPS[0];
  const setAskStep = useCallback((step: AskStep) => updateSettings((s) => ({ ...s, askStep: step })), [updateSettings]);

  const getBuiltIn = useCallback((id: string) => BUILT_IN.find((s) => s.id === id), []);
  const getMySet = useCallback((id: string) => customSets.find((s) => s.id === id), [customSets]);

  const store = useCallback(async (kind: 'sets' | 'practice') => {
    if (unreadable.current) return;
    const id = profileId.current;
    let saved = true;
    try {
      if (kind === 'sets') await saveSets(id, setsRef.current);
      else await savePractice(id, practiceRef.current);
    } catch {
      // Usually the browser's storage limit. SaveWarning tells the user; the change stays usable until the app closes.
      saved = false;
    }
    if (id !== profileId.current) return; // another profile was opened meanwhile
    if (saved) unsaved.current.delete(kind);
    else unsaved.current.add(kind);
    setSaveFailed(unsaved.current.size > 0);
  }, []);

  const retrySave = useCallback(async () => {
    for (const kind of [...unsaved.current]) await store(kind);
  }, [store]);

  const commitPractice = useCallback(
    (next: PracticeMark[]) => {
      practiceRef.current = next;
      setPractice(next);
      void store('practice');
    },
    [store],
  );
  const tapPractice = useCallback((card: CardRef) => commitPractice(tapMark(practiceRef.current, card, Date.now())), [commitPractice]);
  const clearPractice = useCallback(
    (card?: CardRef) => commitPractice(card ? clearMark(practiceRef.current, card) : []),
    [commitPractice],
  );

  const commit = useCallback(
    async (next: MySet[]) => {
      setsRef.current = next;
      setCustomSets(next);
      await store('sets');
    },
    [store],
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
        await retrySave();
        if (unsaved.current.size > 0) throw new Error('The last change is not saved.');
        const list = await selectProfile(id);
        await open(id);
        await showList(list);
      }),
      remove: inTurn(async (id) => {
        clearSavedFiles();
        await showList(await deleteProfile(id));
        // There may be room now for a change that did not fit.
        await retrySave();
      }),
      read: inTurn(async (id): Promise<ProfileContent> => {
        const found = (await readList()).profiles.find((p) => p.id === id);
        if (!found) throw new Error('That profile is not on this device any more.');
        const { name, avatar } = found;
        // The open profile may hold a change that did not fit in the storage: the file should have it too.
        if (id === profileId.current && !unreadable.current) return { name, avatar, settings: settingsRef.current, sets: setsRef.current, practice: practiceRef.current };
        return { name, avatar, settings: await loadSettings(id), sets: await loadSets(id), practice: await loadPractice(id) };
      }),
      restore: inTurn(async (content, replaceId) => {
        if (replaceId) clearSavedFiles();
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
      getHand,
      setHand,
      askStep,
      setAskStep,
      builtIn: BUILT_IN,
      customSets,
      getBuiltIn,
      getMySet,
      upsertSet,
      deleteSet,
      practice,
      tapPractice,
      clearPractice,
      saveFailed,
      readFailed,
      retrySave,
    }),
    [ready, profiles, profile, profileActions, isShuffled, setShuffled, getHand, setHand, askStep, setAskStep, customSets, getBuiltIn, getMySet, upsertSet, deleteSet, practice, tapPractice, clearPractice, saveFailed, readFailed, retrySave],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAppState(): AppState {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAppState outside AppStateProvider');
  return v;
}
