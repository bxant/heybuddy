/// <reference types="node" />
import assert from 'node:assert/strict';
import { beforeEach, test, type TestContext } from 'node:test';

import AsyncStorage from '@react-native-async-storage/async-storage';

import { backupFileName, BACKUP_VERSION, createBackup, parseBackup, PROBLEMS } from '@/lib/backup';
import { createMySet, newOwnCard } from '@/lib/my-sets';
import {
  addRestoredProfile,
  AVATARS,
  createProfile,
  deleteProfile,
  loadProfiles,
  MAX_ABOUT,
  MAX_PROFILE_NAME,
  replaceProfile,
  selectProfile,
  updateProfile,
  type ProfileContent,
} from '@/lib/profiles';
import { createCustomSet } from '@/lib/sets';
import { FIRST_PROFILE_ID, loadPractice, loadSets, loadSettings, removeProfileData, savePractice, saveSets, saveSettings } from '@/lib/storage';
import type { MySet } from '@/lib/types';

/** The browser storage the web app uses, with its size limit. */
class FakeStorage {
  items = new Map<string, string>();
  limit = Infinity;
  /** Longer entries can be written but not read, as on Android. */
  readLimit = Infinity;
  get length() {
    return this.items.size;
  }
  key = (i: number) => [...this.items.keys()][i] ?? null;
  getItem = (k: string) => {
    const value = this.items.get(k) ?? null;
    if (value && value.length > this.readLimit) throw new Error('Row too big');
    return value;
  };
  removeItem = (k: string) => void this.items.delete(k);
  setItem = (k: string, v: string) => {
    const others = [...this.items].reduce((n, [key, value]) => (key === k ? n : n + key.length + value.length), 0);
    if (others + k.length + v.length > this.limit) throw new Error('QuotaExceededError');
    this.items.set(k, String(v));
  };
}
let disk: FakeStorage;
beforeEach(() => {
  disk = new FakeStorage();
  (globalThis as unknown as { window: unknown }).window = { localStorage: disk };
});

/** Makes each storage call take a moment, as on a phone, so calls made together overlap. */
function slowStorage(t: TestContext) {
  const { getItem, setItem, removeItem } = AsyncStorage;
  const pause = () => new Promise((done) => setImmediate(done));
  t.mock.method(AsyncStorage, 'getItem', async (key: string) => (await pause(), getItem(key)));
  t.mock.method(AsyncStorage, 'setItem', async (key: string, value: string) => (await pause(), setItem(key, value)));
  t.mock.method(AsyncStorage, 'removeItem', async (key: string) => (await pause(), removeItem(key)));
}

const PHOTO = 'data:image/jpeg;base64,/9j/4AAQSkZJRg==';
const setWith = (name: string, word: string): MySet => ({
  ...createMySet(name),
  cards: [
    { ...newOwnCard(word), pictures: [{ id: 'p1', label: word, uri: PHOTO }, { id: 'p2', label: 'Star', emoji: '⭐' }], signId: 'eat' },
    { key: 'd1', type: 'deck', deck: 'asl', id: 'water' },
  ],
});
const noPhotos = async () => null;
const content = (over: Partial<ProfileContent> = {}): ProfileContent => ({
  name: 'Sam',
  avatar: '🐻',
  settings: { shuffle: { asl: true } },
  sets: [setWith('Morning', 'Ball')],
  practice: [{ deck: 'abc-animals', id: 'S', times: [1000, 90000] }],
  ...over,
});

