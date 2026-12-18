/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { CATALOG, catalogCard, mathId } from '@/lib/catalog';
import { makeDeck } from '@/lib/math';
import { addFromDecks, createMySet, newOwnCard, sanitizeMySets } from '@/lib/my-sets';
import {
  clearMark,
  PRACTICE_SET_ID,
  practiceGroups,
  practiceSet,
  refOf,
  resolveSet,
  sanitizeMarks,
  tapMark,
  undoLeft,
  UNDO_MS,
  type PracticeMark,
} from '@/lib/practice';
import type { MySet } from '@/lib/types';

const S = { deck: 'abc-animals', id: 'S' };
const G = { deck: 'abc-animals', id: 'G' };
const P = { deck: 'abc-animals', id: 'P' };

test('each tap notes the card once more, with its time', () => {
  let marks = tapMark([], S, 1000);
  assert.deepEqual(marks, [{ ...S, times: [1000] }]);
  marks = tapMark(marks, G, 1500);
  marks = tapMark(marks, S, 1000 + UNDO_MS);
  assert.deepEqual(marks, [{ ...S, times: [1000, 1000 + UNDO_MS] }, { ...G, times: [1500] }]);
});

test('a second tap within a few seconds takes back only the newest note', () => {
  const once = tapMark([], S, 1000);
  assert.equal(undoLeft(once, S, 1000), UNDO_MS);
  assert.equal(undoLeft(once, G, 1000), 0, 'another card has nothing to undo');
  assert.deepEqual(tapMark(once, S, 1000 + UNDO_MS - 1), [], 'a card with no notes left is dropped');
  const twice = tapMark(once, S, 60_000);
  assert.deepEqual(tapMark(twice, S, 61_000), once);
  assert.equal(undoLeft(twice, S, 60_000 + UNDO_MS), 0);
  assert.equal(undoLeft(twice, S, 50_000), 0, 'a clock set back does not undo anything');
  assert.equal(once[0].times.length, 1, 'the earlier list is not changed');
});

test('clearing one card leaves the others', () => {
  const marks = tapMark(tapMark([], S, 1), G, 2);
  assert.deepEqual(clearMark(marks, S), [{ ...G, times: [2] }]);
});

test('damaged notes load what they can', () => {
  assert.deepEqual(sanitizeMarks(null), []);
  assert.deepEqual(
    sanitizeMarks([null, 3, { deck: 'asl' }, { ...S, times: [] }, { ...S, times: [5, 'x', null] }, { ...S, times: [9] }, { ...G, times: 'no' }]),
    [{ ...S, times: [5] }],
  );
});

const own = { ...newOwnCard('Ball'), signId: 'play' };
const morning: MySet = { ...addFromDecks(createMySet('Morning'), [catalogCard('abc-animals', 'S')!]) };
morning.cards.push(own);
const MARKS: PracticeMark[] = [
  { ...P, times: [10] },
  { ...refOf(own), times: [20] },
  { ...G, times: [1, 2] },
  { ...S, times: [1, 2, 3] },
  { deck: 'abc-animals', id: 'B', times: [99] },
  { deck: 'math', id: '2+1', times: [5] },
  { deck: 'asl', id: 'no-such-sign', times: [5] },
  { deck: 'own', id: 'deleted-card', times: [5] },
];

test('noted cards are grouped by deck, the most noted first, then the most recent', () => {
  const groups = practiceGroups(MARKS, [morning]);
  assert.deepEqual(
    groups.map((g) => [g.title, g.cards.map((c) => `${c.ref.id}×${c.count}`)]),
    [
      ['ABC · Animals', ['S×3', 'G×2', 'B×1', 'P×1']],
      ['Math', ['2+1×1']],
      ['Morning', [`${own.key}×1`]],
    ],
    'cards that no longer exist are left out',
  );
  assert.equal(groups[0].cards[0].last, 3);
  assert.deepEqual(practiceGroups([], [morning]), []);
});

test('a built-in card is the same card in its deck and in a set', () => {
  assert.deepEqual(refOf(morning.cards[0]), S);
});

test('every card the decks deal can be noted and found again', () => {
  for (const d of CATALOG) {
    const marks = d.cards.map((c) => ({ deck: c.deck, id: c.id, times: [1] }));
    assert.equal(practiceGroups(marks, [])[0].cards.length, d.cards.length, d.id);
  }
  for (const level of ['easy', 'hard'] as const) {
    for (const p of makeDeck('mixed', level, 40)) assert.ok(catalogCard('math', mathId(p)), mathId(p));
  }
});

test('the practice set points to the noted cards and plays the originals', () => {
  const set = practiceSet(practiceGroups(MARKS, [morning]));
  const refs = [S, G, { deck: 'abc-animals', id: 'B' }, P, { deck: 'math', id: '2+1' }, refOf(own)];
  assert.deepEqual([set.id, set.name], [PRACTICE_SET_ID, 'Practice']);
  assert.ok(set.cards.every((c) => c.type === 'deck'), 'nothing is copied');
  assert.deepEqual(set.cards.map(refOf), refs);
  assert.equal(new Set(set.cards.map((c) => c.key)).size, set.cards.length);
  assert.deepEqual(sanitizeMySets(JSON.parse(JSON.stringify([set]))), [set], 'it is the same after a reload');

  const played = resolveSet(set, [set, morning]).cards;
  assert.equal(played[5], own, 'a card of your own plays with its pictures and sign');
  assert.deepEqual(played.map(refOf), refs, 'a note made while practicing counts for the same card');
  assert.deepEqual(practiceGroups(MARKS, [set, morning]), practiceGroups(MARKS, [morning]));
});

test('a card that no longer exists is skipped in the practice set', () => {
  const set = practiceSet(practiceGroups(MARKS, [morning]));
  assert.equal(resolveSet(set, [set]).cards.length, set.cards.length - 1);
  assert.ok(!practiceGroups(MARKS, [set]).some((g) => g.cards.some((c) => c.ref.id === own.key)));
});

test('practicing again or deleting the practice set never removes the last copy of an own card', () => {
  const ownCards = (sets: MySet[]) => sets.flatMap((s) => s.cards).filter((c) => c.type === 'own');
  const groups = practiceGroups(MARKS, [morning]);
  let sets = [practiceSet(groups), morning];
  assert.deepEqual(ownCards(sets), [own], 'the only copy is in its own set');
  for (const chosen of [[groups[0]], [], groups]) {
    sets = sets.map((s) => (s.id === PRACTICE_SET_ID ? practiceSet(chosen) : s));
    assert.deepEqual(ownCards(sets), [own]);
  }
  assert.deepEqual(ownCards(sets.filter((s) => s.id !== PRACTICE_SET_ID)), [own]);
});
