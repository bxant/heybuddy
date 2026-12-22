/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { REQUEST_CARDS } from '@/data/picture-cards';
import { CATALOG, catalogCard, catalogDeck, searchCatalog } from '@/lib/catalog';
import { addFromDecks, createMySet, playableCards, sanitizeMySets } from '@/lib/my-sets';
import { isPictureDeckId, PICTURE_DECKS, pictureBackText } from '@/lib/picture-decks';
import { clearMark, practiceGroups, practiceSet, sanitizeMarks, tapMark } from '@/lib/practice';
import { setIcon } from '@/lib/set-icon';
import type { MySet } from '@/lib/types';
import { loadManifests } from './manifests';

test('the picture cards start with the most needed requests, and every card has a picture', () => {
  const deck = PICTURE_DECKS['picture-cards'];
  assert.equal(deck.title, 'Picture cards');
  assert.deepEqual(deck.cards.map((c) => c.label), [
    'Bathroom', 'Help', 'Eat', 'Drink', 'Water', 'Break', 'Stop', 'All done', 'More', 'Toy',
    'Squeeze a pillow', 'Take deep breaths', 'Press hands together',
  ]);
  const manifest = loadManifests('personal')['picture-cards'];
  for (const c of deck.cards) assert.ok(['image', 'emoji'].includes(manifest[c.id].type), c.id);
});

test('every card is explained by one short sentence, which screen readers hear on the back', () => {
  for (const c of REQUEST_CARDS) {
    const words = c.sentence.split(' ').length;
    assert.ok(words >= 3 && words <= 8, c.sentence);
    assert.match(c.sentence, /^[A-Z][^.]*\.$/, 'one sentence');
    assert.equal(pictureBackText(c), `${c.label}. ${c.sentence}`);
  }
  assert.equal(pictureBackText(PICTURE_DECKS.asl.cards[0]), 'Hungry.');
});

test('no card is about self-injury, blood or injury', () => {
  const banned = /self|head.?bang|bang.*head|blood|injur|wound|cut|scratch|hurt/i;
  for (const c of REQUEST_CARDS) assert.ok(!banned.test(`${c.id} ${c.label} ${c.sentence}`), c.label);
});

test('picture cards open as a deck and can be added to sets; the old behavior decks are gone', () => {
  assert.ok(isPictureDeckId('picture-cards'));
  assert.equal(CATALOG.find((d) => d.id === 'picture-cards')!.cards.length, REQUEST_CARDS.length);
  assert.ok(searchCatalog('pillow').some((c) => c.deck === 'picture-cards'));
  for (const id of ['okay-behaviors', 'not-okay-behaviors']) {
    assert.ok(!CATALOG.some((d) => d.id === id), id);
    assert.ok(!isPictureDeckId(id), id);
  }
});

const KEPT = ['squeeze-pillow', 'press-hands', 'ask-break', 'deep-breaths'];
const REMOVED = ['gentle-hands', 'quiet-voice', 'wait-turn', 'sit-down', 'share', 'feet-on-floor', 'walking-feet', 'listen'];
const NOT_OKAY = ['hitting', 'kicking', 'pushing', 'throwing', 'yelling', 'grabbing', 'biting', 'spitting', 'running-away', 'breaking-things'];
const OLD_REFS = [
  ...[...REMOVED, ...KEPT].map((id) => ({ deck: 'okay-behaviors', id })),
  ...NOT_OKAY.map((id) => ({ deck: 'not-okay-behaviors', id })),
];

test('sets saved with cards of the old behavior decks load unchanged; the kept cards play and the others are skipped', () => {
  const saved: MySet = {
    ...addFromDecks(createMySet('Old'), [catalogCard('asl', 'water')!]),
    cards: [
      ...OLD_REFS.map((ref) => ({ key: `${ref.deck}/${ref.id}`, type: 'deck' as const, ...ref })),
      { key: 'w', type: 'deck', deck: 'asl', id: 'water' },
    ],
  };
  const before = JSON.parse(JSON.stringify([saved]));
  assert.deepEqual(sanitizeMySets(before), [saved], 'nothing is dropped or rewritten');
  assert.deepEqual(playableCards(saved.cards, {}).map((c) => c.key), [...KEPT.map((id) => `okay-behaviors/${id}`), 'w']);
  for (const id of KEPT) {
    const found = catalogCard('okay-behaviors', id)!;
    assert.equal(found.id, id);
    assert.equal(catalogDeck(found.deck)!.title, 'Picture cards');
  }
  assert.equal(setIcon({ ...saved, cards: saved.cards.filter((c) => c.key.startsWith('not-okay')) }), '⭐');
  assert.equal(setIcon({ ...saved, cards: saved.cards.filter((c) => c.key === 'okay-behaviors/ask-break') }), '🙋');
});

test('needs-practice notes on old behavior cards are kept; the kept cards are listed and can be practiced', () => {
  const raw = OLD_REFS.map((ref, i) => ({ ...ref, times: [i + 1] }));
  const marks = sanitizeMarks(JSON.parse(JSON.stringify(raw)));
  assert.deepEqual(marks, raw);
  const groups = practiceGroups(marks, []);
  assert.deepEqual(groups.map((g) => g.title), ['Picture cards']);
  assert.deepEqual(groups[0].cards.map((c) => c.ref.id).sort(), [...KEPT].sort());
  assert.equal(playableCards(practiceSet(groups).cards, {}).length, KEPT.length);
  assert.equal(clearMark(marks, groups[0].cards[0].ref).length, marks.length - 1, 'a listed note can be cleared');
});

test('a card noted in an old set and in the Picture cards deck is one card, listed once', () => {
  const old = { deck: 'okay-behaviors', id: 'ask-break' };
  const now = { deck: 'picture-cards', id: 'ask-break' };
  const marks = tapMark([{ ...old, times: [1] }], now, 60_000);
  assert.deepEqual(marks, [{ ...old, times: [1, 60_000] }], 'the saved address is kept');
  assert.deepEqual(practiceGroups(marks, []).flatMap((g) => g.cards).map((c) => c.count), [2]);
  assert.deepEqual(clearMark(marks, now), []);
});