test('migration: everything saved before profiles becomes the first profile, under the same keys', async () => {
  const sets = [setWith('Morning', 'Ball'), setWith('Snacks', 'Apple')];
  disk.setItem('heybuddy.sets.v2', JSON.stringify(sets));
  disk.setItem('heybuddy.settings.v1', JSON.stringify({ shuffle: { asl: true, [sets[0].id]: true } }));
  const before = new Map(disk.items);

  const list = await loadProfiles();
  assert.equal(list.profiles.length, 1);
  assert.equal(list.currentId, list.profiles[0].id);
  assert.deepEqual(await loadSets(list.currentId), sets);
  assert.deepEqual(await loadSettings(list.currentId), { shuffle: { asl: true, [sets[0].id]: true } });
  assert.deepEqual(await loadPractice(list.currentId), [], 'no practice marks existed yet');
  for (const [k, v] of before) assert.equal(disk.getItem(k), v, `${k} is not touched`);
  assert.deepEqual(await loadProfiles(), list, 'the next launch finds the same profile');

  await saveSets(list.currentId, [sets[1]]);
  assert.deepEqual(JSON.parse(disk.getItem('heybuddy.sets.v2')!), [sets[1]], 'and later changes go to the original key');
});

test('migration: sets in the oldest format load too, and their old copy stays', async () => {
  const old = JSON.stringify([createCustomSet('Animals', 'animals')]);
  disk.setItem('heybuddy.sets.v1', old);
  const { currentId } = await loadProfiles();
  const [set] = await loadSets(currentId);
  assert.equal(set.name, 'Animals');
  assert.equal(set.cards.length, 26);
  await saveSets(currentId, [set]);
  assert.equal(disk.getItem('heybuddy.sets.v1'), old);
});

test('migration: works when the storage is already full', async () => {
  const sets = [setWith('Morning', 'Ball')];
  disk.setItem('heybuddy.sets.v2', JSON.stringify(sets));
  disk.limit = [...disk.items].reduce((n, [k, v]) => n + k.length + v.length, 0);
  const list = await loadProfiles();
  assert.deepEqual(await loadSets(list.currentId), sets);
  assert.deepEqual(await loadProfiles(), list);
});

test('a new device starts with one empty profile', async () => {
  const list = await loadProfiles();
  assert.equal(list.profiles.length, 1);
  assert.deepEqual(await loadSets(list.currentId), []);
});

test('profiles can be created, renamed, switched and deleted, and are remembered', async () => {
  await loadProfiles();
  let list = await createProfile({ name: '  Sam ', avatar: '🐻' });
  const sam = list.profiles[1];
  assert.deepEqual([sam.name, sam.avatar], ['Sam', '🐻']);
  assert.equal(list.currentId, FIRST_PROFILE_ID, 'making a profile does not switch to it');
  list = await createProfile({ name: '   ', avatar: 'not a picture' });
  assert.deepEqual([list.profiles[2].name, list.profiles[2].avatar], ['Learner 2', AVATARS[0].emoji]);

  list = await updateProfile(sam.id, { name: 'x'.repeat(99), avatar: '🦊' });
  assert.deepEqual(list.profiles[1], { id: sam.id, name: 'x'.repeat(MAX_PROFILE_NAME), avatar: '🦊' });
  assert.equal((await updateProfile(sam.id, { name: ' ', avatar: '🦊' })).profiles[1].name, 'x'.repeat(MAX_PROFILE_NAME), 'a blank name keeps the old one');

  list = await selectProfile(sam.id);
  assert.equal(list.currentId, sam.id);
  assert.deepEqual(await loadProfiles(), list);

  list = await deleteProfile(sam.id);
  assert.equal(list.profiles.length, 2);
  assert.equal(list.currentId, FIRST_PROFILE_ID, 'deleting the current profile moves to another');
  assert.deepEqual(await loadProfiles(), list);
  await assert.rejects(selectProfile(sam.id));
  await assert.rejects(updateProfile(sam.id, { name: 'Sam', avatar: '🐻' }));
});

