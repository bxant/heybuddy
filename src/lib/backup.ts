import { sanitizeMySets } from '@/lib/my-sets';
import { sanitizeMarks, type PracticeMark } from '@/lib/practice';
import { cleanAvatar, cleanName, type ProfileContent } from '@/lib/profiles';
import { sanitizeSettings } from '@/lib/storage';
import type { MySet, Picture, SetCard } from '@/lib/types';

/**
 * Progress files: "Save progress" turns one profile into a JSON file, and "Load progress" reads it on another device.
 * The file holds everything, photos included. It is the only way a profile leaves the device.
 */
const FORMAT = 'heybuddy-progress';
/** Raise it when an older app could no longer read the file correctly, and keep reading the older versions here. */
export const BACKUP_VERSION = 1;

export type Backup = { savedAt: string; profile: ProfileContent };
export type ParsedBackup = { ok: true; backup: Backup } | { ok: false; problem: string };

export const PROBLEMS = {
  foreign: 'That file is not a heyBuddy! progress file. Choose a file made with “Save progress”. Its name starts with “heybuddy”.',
  damaged: 'This progress file is damaged, so nothing was loaded. Use “Save progress” on the other device to make a new one.',
  newer: 'This file was made by a newer version of heyBuddy!. Update heyBuddy! on this device, then try again.',
  several: 'This file has more than one learner in it, so nothing was loaded. Use “Save progress” next to one learner to make a file for just that learner.',
};

const picturesOf = (card: SetCard): Picture[] =>
  card.type === 'own' ? card.pictures : card.type === 'deck' ? [] : card.card.pictures;

/** A photo stored in the set itself. Anything else (a web address above all) is never accepted from a file. */
const isEmbedded = (uri: string) => /^data:image\/(?!svg)[a-z0-9.+-]+;base64,/i.test(uri);

/** Copies the sets, keeping only known picture fields and passing each photo through `photo` (null leaves the picture out). */
function copySets(sets: MySet[], photo: (uri: string) => string | null): MySet[] {
  const copy = (pictures: Picture[]): Picture[] =>
    pictures.flatMap((p) => {
      const uri = typeof p.uri === 'string' && p.uri ? photo(p.uri) : undefined;
      if (uri === null) return [];
      return [
        {
          id: p.id,
          label: typeof p.label === 'string' ? p.label : '',
          ...(typeof p.emoji === 'string' ? { emoji: p.emoji } : {}),
          ...(uri ? { uri } : {}),
        },
      ];
    });
  return sets.map((set) => ({
    ...set,
    cards: set.cards.map((c): SetCard => {
      if (c.type === 'own') return { ...c, pictures: copy(c.pictures) };
      if (c.type === 'deck') return c;
      return { ...c, card: { ...c.card, pictures: copy(c.card.pictures) } };
    }),
  }));
}

/**
 * The text of a progress file. `readPhoto` turns a photo kept as a separate file (possible on phones) into a data: URI,
 * or null when it can't be read; those are left out and counted in `missingPhotos`.
 */
export async function createBackup(
  profile: ProfileContent,
  readPhoto: (uri: string) => Promise<string | null>,
  savedAt = new Date(),
): Promise<{ text: string; missingPhotos: number }> {
  const photos = new Map<string, string | null>();
  for (const { uri } of profile.sets.flatMap((s) => s.cards).flatMap(picturesOf)) {
    if (uri && !isEmbedded(uri) && !photos.has(uri)) photos.set(uri, await readPhoto(uri).catch(() => null));
  }
  let missingPhotos = 0;
  const embed = (uri: string) => {
    const data = isEmbedded(uri) ? uri : photos.get(uri);
    if (data && isEmbedded(data)) return data;
    missingPhotos += 1;
    return null;
  };
  const { name, avatar, settings, sets, practice } = profile;
  const file = {
    format: FORMAT,
    version: BACKUP_VERSION,
    savedAt: savedAt.toISOString(),
    profiles: [{ name, avatar, settings, sets: copySets(sets, embed), practice }],
  };
  return { text: JSON.stringify(file), missingPhotos };
}

/** The file's sets, or null if any set, card or picture in it is broken: a restore must not lose things silently. */
function readSets(raw: unknown): MySet[] | null {
  const sets = sanitizeMySets(raw);
  if (!Array.isArray(raw) || sets.length !== raw.length) return null;
  for (const [i, set] of sets.entries()) {
    const rawCards = raw[i].cards;
    if (set.cards.length !== rawCards.length) return null;
    for (const [j, card] of set.cards.entries()) {
      const rawPictures = (card.type === 'letter' || card.type === 'color' ? rawCards[j].card : rawCards[j]).pictures;
      if (card.type !== 'deck' && (!Array.isArray(rawPictures) || rawPictures.length !== picturesOf(card).length)) return null;
    }
  }
  let broken = false;
  const copy = copySets(sets, (uri) => {
    if (isEmbedded(uri)) return uri;
    broken = true;
    return null;
  });
  return broken ? null : copy;
}

/** The file's practice marks, or null if any is broken. */
function readMarks(raw: unknown): PracticeMark[] | null {
  const marks = sanitizeMarks(raw);
  return Array.isArray(raw) && marks.length === raw.length && marks.every((m, i) => m.times.length === raw[i].times.length) ? marks : null;
}

/** Checks a file chosen in "Load progress". Nothing is stored here. */
export function parseBackup(text: string): ParsedBackup {
  const fail = (problem: string): ParsedBackup => ({ ok: false, problem });
  let file: Record<string, unknown> | null;
  try {
    file = JSON.parse(text.replace(/^\uFEFF/, ''));
  } catch {
    // Ours, but cut short or edited.
    return fail(text.slice(0, 200).includes(`"${FORMAT}"`) ? PROBLEMS.damaged : PROBLEMS.foreign);
  }
  if (!file || typeof file !== 'object' || file.format !== FORMAT) return fail(PROBLEMS.foreign);
  if (typeof file.version === 'number' && file.version > BACKUP_VERSION) return fail(PROBLEMS.newer);
  if (file.version !== BACKUP_VERSION || !Array.isArray(file.profiles) || file.profiles.length === 0) return fail(PROBLEMS.damaged);
  if (file.profiles.length > 1) return fail(PROBLEMS.several);
  const p = file.profiles[0];
  const sets = p && typeof p === 'object' ? readSets(p.sets) : null;
  const practice = p && typeof p === 'object' ? readMarks(p.practice) : null;
  if (!sets || !practice || typeof p.name !== 'string') return fail(PROBLEMS.damaged);
  const profile = { name: cleanName(p.name), avatar: cleanAvatar(p.avatar), settings: sanitizeSettings(p.settings), sets, practice };
  return { ok: true, backup: { savedAt: typeof file.savedAt === 'string' ? file.savedAt : '', profile } };
}

/** For example heybuddy-sam-2026-01-31.json. */
export function backupFileName(name: string, date = new Date()): string {
  const who = name.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '');
  const two = (n: number) => String(n).padStart(2, '0');
  const day = `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
  return ['heybuddy', who, day].filter(Boolean).join('-') + '.json';
}
