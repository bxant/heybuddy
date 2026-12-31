/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { ASL_SIGNS, SIGN_TOPICS } from '@/data/asl';
import { boardSigns } from '@/lib/phrase';
import { NAME_PAD, signTiles, TILE_GAP } from '@/lib/sign-tiles';
import { textWidth } from '@/lib/strip';

const TOPICS = SIGN_TOPICS.map((t) => boardSigns({}, t.id).map((s) => s.word));
/** Board widths of windows from 320 to 960 wide and more. */
const BOARDS = [264, 304, 334, 356, 374, 484, 544, 712, 784, 904];

test('every word of every sign name fits on one line of its tile, at any text size', () => {
  assert.equal(new Set(TOPICS.flat()).size, new Set(ASL_SIGNS.map((s) => s.word)).size);
  for (const names of TOPICS) {
    for (const boardW of BOARDS) {
      for (const text of [1, 1.3, 1.5, 2, 3]) {
        const tiles = signTiles(names, boardW, text);
        assert.ok(tiles.cols >= 1 && tiles.cols * tiles.width + (tiles.cols - 1) * TILE_GAP <= boardW);
        for (const name of names) {
          const drawn = tiles.font(name) * text;
          const what = `${name}, board ${boardW}, text x${text}: ${drawn}px, ${tiles.cols} columns`;
          assert.ok(drawn >= 13, `readable: ${what}`);
          for (const word of name.split(' ')) assert.ok(textWidth(word) * drawn <= tiles.width - NAME_PAD * 2 + 0.01, `whole: ${what}`);
        }
      }
    }
  }
});

test('larger text never makes a name smaller', () => {
  for (const names of TOPICS) {
    for (const boardW of BOARDS) {
      for (const name of names) {
        const drawn = (text: number) => signTiles(names, boardW, text).font(name) * text;
        assert.ok(drawn(1.5) >= drawn(1) - 0.01 && drawn(2) >= drawn(1.5) - 0.01, `${name}, board ${boardW}`);
      }
    }
  }
});

test('short names keep three columns on a small phone, and a long word gets a wider tile', () => {
  assert.equal(signTiles(['Eat', 'Break time', 'Restroom'], 264).cols, 3);
  assert.equal(signTiles(['Eat', 'Congratulations'], 264).cols, 2);
  assert.equal(signTiles(['Eat', 'Congratulations'], 264, 2).cols, 1);
});
