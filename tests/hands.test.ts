/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { parseBackup, createBackup } from '@/lib/backup';
import { handOrder, handSize, handSizes, nextGroup, nextHand, openHand, resizeHand, sanitizeHands, type HandState } from '@/lib/hands';
import { sanitizeSettings } from '@/lib/storage';

const deck = (n: number, prefix = 'c') => Array.from({ length: n }, (_, i) => `${prefix}${i}`);
const random = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const sorted = (ids: string[]) => [...ids].sort();
const overlap = (a: string[], b: string[]) => a.filter((id) => b.includes(id));
const noRepeats = (ids: string[], message?: string) => assert.equal(new Set(ids).size, ids.length, message);
/** Deals hands until the round is complete, starting with the hand in `state`. */
function restOfRound(state: HandState, ids: string[], rand: () => number) {
  const hands = [state.hand!];
  for (;;) {
    const next = nextHand(state, ids, true, rand);
    if (next.dealt!.length === 0) return { hands, last: state, next };
    state = next;
    hands.push(next.hand!);
  }
}

test('hand sizes come from the size of the deck', () => {
  assert.deepEqual(handSizes(0), []);
  assert.deepEqual(handSizes(25), [], 'too small to split');
  assert.deepEqual(handSizes(26), [25, 'all']);
  assert.deepEqual(handSizes(50), [25, 'all']);
  assert.deepEqual(handSizes(56), [25, 50, 'all']);
  assert.deepEqual(handSizes(300), [25, 50, 100, 200, 'all']);
  assert.equal(handSize({}, 56), 25);
  assert.equal(handSize({ size: 200 }, 56), 'all', 'more than the deck has');
  assert.equal(handSize({ size: 200 }, 300), 200);
  assert.equal(openHand({ size: 'all' }, deck(300)).hand!.length, 300, 'All follows the deck as it grows');
});

test('a round deals every card once, with a smaller last hand, then starts again without the last hand', () => {
  for (const [count, size, lengths] of [
    [56, 25, [25, 25, 6]],
    [56, 50, [50, 6]],
    [50, 25, [25, 25]],
    [300, 100, [100, 100, 100]],
    [56, 'all', [56]],
  ] as const) {
    for (let seed = 1; seed <= 20; seed += 1) {
      const rand = random(seed);
      const ids = deck(count);
      let state = openHand({ size }, ids, rand);
      for (let round = 0; round < 3; round += 1) {
        const { hands, next } = restOfRound(state, ids, rand);
        assert.deepEqual(hands.map((h) => h.length), lengths);
        assert.deepEqual(sorted(hands.flat()), sorted(ids));
        if (size !== 'all') assert.deepEqual(overlap(next.hand!, hands.at(-1)!), []);
        state = next;
      }
    }
  }
});

test('when a new round has to repeat cards of the last hand, they come last', () => {
  const ids = deck(56);
  const state = { size: 50, hand: ids.slice(0, 25), dealt: ids.slice(25) };
  const { hand } = nextHand(state, ids, true, random(3));
  assert.equal(hand!.length, 50);
  assert.deepEqual(sorted(hand!.slice(0, 31)), sorted(ids.slice(25)));
});

test('hands are drawn from the whole deck, not from its start', () => {
  const ids = deck(300);
  const { hand } = openHand({}, ids, random(5));
  assert.ok(hand!.some((id) => ids.indexOf(id) >= 150));
  assert.notDeepEqual(hand, openHand({}, ids, random(6)).hand);
});

test('opening the deck again brings back the same hand and round, mixed again', () => {
  const ids = deck(56);
  const before = nextHand(openHand({}, ids, random(1)), ids, true, random(2));
  const after = openHand(sanitizeHands(JSON.parse(JSON.stringify({ asl: before }))).asl, ids, random(3));
  assert.deepEqual(sorted(after.hand!), sorted(before.hand!));
  assert.deepEqual(after.dealt, before.dealt);
  assert.notDeepEqual(after.hand, before.hand);
});

