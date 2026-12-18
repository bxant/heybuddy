import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { builtInSets } from '@/lib/sets';
import { DEFAULT_SETTINGS, loadSets, loadSettings, saveSets, saveSettings } from '@/lib/storage';
import type { CardSet, MySet } from '@/lib/types';

type AppState = {
  ready: boolean;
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

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const settingsRef = useRef(DEFAULT_SETTINGS);
  const [customSets, setCustomSets] = useState<MySet[]>([]);
  const setsRef = useRef<MySet[]>([]);
  const [saveFailed, setSaveFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    Promise.all([loadSettings(), loadSets()]).then(([settings, sets]) => {
      if (!alive) return;
      settingsRef.current = settings;
      setSettings(settings);
      setsRef.current = sets;
      setCustomSets(sets);
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  const updateSettings = useCallback((patch: (s: typeof DEFAULT_SETTINGS) => typeof DEFAULT_SETTINGS) => {
    const next = patch(settingsRef.current);
    settingsRef.current = next;
    setSettings(next);
    void saveSettings(next);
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
      await saveSets(setsRef.current);
      setSaveFailed(false);
    } catch {
      // Usually the browser's storage limit. SaveWarning tells the user; the change stays usable until the app closes.
      setSaveFailed(true);
    }
  }, []);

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

  const value = useMemo<AppState>(
    () => ({
      ready,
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
    [ready, isShuffled, setShuffled, customSets, getBuiltIn, getMySet, upsertSet, deleteSet, saveFailed, retrySave],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAppState(): AppState {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAppState outside AppStateProvider');
  return v;
}