test('the optional texts about a learner are saved, cut to length and removed again', async () => {
  await loadProfiles();
  const about = { communicates: 'Points and signs', likes: 'Trains' };
  let list = await createProfile({ name: 'Sam', avatar: '🐻', ...about, helps: '  ' });
  const { id } = list.profiles[1];
  assert.deepEqual(list.profiles[1], { id, name: 'Sam', avatar: '🐻', ...about }, 'an empty one is not kept');
  assert.deepEqual(await loadProfiles(), list);

  list = await updateProfile(id, { name: 'Sam', avatar: '🐻', likes: '', helps: ` ${'x'.repeat(999)}` });
  assert.deepEqual(list.profiles[1], { id, name: 'Sam', avatar: '🐻', helps: 'x'.repeat(MAX_ABOUT) });
  assert.deepEqual(await loadProfiles(), list);
});

test('saved profiles load without the optional texts, and with damaged ones', async () => {
  const old = { id: 'first', name: 'Sam', avatar: '🐻' };
  const damaged = { id: 'b', name: 'B', avatar: '🐱', communicates: 3, likes: { a: 1 }, helps: 'y'.repeat(999), other: 'z' };
  disk.setItem('heybuddy.profiles.v1', JSON.stringify({ profiles: [old, damaged], currentId: 'b' }));
  assert.deepEqual(await loadProfiles(), {
    profiles: [old, { id: 'b', name: 'B', avatar: '🐱', helps: 'y'.repeat(MAX_ABOUT) }],
    currentId: 'b',
  });
});

test('each profile has its own sets and settings', async () => {
  const first = (await loadProfiles()).currentId;
  const a = [setWith('A', 'Ball')];
  await saveSets(first, a);
  await saveSettings(first, { shuffle: { asl: true } });
  const b = (await createProfile({ name: 'B', avatar: '🐱' })).profiles[1].id;
  assert.deepEqual(await loadSets(b), [], 'a new profile starts empty');
  assert.deepEqual(await loadSettings(b), { shuffle: {} });

  const bSets = [setWith('B', 'Cat')];
  await saveSets(b, bSets);
  await saveSettings(b, { shuffle: { colors: true } });
  await savePractice(first, [{ deck: 'asl', id: 'water', times: [1] }]);
  assert.deepEqual(await loadPractice(b), []);
  await savePractice(b, [{ deck: 'asl', id: 'eat', times: [2] }]);
  assert.deepEqual(await loadPractice(first), [{ deck: 'asl', id: 'water', times: [1] }]);
  assert.deepEqual(await loadSets(first), a);
  assert.deepEqual(await loadSettings(first), { shuffle: { asl: true } });

  await deleteProfile(b);
  assert.deepEqual(await loadSets(first), a, 'deleting one leaves the other alone');
  assert.ok(![...disk.items.keys()].some((k) => k.includes(b)), 'and removes everything it had');
});

test('deleting the only profile removes all its data and leaves a new empty one', async () => {
  disk.setItem('heybuddy.sets.v1', JSON.stringify([createCustomSet('Old', 'animals')]));
  disk.setItem('heybuddy.sets.v2', JSON.stringify([setWith('A', 'Ball')]));
  disk.setItem('heybuddy.settings.v1', '{"shuffle":{"asl":true}}');
  disk.setItem('heybuddy.practice.v1', '[{"deck":"asl","id":"eat","times":[2]}]');
  await loadProfiles();
  const list = await deleteProfile(FIRST_PROFILE_ID);
  assert.equal(list.profiles.length, 1);
  assert.notEqual(list.currentId, FIRST_PROFILE_ID);
  assert.deepEqual([...disk.items.keys()], ['heybuddy.profiles.v1']);
  assert.deepEqual(await loadSets(list.currentId), []);
});

test('a damaged profile list is rebuilt without losing any learner’s sets', async () => {
  const first = (await loadProfiles()).currentId;
  await saveSets(first, [setWith('A', 'Ball')]);
  const b = (await createProfile({ name: 'B', avatar: '🐱' })).profiles[1].id;
  await saveSets(b, [setWith('B', 'Cat')]);
  for (const bad of ['{"profiles":', '{"profiles":[]}', 'null', '{"profiles":[null,{"id":3}]}']) {
    disk.setItem('heybuddy.profiles.v1', bad);
    assert.deepEqual((await loadProfiles()).profiles.map((p) => p.id), [first, b]);
  }
});

