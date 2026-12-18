/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';

/** A phone's files, by path. */
const files = new Map<string, string>();
const folders = new Set<string>();

class Directory {
  path: string;
  constructor(...parts: string[]) {
    this.path = parts.join('/');
  }
  get exists() {
    return folders.has(this.path);
  }
  create() {
    if (this.exists) throw new Error('already exists');
    folders.add(this.path);
  }
  delete() {
    if (!folders.delete(this.path)) throw new Error('no such folder');
    for (const path of [...files.keys()]) if (path.startsWith(`${this.path}/`)) files.delete(path);
  }
}
class File {
  uri: string;
  constructor(folder: Directory, name: string) {
    this.uri = `${folder.path}/${name}`;
  }
  create() {
    files.set(this.uri, '');
  }
  async write(text: string) {
    files.set(this.uri, text);
  }
}
const shared: string[] = [];
const replaceModule = (name: string, exports: unknown) => {
  const path = require.resolve(name);
  require.cache[path] = { id: path, filename: path, loaded: true, exports } as NodeJS.Module;
};
replaceModule('expo-file-system', { Directory, File, Paths: { cache: 'cache' } });
replaceModule('expo-document-picker', {});
replaceModule('expo-sharing', { isAvailableAsync: async () => true, shareAsync: async (uri: string) => void shared.push(files.get(uri)!) });

test('shared progress files can be cleared from the phone, and saving works again after', async () => {
  const { clearSavedFiles, giveFile } = require('@/lib/backup-file') as typeof import('@/lib/backup-file');
  clearSavedFiles();
  files.set('cache/other.jpg', 'other');
  assert.equal(await giveFile('heybuddy-sam.json', 'Sam'), true);
  assert.equal(await giveFile('heybuddy-ana.json', 'Ana'), true);
  assert.deepEqual(shared, ['Sam', 'Ana']);
  assert.deepEqual([...files.keys()], ['cache/other.jpg', 'cache/progress-files/heybuddy-ana.json']);
  clearSavedFiles();
  assert.deepEqual([...files.keys()], ['cache/other.jpg']);
  await giveFile('heybuddy-sam.json', 'Sam');
  assert.equal(files.get('cache/progress-files/heybuddy-sam.json'), 'Sam');
});
