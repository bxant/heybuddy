/// <reference types="node" />
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

import { ASL_ESSENTIALS, ASL_MORE, ASL_SIGNS, ASL_STARTER, SIGN_TOPICS } from '@/data/asl';
import { commonsLetter } from '@/data/credit-sources';
import { mediaFor, PLACEHOLDER, type MediaAsset } from '@/lib/card-media';
import { PICTURE_DECK_IDS, PICTURE_DECKS } from '@/lib/picture-decks';
import { getEdition, isPictureAllowed, readClearance } from '../edition';
import { loadManifests } from './manifests';

// npm test runs from the project root.
const ROOT = process.cwd();

test('one ASL word deck: Hungry, Sleepy, Shower, Restroom, Water come first, in that order', () => {
  const ids = PICTURE_DECK_IDS.filter((id) => PICTURE_DECKS[id].kind === 'asl');
  assert.deepEqual(ids, ['asl']);
  const first = ['Hungry', 'Sleepy', 'Shower', 'Restroom', 'Water'];
  assert.deepEqual(ASL_STARTER.map((c) => c.word), first);
  assert.deepEqual(PICTURE_DECKS.asl.cards.slice(0, 5).map((c) => c.label), first);
  assert.equal(PICTURE_DECKS.asl.cards.length, ASL_STARTER.length + ASL_ESSENTIALS.length + ASL_MORE.length);
});

/** The deck before it grew. Saved sets and practice notes point to these ids. */
const FIRST_56 =
  'hungry sleepy shower restroom water hello goodbye i-love-you name nice sorry more help stop please thank-you all-done yes no ' +
  'want eat drink food milk play wait go sit stand slow happy sad angry tired scared good bad like dont-like ok me you my mom dad ' +
  'friend what where who why how understand dont-understand dont-know red yellow';

test('the ASL deck keeps its first 56 signs, in order, and adds the rest after them', () => {
  assert.deepEqual(ASL_SIGNS.slice(0, 56).map((s) => s.id), FIRST_56.split(' '));
  assert.equal(ASL_SIGNS.length, 500);
  // The deck had 311 signs, from Hungry to Not, before the last 189 were added after them.
  assert.equal(ASL_SIGNS[310].id, 'not');
  assert.equal(createHash('sha256').update(ASL_SIGNS.slice(0, 311).map((s) => s.id).join(' ')).digest('hex').slice(0, 16), '6aea8c142d02da93');
  assert.equal(new Set(ASL_SIGNS.map((s) => s.word.toLowerCase())).size, ASL_SIGNS.length, 'each word once');
});

test('every topic has signs, and every sign has one of the topics', () => {
  const topics = SIGN_TOPICS.map((t) => t.id);
  assert.deepEqual([...new Set(ASL_SIGNS.map((s) => s.topic))].sort(), [...topics].sort());
});

test('the ASL alphabet deck has A to Z in order, each with its own real picture', () => {
  const deck = PICTURE_DECKS['asl-alphabet'];
  assert.equal(deck.cards.map((c) => c.label).join(''), 'ABCDEFGHIJKLMNOPQRSTUVWXYZ');
  const dir = path.join(ROOT, 'assets/cards/asl-alphabet');
  const manifest = loadManifests('personal')['asl-alphabet'];
  const pictures = deck.cards.map((c) => {
    const media = manifest[c.id];
    assert.ok(media?.type === 'image', `${c.label} has a picture`);
    const file = String(media.src);
    assert.equal(path.join(path.dirname(file), path.parse(file).name), path.join(dir, c.id), `${c.label} has a picture named after it`);
    return fs.readFileSync(file, 'utf8');
  });
  assert.equal(new Set(pictures).size, 26, 'no two letters share a picture');
});

test('card ids are unique within each deck', () => {
  for (const id of PICTURE_DECK_IDS) {
    const ids = PICTURE_DECKS[id].cards.map((c) => c.id);
    assert.equal(new Set(ids).size, ids.length, id);
  }
});

test('a card missing from its manifest falls back to the placeholder', () => {
  assert.deepEqual(mediaFor({}, 'anything'), PLACEHOLDER);
  assert.deepEqual(mediaFor({ a: { type: 'emoji', emoji: '🙏' } }, 'a'), { type: 'emoji', emoji: '🙏' });
});

// Loading a manifest fails when a file it names is missing.
test('each deck manifest loads and has one entry per card', () => {
  const manifests = loadManifests('personal');
  for (const id of PICTURE_DECK_IDS) {
    assert.deepEqual(Object.keys(manifests[id]).sort(), [...PICTURE_DECKS[id].cards, ...(PICTURE_DECKS[id].notInDeck ?? [])].map((c) => c.id).sort(), `${id} manifest keys`);
  }
});

test('the edition is personal unless HEYBUDDY_EDITION says otherwise; a typo is an error', () => {
  assert.equal(getEdition(''), 'personal');
  assert.equal(getEdition('commercial'), 'commercial');
  assert.throws(() => getEdition('comercial'), /personal, commercial/);
});

