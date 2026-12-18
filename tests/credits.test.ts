/// <reference types="node" />
import assert from 'node:assert/strict';
import fs from 'node:fs';
import Module from 'node:module';
import path from 'node:path';
import { test } from 'node:test';

import { APP_CREDIT, CREDIT_SOURCES } from '@/data/credit-sources';
import type { CardMedia, MediaManifest } from '@/lib/card-media';
import { creditSections, type CreditSection } from '@/lib/credits';
import { PICTURE_DECK_IDS, type PictureDeckId } from '@/lib/picture-decks';
import { isPictureAllowed } from '../edition';

// npm test runs from the project root.
const ROOT = process.cwd();
const CARDS = path.join(ROOT, 'assets/cards');
const read = (f: string) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const ASSET = /\.(png|jpe?g|webp|gif|svg|mp4|webm|mov|mp3|m4a|wav|ttf|otf|woff2?)$/i;

const walk = (dir: string): string[] =>
  fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((d) => {
    const p = `${dir}/${d.name}`;
    return d.isDirectory() ? walk(p) : [p];
  });

/** The real manifests as an edition's bundle sees them: a file is its path, or null when it is left out. */
function loadManifests(edition: string): Record<PictureDeckId, MediaManifest> {
  const extensions = (Module as unknown as { _extensions: Record<string, (m: NodeModule, file: string) => void> })._extensions;
  for (const ext of ['.png', '.jpg', '.svg', '.mp4']) {
    extensions[ext] = (m, file) => {
      m.exports = isPictureAllowed(file, edition) ? file : null;
    };
  }
  for (const key of Object.keys(require.cache)) if (key.startsWith(CARDS)) delete require.cache[key];
  return Object.fromEntries(
    PICTURE_DECK_IDS.map((id) => [id, require(path.join(CARDS, id, 'manifest.ts')).default]),
  ) as Record<PictureDeckId, MediaManifest>;
}

const filesOf = (media: CardMedia) => {
  const all = media.type === 'image' ? [media.src] : media.type === 'sequence' ? media.frames : media.type === 'video' ? [media.src, media.poster] : [];
  return (all as unknown as string[]).map((f) => path.relative(CARDS, f));
};

/** Bundled card file -> the credit line the screen shows for it. */
function creditedFiles(manifests: Record<PictureDeckId, MediaManifest>, sections: CreditSection[]) {
  const out = new Map<string, { source: string; card: string; title: string; url?: string }>();
  for (const s of sections) {
    for (const { key, card, title, url } of s.items) {
      const [deck, id] = key.split('/') as [PictureDeckId, string];
      for (const f of filesOf(manifests[deck][id])) out.set(f, { source: s.id, card, title, url });
    }
  }
  return out;
}

for (const edition of ['personal', 'commercial']) {
  test(`${edition}: every bundled picture and clip has a credit, and nothing else does`, () => {
    const manifests = loadManifests(edition);
    const bundled = walk('assets/cards').filter((f) => ASSET.test(f) && isPictureAllowed(path.join(ROOT, f), edition));
    assert.ok(bundled.length > 0);
    const credited = creditedFiles(manifests, creditSections(manifests));
    assert.deepEqual([...credited.keys()].sort(), bundled.map((f) => path.relative('assets/cards', f)).sort());
  });
}

test('the open-art edition names only the sources it bundles', () => {
  const ids = (edition: string) => creditSections(loadManifests(edition)).map((s) => s.id);
  assert.deepEqual(ids('personal'), ['twemoji', 'arasaac', 'signbank', 'popsign', 'alphabet', 'font', 'icons']);
  assert.deepEqual(ids('commercial'), ['twemoji', 'alphabet', 'font', 'icons']);
});

test('each picture and clip is credited as in CREDITS.md', () => {
  const manifests = loadManifests('personal');
  const credited = creditedFiles(manifests, creditSections(manifests));
  const md = read('CREDITS.md');
  const rows = [...md.matchAll(/^\| `([^`]+)` \| ([^|]+) \| \[([^\]]+)\]\(([^)]+)\)/gm)];
  const listed = new Map<string, { card: string; title: string; url: string }>();
  for (const [, file, card, title, url] of rows) {
    const line = { card, title, url };
    if (file.startsWith('assets/cards/')) listed.set(file.slice('assets/cards/'.length), line);
    else if (file.endsWith('.svg')) listed.set(`asl-alphabet/${file}`, line);
    else for (const ext of ['mp4', 'jpg']) listed.set(`asl/${file}.${ext}`, line);
  }
  for (const [file, { source, card, title, url }] of credited) {
    if (source === 'popsign' || source === 'contributed') {
      // No page of its own to link, so CREDITS.md may describe it in prose: it has to name the file and the credit.
      const name = path.parse(file).name;
      assert.ok(md.includes(`\`${name}\``) || md.includes(path.basename(file)), `${file} is not in CREDITS.md`);
      assert.ok(md.includes(title), `${file}: "${title}" is not in CREDITS.md`);
      continue;
    }
    assert.deepEqual(listed.get(file), { card, title, url }, file);
    listed.delete(file);
  }
  assert.deepEqual([...listed.keys()], [], 'CREDITS.md lists files the app does not bundle');
});

test('the credit texts and links match CREDITS.md', () => {
  const plain = (s: string) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*`]/g, '').replace(/\s+/g, ' ');
  const credits = plain(read('CREDITS.md'));
  const urls = read('CREDITS.md') + read('assets/fonts/OFL-CabinSketch.txt');
  for (const [id, s] of Object.entries(CREDIT_SOURCES)) {
    for (const text of [s.attribution ?? '', ...s.notes.map((n) => n.text)]) assert.ok(credits.includes(text), `${id}: ${text}`);
    for (const url of [s.license?.url, ...s.links.map((l) => l.url)]) if (url) assert.ok(urls.includes(url), `${id}: ${url}`);
  }
  assert.ok(credits.includes(APP_CREDIT.text));
  assert.ok(read('LICENSE').includes(APP_CREDIT.copyright));
});

test('the required ARASAAC sentence is shown word for word', () => {
  assert.equal(
    CREDIT_SOURCES.arasaac.attribution,
    'The pictographic symbols used are the property of the Government of Aragón and have been created by Sergio Palao for ARASAAC (https://arasaac.org), that distributes them under Creative Commons License BY-NC-SA.',
  );
});

test('every other bundled file is Twemoji, the font or the template icons', () => {
  // A new kind of asset needs its own section in src/data/credit-sources.ts, and then a line here.
  const creditedAs = (f: string) =>
    /^assets\/emoji\/[0-9a-f-]+\.svg$/.test(f) || f === 'assets/fonts/CabinSketch_700Bold.ttf' || /^assets\/(images|expo\.icon)\//.test(f);
  const inFolders = walk('assets').filter((f) => ASSET.test(f) && !f.startsWith('assets/cards/'));
  assert.deepEqual(inFolders.filter((f) => !creditedAs(f)), []);
  for (const file of walk('src').filter((f) => /\.(tsx?|js)$/.test(f))) {
    const text = read(file).replace(/\/\*[\s\S]*?\*\//g, '');
    for (const [, ref] of text.matchAll(/(?:require\(|from |import )\s*['"]([^'"]+)['"]/g)) {
      if (ASSET.test(ref)) assert.ok(ref.startsWith('@/assets/') && creditedAs(ref.slice(2)), `${file}: ${ref}`);
    }
  }
});