test('changing the size keeps the card on screen, and the round neither loses nor repeats a card', () => {
  const ids = deck(300);
  for (let seed = 1; seed <= 40; seed += 1) {
    const rand = random(seed);
    const seen: string[] = [];
    let state = openHand({ size: 50 }, ids, rand);
    let index = 0;
    // Look at some cards, change the size, and so on; then finish the round.
    for (const size of [25, 100, 200, 25, 50] as const) {
      const looked = Math.floor(rand() * (state.hand!.length - index));
      seen.push(...state.hand!.slice(index, index + looked));
      index += looked;
      const card = state.hand![index];
      ({ state, index } = resizeHand(state, ids, true, size, index, rand));
      assert.equal(state.hand![index], card);
      assert.equal(state.hand!.length, Math.min(size, 300 - state.dealt!.length));
    }
    const { hands } = restOfRound(state, ids, rand);
    const all = [...seen, ...hands[0].slice(index), ...hands.slice(1).flat()];
    noRepeats(all);
    assert.deepEqual(sorted(all), sorted(ids));
  }
});

test('All is the whole deck, new cards first, and going back to 25 keeps the round', () => {
  const ids = deck(56);
  const rand = random(9);
  const first = openHand({}, ids, rand);
  const second = nextHand(first, ids, true, rand);
  const all = resizeHand(second, ids, true, 'all', 0, rand);
  assert.deepEqual(sorted(all.state.hand!), sorted(ids));
  assert.deepEqual(all.state.hand!.slice(0, 25), second.hand);
  assert.deepEqual(sorted(all.state.hand!.slice(31)), sorted(first.hand!));

  for (const state of [all.state, openHand(all.state, ids, rand)]) {
    const card = state.hand![0];
    const back = resizeHand(state, ids, true, 25, 0, rand).state;
    assert.equal(back.hand![0], card);
    assert.deepEqual(overlap(back.hand!.slice(1), first.hand!), []);
    const { hands } = restOfRound(back, ids, rand);
    assert.deepEqual(sorted([...new Set([...first.hand!, ...hands.flat()])]), sorted(ids));
  }
});

test('going back to 25 from any card of All gives a hand that can be started again', () => {
  const ids = deck(56);
  const rand = random(11);
  const second = nextHand(openHand({}, ids, rand), ids, true, rand);
  const all = resizeHand(second, ids, true, 'all', 0, rand).state;
  for (let index = ids.length - 1; index >= 0; index -= 1) {
    const back = resizeHand(all, ids, true, 25, index, rand);
    assert.equal(back.state.hand![back.index], all.hand![index]);
    const again = openHand(back.state, ids, rand);
    assert.equal(again.hand!.length, 25);
    assert.deepEqual(sorted(again.hand!), sorted(back.state.hand!), `from card ${index}`);
    const round = [...again.dealt!, ...restOfRound(again, ids, rand).hands.flat()];
    assert.deepEqual(sorted(round), sorted(ids), `from card ${index}`);
  }
});

test('signs added or removed between visits join or leave the round', () => {
  const ids = deck(56);
  const rand = random(4);
  const first = openHand({}, ids, rand);
  const second = nextHand(first, ids, true, rand);
  // Two cards go, one from each hand, and the deck grows. New cards are also put in the middle.
  const gone = [first.hand![0], second.hand![0]];
  const kept = ids.filter((id) => !gone.includes(id));
  const grown = [...kept.slice(0, 10), ...deck(200, 'new'), ...kept.slice(10)];
  const reopened = openHand(second, grown, rand);
  assert.equal(reopened.hand!.length, 25, 'the gap is filled');
  assert.deepEqual(overlap(second.hand!.slice(1), reopened.hand!), second.hand!.slice(1));
  const { hands } = restOfRound(reopened, grown, rand);
  const all = [...first.hand!.slice(1), ...hands.flat()];
  noRepeats(all);
  assert.deepEqual(sorted(all), sorted(grown));

  // Every card of the saved hand is gone, and then the whole round is.
  assert.deepEqual(overlap(openHand(second, ids.filter((id) => !second.hand!.includes(id)), rand).hand!, first.hand!), []);
  assert.equal(openHand(second, deck(30, 'other'), rand).hand!.length, 25);
  // The deck is now smaller than the hand.
  assert.deepEqual(sorted(openHand({ ...second, size: 50 }, ids.slice(0, 30), rand).hand!), sorted(ids.slice(0, 30)));
});