test('clearance: only files whose every entry says commercial: true are cleared', () => {
  const { cleared, uncleared } = readClearance(`
    a: { type: 'image', src: require('./a.png'), commercial: true },
    b: { type: 'image', src: require('./b.png'), commercial: false }, // commercial: true
    c: { type: 'image', src: require('./c.png') },
    d: { type: 'sequence', frames: [require('./d-1.png'), require('./a2.png')], commercial: true },
    e: { type: 'image', src: require('./a2.png'), commercial: false },
    // f: { type: 'image', src: require('./f.png'), commercial: true },
  `);
  assert.deepEqual(cleared, ['a.png', 'd-1.png']);
  assert.deepEqual(uncleared, ['b.png', 'c.png', 'a2.png']);
});

test('personal has every picture; commercial has only the cleared ones', () => {
  const file = (f: string) => path.join(ROOT, 'assets', f);
  const held = ['cards/asl/hello.mp4', 'cards/asl/hello.jpg', 'cards/picture-cards/squeeze-pillow.png'];
  const cleared = ['cards/asl-alphabet/a.svg', 'cards/asl-alphabet/z.svg', 'emoji/1f64f.svg'];
  for (const f of [...held, ...cleared]) assert.ok(isPictureAllowed(file(f), 'personal'), f);
  for (const f of held) assert.ok(!isPictureAllowed(file(f), 'commercial'), f);
  for (const f of cleared) assert.ok(isPictureAllowed(file(f), 'commercial'), f);
  // A file no manifest names is not cleared.
  assert.ok(!isPictureAllowed(file('cards/asl/unlisted.jpg'), 'commercial'));
});

test('a card whose picture (or any frame) the edition leaves out shows the placeholder', () => {
  const leftOut = null as unknown as MediaAsset;
  const credit = commonsLetter('A');
  assert.deepEqual(mediaFor({ a: { type: 'image', src: leftOut, credit, commercial: false } }, 'a'), PLACEHOLDER);
  assert.deepEqual(mediaFor({ a: { type: 'sequence', frames: [1, leftOut], credit, commercial: false } }, 'a'), PLACEHOLDER);
  assert.deepEqual(mediaFor({ a: { type: 'video', src: 1, poster: leftOut, credit, commercial: false } }, 'a'), PLACEHOLDER);
  const kept = { type: 'image', src: 1, credit, commercial: true } as const;
  assert.deepEqual(mediaFor({ a: kept }, 'a'), kept);
});

/** Signs waiting for a clip of a consenting signer. Each is listed in docs/HELP-WANTED.md. */
const SIGNS_WITHOUT_CLIP = ['dont-understand'];
/** Also waiting for a clip: spelled meanwhile with the ASL ABC deck's drawings, which both editions may use. */
const SIGNS_AS_DRAWINGS: Record<string, string> = { ok: 'ok' };

test('a fingerspelled sign without a clip shows its letters in order, in both editions', () => {
  for (const edition of ['personal', 'commercial']) {
    const { asl } = loadManifests(edition);
    for (const [id, letters] of Object.entries(SIGNS_AS_DRAWINGS)) {
      const media = mediaFor(asl, id);
      assert.ok(media.type === 'sequence', `${edition}: ${id}`);
      const files = [...letters].map((l) => path.join(ROOT, `assets/cards/asl-alphabet/${l}.svg`));
      assert.deepEqual(media.frames, files);
      assert.ok(fs.readFileSync(path.join(ROOT, 'CREDITS.md'), 'utf8').includes(media.credit.title), media.credit.title);
    }
  }
});

function mp4Boxes(file: Buffer): string[] {
  const boxes: string[] = [];
  let at = 0;
  while (at < file.length) {
    const size = at + 8 <= file.length ? file.readUInt32BE(at) : 0;
    if (size < 8 || at + size > file.length) return [...boxes, `broken at byte ${at}`];
    boxes.push(file.toString('latin1', at + 4, at + 8));
    at += size;
  }
  return boxes;
}

test('every ASL word has its own small, silent clip and poster, or is a known card without one', () => {
  const dir = path.join(ROOT, 'assets/cards/asl');
  const manifest = loadManifests('personal').asl;
  const waiting = Object.keys(manifest).filter((id) => manifest[id].type === 'placeholder');
  assert.deepEqual(waiting, SIGNS_WITHOUT_CLIP);
  const withClip = PICTURE_DECKS.asl.cards.filter((c) => !waiting.includes(c.id) && !(c.id in SIGNS_AS_DRAWINGS));
  const clips = withClip.map(({ id }) => {
    const media = manifest[id];
    assert.ok(media?.type === 'video', id);
    const src = path.join(dir, `${id}.mp4`);
    const poster = path.join(dir, `${id}.jpg`);
    assert.deepEqual([media.src, media.poster, media.commercial], [src, poster, false], id);
    for (const f of [src, poster]) assert.ok(!isPictureAllowed(f, 'commercial'), f);
    const clip = fs.readFileSync(src);
    assert.ok(clip.length < 300 * 1024, `${id}.mp4 is ${clip.length} bytes`);
    assert.deepEqual(mp4Boxes(clip), ['ftyp', 'moov', 'free', 'mdat'], `${id}.mp4 is a whole MP4`);
    assert.ok(clip.includes('avc1'), `${id}.mp4 is H.264`);
    assert.ok(!clip.includes('mp4a') && !clip.includes('soun'), `${id}.mp4 has no sound track`);
    return clip.toString('base64');
  });
  assert.equal(new Set(clips).size, clips.length, 'no two words share a clip');
  // Nothing unused is left in the folder.
  assert.equal(fs.readdirSync(dir).length, 2 * clips.length + 1);
});
