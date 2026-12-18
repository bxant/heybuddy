/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { contributed } from '@/data/credit-sources';
import { ASL_SIGNS } from '@/data/asl';
import { isPlaceholder, type MediaManifest } from '@/lib/card-media';
import { addSign, boardSigns, MAX_SIGNS, phraseText } from '@/lib/phrase';
import type { Sign } from '@/lib/word-sets';

const clips = (src: number): MediaManifest =>
  Object.fromEntries(ASL_SIGNS.map((s) => [s.id, { type: 'video', src, poster: src, credit: contributed('Test clip, CC BY 4.0'), commercial: false }]));
const signs = boardSigns(clips(1));
const sign = (id: string) => signs.find((s) => s.id === id)!;
const build = (...ids: string[]) => ids.reduce<Sign[]>((p, id) => addSign(p, sign(id)), []);

test('the talk board has every ASL word sign once, the signs for asking first', () => {
  assert.deepEqual(signs.map((s) => s.id).sort(), ASL_SIGNS.map((s) => s.id).sort());
  assert.deepEqual(signs.slice(0, 4).map((s) => s.word), ['Me', 'Want', 'More', 'Water']);
  assert.ok(signs.every((s) => s.media.type === 'video'));
});

test('a sign without a clip stays on the board, with the coming-soon placeholder', () => {
  const none = boardSigns(clips(null as unknown as number));
  assert.equal(none.length, signs.length);
  assert.ok(none.every((s) => isPlaceholder(s.media)));
});

test('a phrase keeps the order the signs were tapped in, and may repeat one', () => {
  assert.equal(phraseText(build('me', 'want', 'water')), 'Me, Want, Water');
  assert.equal(phraseText(build('more', 'more')), 'More, More');
});

test('a phrase stays short', () => {
  const full = build('me', 'want', 'more', 'water', 'please');
  assert.equal(full.length, MAX_SIGNS);
  assert.equal(addSign(full, sign('help')), full);
});