test('a progress file brings a profile back exactly, photos included, as a new profile', async () => {
  const sam = content();
  const legacy = createCustomSet('Colors', 'color-objects');
  sam.sets.push({ id: legacy.id, name: legacy.name, updatedAt: 1, cards: legacy.cards.map((card) => ({ key: card.key, type: 'color', card })) });
  const { text, missingPhotos } = await createBackup(sam, noPhotos);
  assert.equal(missingPhotos, 0);
  assert.ok(text.includes(PHOTO));
  assert.equal(JSON.parse(text).version, BACKUP_VERSION);

  const result = parseBackup(text);
  assert.ok(result.ok);
  assert.deepEqual(result.backup.profile, sam);

  // On the other device, which already has a learner.
  const first = (await loadProfiles()).currentId;
  const theirs = [setWith('Mine', 'Dog')];
  await saveSets(first, theirs);
  const list = await addRestoredProfile(result.backup.profile);
  const added = list.profiles[1];
  assert.deepEqual([added.name, added.avatar], ['Sam', '🐻']);
  assert.deepEqual(await loadSets(added.id), sam.sets);
  assert.deepEqual(await loadSettings(added.id), sam.settings);
  assert.deepEqual(await loadPractice(added.id), sam.practice);
  assert.deepEqual(await loadSets(first), theirs);
});

test('a progress file can replace a profile, and only that one', async () => {
  disk.setItem('heybuddy.sets.v1', JSON.stringify([createCustomSet('Old', 'animals')]));
  const first = (await loadProfiles()).currentId;
  const b = (await createProfile({ name: 'B', avatar: '🐱' })).profiles[1].id;
  await saveSets(b, [setWith('B', 'Cat')]);
  const bSets = await loadSets(b);
  const sam = content();
  const list = await replaceProfile(first, sam);
  assert.deepEqual(list.profiles.map((p) => [p.id, p.name]), [[first, 'Sam'], [b, 'B']]);
  assert.deepEqual(await loadSets(first), sam.sets);
  assert.deepEqual(await loadSettings(first), sam.settings);
  assert.deepEqual(await loadPractice(first), sam.practice);
  assert.equal(disk.getItem('heybuddy.sets.v1'), null);
  assert.deepEqual(await loadSets(b), bSets);
  await assert.rejects(replaceProfile('gone', sam));
});

test('the optional texts travel in the progress file, and files without them still load', async () => {
  const about = { communicates: 'Points and signs', helps: 'A quiet room' };
  const parse = (text: string) => {
    const result = parseBackup(text);
    assert.ok(result.ok);
    return result.backup.profile;
  };
  const plain = content();
  const sam = { ...plain, ...about };
  const { text } = await createBackup(sam, noPhotos);
  assert.deepEqual(parse(text), sam);

  const first = (await loadProfiles()).currentId;
  const added = (await addRestoredProfile(parse(text))).profiles[1];
  assert.deepEqual(added, { id: added.id, name: 'Sam', avatar: '🐻', ...about });
  const replaced = (await replaceProfile(first, parse(text))).profiles[0];
  assert.deepEqual(replaced, { id: first, name: 'Sam (2)', avatar: '🐻', ...about });

  const old = parse((await createBackup(plain, noPhotos)).text);
  assert.deepEqual(old, plain);
  assert.deepEqual((await replaceProfile(first, old)).profiles[0], { id: first, name: 'Sam (2)', avatar: '🐻' }, 'nothing of the replaced learner stays');

  const file = JSON.parse(text);
  Object.assign(file.profile, { communicates: 3, likes: 'x'.repeat(999), other: 'z' });
  assert.deepEqual(parse(JSON.stringify(file)), { ...plain, likes: 'x'.repeat(MAX_ABOUT), helps: about.helps });
});

