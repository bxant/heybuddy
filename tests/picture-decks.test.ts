/// <reference types="node" />
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

import { ASL_ESSENTIALS, ASL_STARTER } from '@/data/asl';
import { commonsLetter } from '@/data/credit-sources';
import { NOT_OKAY_BEHAVIORS, OKAY_BEHAVIORS } from '@/data/behavior';
import { mediaFor, PLACEHOLDER, type MediaAsset } from '@/lib/card-media';
import { PICTURE_DECK_IDS, PICTURE_DECKS, pictureBackText } from '@/lib/picture-decks';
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
  assert.equal(PICTURE_DECKS.asl.cards.length, ASL_STARTER.length + ASL_ESSENTIALS.length);
});

test('the ASL deck has about 50 everyday signs after the first five, each once', () => {
  assert.ok(ASL_ESSENTIALS.length >= 45 && ASL_ESSENTIALS.length <= 55, `${ASL_ESSENTIALS.length} signs`);
  for (const w of ['Yes', 'No', 'More', 'Stop', 'Help', 'Please', 'Thank you', 'All done', 'Eat', 'Drink', 'Mom', 'Dad', 'Happy', 'Sad']) {
    assert.ok(ASL_ESSENTIALS.some((c) => c.word === w), w);
  }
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

test('behavior decks: coping cards are okay behaviors; every not-okay card flips to an okay replacement', () => {
  const okay = OKAY_BEHAVIORS.map((c) => c.label);
  for (const l of ['Squeeze a pillow', 'Press hands together', 'Ask for a break']) assert.ok(okay.includes(l), l);
  for (const c of NOT_OKAY_BEHAVIORS) {
    assert.ok(OKAY_BEHAVIORS.some((o) => o.id === c.insteadId), `${c.id} -> ${c.insteadId}`);
  }
  for (const c of PICTURE_DECKS['not-okay-behaviors'].cards) assert.ok(c.instead, `${c.id} has a replacement`);
  const insteadOf = (id: string) => PICTURE_DECKS['not-okay-behaviors'].cards.find((c) => c.id === id)?.instead?.label;
  assert.equal(insteadOf('hitting'), 'Gentle hands');
  assert.equal(insteadOf('yelling'), 'Quiet voice');
  assert.equal(insteadOf('throwing'), 'Ask for a break');
  // The okay deck stays a deck of its own.
  assert.equal(PICTURE_DECKS['okay-behaviors'].cards.length, OKAY_BEHAVIORS.length);
});

test('no behavior card is about self-injury, blood or injury', () => {
  const banned = /self|myself|head.?bang|bang.*head|blood|injur|wound|cut|scratch|hurt/i;
  for (const c of [...OKAY_BEHAVIORS, ...NOT_OKAY_BEHAVIORS]) {
    assert.ok(!banned.test(c.label) && !banned.test(c.id), c.label);
  }
});

test('the back names the label, or the okay replacement', () => {
  for (const id of PICTURE_DECK_IDS) {
    for (const card of PICTURE_DECKS[id].cards) {
      const back = pictureBackText(card);
      if (card.instead) assert.ok(back.includes(card.instead.label.toLowerCase()), `${id}/${card.id} back`);
      else assert.equal(back, card.label);
    }
  }
  const pushing = PICTURE_DECKS['not-okay-behaviors'].cards.find((c) => c.id === 'pushing')!;
  assert.equal(pictureBackText(pushing), 'Instead of pushing: gentle hands.');
});

test('a card missing from its manifest falls back to the placeholder', () => {
  assert.deepEqual(mediaFor({}, 'anything'), PLACEHOLDER);
  assert.deepEqual(mediaFor({ a: { type: 'emoji', emoji: '🙏' } }, 'a'), { type: 'emoji', emoji: '🙏' });
});

// Loading a manifest fails when a file it names is missing.
test('each deck manifest loads and has one entry per card', () => {
  const manifests = loadManifests('personal');
  for (const id of PICTURE_DECK_IDS) {
    assert.deepEqual(Object.keys(manifests[id]).sort(), PICTURE_DECKS[id].cards.map((c) => c.id).sort(), `${id} manifest keys`);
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
  const held = ['cards/asl/hello.mp4', 'cards/asl/hello.jpg', 'cards/okay-behaviors/share.png', 'cards/not-okay-behaviors/hitting.png'];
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
    assert.ok(clip.includes('avc1'), `${id}.mp4 is H.264`);
    assert.ok(!clip.includes('mp4a') && !clip.includes('soun'), `${id}.mp4 has no sound track`);
    return clip.toString('base64');
  });
  assert.equal(new Set(clips).size, clips.length, 'no two words share a clip');
  // Nothing unused is left in the folder.
  assert.equal(fs.readdirSync(dir).length, 2 * clips.length + 1);
});