test('shuffle off goes through the deck in order, a group at a time, and round again', () => {
  const ids = deck(56);
  let state: HandState = {};
  const range = (from: number, to: number) => Array.from({ length: to - from }, (_, i) => from + i);
  for (const [from, to, next] of [[0, 25, 25], [25, 50, 50], [50, 56, 0], [0, 25, 25]]) {
    assert.deepEqual(handOrder(state, ids, false), range(from, to));
    assert.equal(nextGroup(state, ids), next);
    state = nextHand(state, ids, false);
  }
  // On card 31 of the deck: it stays on screen, in the group it belongs to.
  let index = 5;
  ({ state, index } = resizeHand(state, ids, false, 50, index));
  assert.deepEqual([handOrder(state, ids, false), index], [range(0, 50), 30]);
  ({ state, index } = resizeHand(state, ids, false, 'all', index));
  assert.deepEqual([handOrder(state, ids, false), index], [range(0, 56), 30]);
  ({ state, index } = resizeHand(state, ids, false, 25, index));
  assert.deepEqual([handOrder(state, ids, false), index], [range(25, 50), 5]);
  assert.deepEqual(handOrder({ from: 'gone' }, ids, false), range(0, 25), 'a removed card means the first group');
  assert.deepEqual(handOrder(state, [...deck(25, 'new'), ...ids], false), range(50, 75), 'the group moves with its card');
});

test('damaged saved hands are ignored', () => {
  for (const bad of [null, undefined, 3, 'x', [], { asl: null }, { asl: 5 }, { asl: [] }, { asl: { size: 7, hand: 'x', dealt: {}, from: 2 } }]) {
    assert.deepEqual(sanitizeHands(bad), {}, JSON.stringify(bad));
  }
  assert.deepEqual(sanitizeHands({ asl: { size: '50', hand: ['a', 'a', 4, null], dealt: ['b'], extra: 1 } }), {
    asl: { hand: ['a'], dealt: ['b'] },
  });
  assert.deepEqual(sanitizeSettings({ shuffle: { asl: true }, hands: 'x' }), { shuffle: { asl: true } });

  // A hand that is too long, holds unknown cards, or was also marked as dealt.
  const ids = deck(56);
  const rand = random(8);
  const state = openHand({ hand: [...ids.slice(0, 40), 'gone'], dealt: ids.slice(0, 5) }, ids, rand);
  assert.equal(state.hand!.length, 25);
  const { hands } = restOfRound(state, ids, rand);
  assert.deepEqual(sorted([...ids.slice(0, 5), ...hands.flat()]), sorted(ids));
  // A round marked as finished starts a new one.
  assert.equal(openHand({ dealt: ids }, ids, rand).hand!.length, 25);
});

test('the hand size and round travel in a progress file', async () => {
  const settings = { shuffle: { asl: true }, hands: { asl: { size: 50, hand: ['a'], dealt: ['b'], from: 'c' } } };
  const { text } = await createBackup({ name: 'Learner', avatar: '🌟', settings, sets: [], practice: [] }, async () => null);
  const parsed = parseBackup(text);
  assert.ok(parsed.ok);
  assert.deepEqual(parsed.backup.profile.settings, settings);
});