test('a restore that does not fit changes nothing', async () => {
  const first = (await loadProfiles()).currentId;
  await saveSets(first, [setWith('A', 'Ball')]);
  await saveSettings(first, { shuffle: { asl: true } });
  const before = new Map(disk.items);
  const used = [...disk.items].reduce((n, [k, v]) => n + k.length + v.length, 0);
  const files = [
    content({ sets: [setWith('Big', 'Ball'), setWith('Big 2', 'Cat')] }),
    // Smaller sets, but more of everything else: undoing it has to make room for the old sets first.
    content({
      sets: [],
      settings: { shuffle: Object.fromEntries(Array.from({ length: 15 }, (_, i) => [`deck-${i}`, true])) },
      practice: [{ deck: 'asl', id: 'eat', times: Array(40).fill(1000) }],
    }),
  ];
  // Try every amount of free room, so that each write in turn is the one that fails.
  for (const file of files) {
    for (const restore of [() => addRestoredProfile(file), () => replaceProfile(first, file)]) {
      let failed = 0;
      for (let room = 0; room < 1500; room += 10) {
        disk.limit = used + room;
        const ok = await restore().then(() => true, () => false);
        if (!ok) {
          failed += 1;
          assert.deepEqual(new Map(disk.items), before, `with room for ${room}`);
        }
        disk.items = new Map(before);
      }
      assert.ok(failed > 0 && failed < 150);
    }
  }
});

test('a restore that could not be read back fails and changes nothing', async () => {
  const first = (await loadProfiles()).currentId;
  await saveSets(first, [setWith('A', 'Ball')]);
  const before = new Map(disk.items);
  disk.readLimit = 2000;
  const photo = `data:image/jpeg;base64,${'A'.repeat(3000)}`;
  const big = setWith('Big', 'Ball');
  assert.ok(big.cards[0].type === 'own');
  big.cards[0].pictures[0].uri = photo;
  const files = [
    content({ sets: [big] }),
    content({ settings: { shuffle: { ['x'.repeat(3000)]: true } } }),
    content({ practice: [{ deck: 'asl', id: 'eat', times: Array(1000).fill(1000) }] }),
  ];
  for (const file of files) {
    await assert.rejects(addRestoredProfile(file));
    assert.deepEqual(new Map(disk.items), before);
    await assert.rejects(replaceProfile(first, file));
    assert.deepEqual(new Map(disk.items), before);
  }
});

test('a save that could not be read back keeps what was stored', async (t) => {
  slowStorage(t);
  disk.readLimit = 2000;
  const sets = [setWith('A', 'Ball')];
  const tooBig = 'x'.repeat(3000);
  const marks = [{ deck: 'asl', id: 'eat', times: [1] }];
  const saveAllTooBig = async () => {
    await assert.rejects(saveSets('sam', [...sets, setWith(tooBig, 'Cat')]));
    await assert.rejects(saveSettings('sam', { shuffle: { [tooBig]: true } }));
    await assert.rejects(savePractice('sam', [{ deck: 'asl', id: tooBig, times: [1] }]));
  };
  await saveAllTooBig();
  assert.equal(disk.items.size, 0, 'a first save leaves nothing behind');

  await saveSets('sam', sets);
  await saveSettings('sam', { shuffle: { asl: true } });
  await savePractice('sam', marks);
  await saveAllTooBig();
  assert.deepEqual(await loadSets('sam'), sets);
  assert.deepEqual(await loadSettings('sam'), { shuffle: { asl: true } });
  assert.deepEqual(await loadPractice('sam'), marks);
});

test('saves made in quick succession all work, and the last one counts', async (t) => {
  slowStorage(t);
  const versions = ['B', 'Ba', 'Bal', 'Ball'].map((word) => [setWith('A', word)]);
  await Promise.all(versions.map((sets) => saveSets('sam', sets)));
  assert.deepEqual(await loadSets('sam'), versions[3]);

  disk.readLimit = 2000;
  const failed = assert.rejects(saveSets('sam', [setWith('x'.repeat(3000), 'Ball')]));
  const saved = saveSets('sam', versions[0]);
  await Promise.all([failed, saved]);
  assert.deepEqual(await loadSets('sam'), versions[0], 'undoing a failed save does not undo a later one');

  const pending = saveSets('sam', versions[1]);
  await Promise.all([pending, removeProfileData('sam')]);
  assert.equal(disk.items.size, 0, 'a save still running does not bring back deleted data');
});

test('stored data that can’t be read is an error, not an empty profile', async () => {
  const { id } = (await createProfile({ name: 'Sam', avatar: '🐻' })).profiles[1];
  const loads = [['sets.v2', loadSets], ['settings.v1', loadSettings], ['practice.v1', loadPractice]] as const;
  for (const [key, load] of loads) {
    disk.setItem(`heybuddy.${key}.${id}`, '[{"id":');
    await assert.rejects(load(id), `${key} is damaged`);
    disk.setItem(`heybuddy.${key}.${id}`, '[]');
    await load(id);
    disk.readLimit = 1;
    await assert.rejects(load(id), `${key} can't be read`);
    disk.readLimit = Infinity;
  }
  disk.setItem('heybuddy.sets.v1', '[{"id":');
  await assert.rejects(loadSets(FIRST_PROFILE_ID), 'the oldest format too');
});

test('photos kept as separate files are put into the progress file, and unreadable ones are counted', async () => {
  const set = setWith('S', 'Ball');
  const card = set.cards[0];
  assert.ok(card.type === 'own');
  card.pictures = [{ id: '1', label: 'A', uri: 'file:///a.jpg' }, { id: '2', label: 'B', uri: 'file:///gone.jpg' }, { id: '3', label: 'C', emoji: '⭐' }];
  const read = async (uri: string) => {
    if (uri.includes('gone')) throw new Error('no such file');
    return PHOTO;
  };
  const { text, missingPhotos } = await createBackup(content({ sets: [set] }), read);
  assert.equal(missingPhotos, 1);
  assert.ok(!text.includes('file://'));
  const result = parseBackup(text);
  assert.ok(result.ok);
  const back = result.backup.profile.sets[0].cards[0];
  assert.deepEqual(back.type === 'own' && back.pictures, [{ id: '1', label: 'A', uri: PHOTO }, { id: '3', label: 'C', emoji: '⭐' }]);
});

test('foreign, damaged and newer files are refused with a plain message', async () => {
  const { text } = await createBackup(content(), noPhotos);
  const problem = (t: string) => {
    const r = parseBackup(t);
    return r.ok ? 'accepted' : r.problem;
  };
  const edited = (change: (file: any) => void) => {
    const file = JSON.parse(text);
    change(file);
    return problem(JSON.stringify(file));
  };
  for (const t of ['', 'hello', 'null', '[]', '3', '{"name":"other app"}', '\u0000\u0001PNG']) assert.equal(problem(t), PROBLEMS.foreign, t);
  assert.equal(problem(text.slice(0, -40)), PROBLEMS.damaged);
  assert.equal(edited((f) => (f.version = BACKUP_VERSION + 1)), PROBLEMS.newer);
  assert.equal(edited((f) => delete f.version), PROBLEMS.damaged);
  for (const bad of [undefined, null, 'Sam', [], {}]) assert.equal(edited((f) => (f.profile = bad)), PROBLEMS.damaged);
  assert.equal(edited((f) => (f.profile = [f.profile])), PROBLEMS.damaged);
  assert.equal(edited((f) => delete f.profile.name), PROBLEMS.damaged);
  assert.equal(edited((f) => delete f.profile.sets), PROBLEMS.damaged);
  assert.equal(edited((f) => delete f.profile.sets[0].id), PROBLEMS.damaged);
  assert.equal(edited((f) => (f.profile.sets[0].cards[0].type = 'what')), PROBLEMS.damaged);
  assert.equal(edited((f) => delete f.profile.sets[0].cards[0].pictures[0].id), PROBLEMS.damaged);
  assert.equal(edited((f) => delete f.profile.practice), PROBLEMS.damaged);
  assert.equal(edited((f) => (f.profile.practice[0].times[0] = 'x')), PROBLEMS.damaged);
  assert.equal(problem('\uFEFF' + text), 'accepted');
});

test('a file can’t make the app fetch a picture from the internet', async () => {
  const { text } = await createBackup(content(), noPhotos);
  for (const uri of ['https://example.com/a.jpg', '//example.com/a.jpg', 'file:///etc/passwd', 'data:image/svg+xml;base64,AAAA', 'data:text/html;base64,AAAA']) {
    const result = parseBackup(text.replace(PHOTO, uri));
    assert.ok(!result.ok && result.problem === PROBLEMS.damaged, uri);
  }
});

test('progress files get a clear, safe name', () => {
  const day = new Date(2026, 0, 5);
  assert.equal(backupFileName('Sam', day), 'heybuddy-sam-2026-01-05.json');
  assert.equal(backupFileName('../José  B/', day), 'heybuddy-josé-b-2026-01-05.json');
  assert.equal(backupFileName('🐻', day), 'heybuddy-2026-01-05.json');
});

test('every profile picture is bundled', () => {
  require.extensions['.svg'] = (module, file) => {
    module.exports = file;
  };
  const { EMOJI_ASSETS } = require('@/data/emoji-assets') as { EMOJI_ASSETS: Record<string, unknown> };
  for (const a of AVATARS) assert.ok(EMOJI_ASSETS[a.emoji], a.label);
});

test('a blank nickname never repeats one already in use', async () => {
  const blank = { name: '', avatar: '' };
  await loadProfiles();
  const second = (await createProfile(blank)).profiles[1];
  await createProfile(blank);
  await deleteProfile(second.id);
  const { profiles } = await createProfile(blank);
  assert.deepEqual(profiles.map((p) => p.name), ['Learner 1', 'Learner 3', 'Learner 2']);
});

test('a loaded profile never gets the name of another profile', async () => {
  const names = (list: { profiles: { name: string }[] }) => list.profiles.map((p) => p.name);
  const first = (await loadProfiles()).currentId;
  const file = content({ name: 'Learner 1' });
  assert.deepEqual(names(await addRestoredProfile(file)), ['Learner 1', 'Learner 1 (2)']);
  const list = await addRestoredProfile(file);
  assert.deepEqual(names(list), ['Learner 1', 'Learner 1 (2)', 'Learner 1 (3)']);
  assert.deepEqual(names(await addRestoredProfile(content({ name: 'Learner 1 (2)' }))).at(-1), 'Learner 1 (4)');

  assert.equal(names(await replaceProfile(list.profiles[1].id, content({ name: 'Learner 1' })))[1], 'Learner 1 (2)');
  assert.equal(names(await replaceProfile(first, file))[0], 'Learner 1', 'a profile keeps its own name');
  assert.equal((await loadProfiles()).profiles[1].name, 'Learner 1 (2)');

  const long = content({ name: 'x'.repeat(MAX_PROFILE_NAME) });
  await addRestoredProfile(long);
  const shortened = names(await addRestoredProfile(long)).at(-1)!;
  assert.equal(shortened, `${'x'.repeat(MAX_PROFILE_NAME - 4)} (2)`);

  // A name an adult types is theirs to choose.
  assert.equal(names(await createProfile({ name: 'Learner 1', avatar: '🐻' })).at(-1), 'Learner 1');
});
