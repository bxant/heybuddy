/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { signbank } from '@/data/credit-sources';
import { ASL_SIGNS } from '@/data/asl';
import type { MediaManifest } from '@/lib/card-media';
import { CATALOG, catalogCard, catalogDeck, mathProblems, missingPicture, searchCatalog } from '@/lib/catalog';
import { addFromDecks, createMySet, fromOldSets, isBlank, loadMySets, moveCard, newOwnCard, playableCards, sanitizeMySets } from '@/lib/my-sets';
import { PICTURE_DECKS } from '@/lib/picture-decks';
import { addPicture, createCustomSet, newId } from '@/lib/sets';
import { setIcon } from '@/lib/set-icon';
import { MAX_PICTURES, type CardSet, type MySet, type SetCard } from '@/lib/types';
import { findSign, fitFontSize, isSearching, leavesOutMostSigns, pickerSigns, searchSigns, signMeaning } from '@/lib/word-sets';
import { loadManifests } from './manifests';

/** Every sign has a clip, as in the personal edition. */
const ALL: MediaManifest = Object.fromEntries(
  ASL_SIGNS.map((s, i) => [s.id, { type: 'video', src: i + 1, poster: i + 1, credit: signbank(1, 'TEST'), commercial: false }]),
);
/** Every clip is left out, as in the commercial edition (see src/lib/left-out-picture.js). */
const leftOut = null as unknown as number;
const NONE: MediaManifest = Object.fromEntries(
  ASL_SIGNS.map((s) => [s.id, { type: 'video', src: leftOut, poster: leftOut, credit: signbank(1, 'TEST'), commercial: false }]),
);
const reload = (sets: unknown) => sanitizeMySets(JSON.parse(JSON.stringify(sets)));
const titles = (cards: SetCard[]) => cards.map((c) => (c.type === 'own' ? c.word : c.type === 'deck' ? c.id : c.card.key));

test('every built-in deck can lend its cards, each with a unique address', () => {
  const ids = CATALOG.map((d) => d.id);
  for (const id of ['abc-animals', 'abc-food', 'colors', 'numbers', 'math', 'picture-cards', 'asl', 'asl-alphabet']) {
    assert.ok(ids.includes(id), id);
  }
  assert.equal(catalogDeck('abc-animals')!.cards.length, 26);
  assert.equal(catalogDeck('colors')!.cards.length, 11);
  assert.equal(catalogDeck('numbers')!.cards.length, 10);
  assert.equal(catalogDeck('asl')!.cards.length, PICTURE_DECKS.asl.cards.length);
  for (const d of CATALOG) {
    assert.ok(d.cards.length > 0, d.id);
    for (const c of d.cards) assert.equal(catalogCard(c.deck, c.id), c);
  }
  const all = CATALOG.flatMap((d) => d.cards.map((c) => `${c.deck}/${c.id}`));
  assert.equal(new Set(all).size, all.length);
});

test('math cards cover every problem with an answer from 0 to 10, always drawn the same way', () => {
  const problems = mathProblems();
  assert.equal(problems.length, 45 + 55);
  for (const p of problems) assert.ok(p.answer >= 0 && p.answer <= 10 && p.a >= 1 && p.b >= 1);
  assert.deepEqual(catalogCard('math', '2+1')!.item, catalogCard('math', '2+1')!.item);
  const zero = catalogCard('math', '5-5')!.item;
  assert.ok(zero.kind === 'math' && zero.problem.answer === 0);
  assert.equal(catalogCard('math', '9+9'), undefined);
});

test('search finds cards across decks, or inside one deck', () => {
  const water = searchCatalog('water');
  assert.ok(water.some((c) => c.deck === 'asl' && c.id === 'water'));
  assert.ok(searchCatalog('red').some((c) => c.deck === 'colors'));
  assert.ok(searchCatalog('red', 'asl').every((c) => c.deck === 'asl'));
  assert.deepEqual(searchCatalog('2+1').map((c) => c.id), ['2+1']);
  assert.equal(searchCatalog('', 'numbers').length, 10);
  assert.deepEqual(searchCatalog('zzzz'), []);
});

test('a set mixes cards from any deck with its own cards, stored as references', () => {
  let set = createMySet('  Morning ');
  assert.equal(set.name, 'Morning');
  assert.deepEqual(set.cards, []);
  set = addFromDecks(set, [catalogCard('abc-animals', 'B')!, catalogCard('numbers', '3')!]);
  set = addFromDecks(set, catalogDeck('colors')!.cards);
  set = { ...set, cards: [...set.cards, { ...newOwnCard(' Ball '), signId: 'play' }] };
  set = addFromDecks(set, [catalogCard('asl', 'water')!, catalogCard('math', '4-1')!, catalogCard('picture-cards', 'help')!]);
  set = addFromDecks(set, [catalogCard('asl', 'help')!, catalogCard('asl-alphabet', 'c')!]);
  assert.equal(set.cards.length, 2 + 11 + 1 + 5);
  assert.equal(new Set(set.cards.map((c) => c.key)).size, set.cards.length);
  assert.deepEqual(set.cards[0], { key: set.cards[0].key, type: 'deck', deck: 'abc-animals', id: 'B' });
  const own = set.cards[13];
  assert.ok(own.type === 'own' && own.word === 'Ball');
  assert.ok(!JSON.stringify(set).match(/\.(mp4|jpg|png|svg)/), 'no media is copied into the set');
  assert.deepEqual(reload([set]), [set]);
  assert.equal(playableCards(set.cards, ALL).length, set.cards.length);
});

test('own cards can be edited; reordering moves one card a step', () => {
  const cards = ['Apple', 'Ball', 'Cat'].map((w) => newOwnCard(w));
  const [a, , c] = cards;
  assert.deepEqual(titles(moveCard(cards, c.key, -1)), ['Apple', 'Cat', 'Ball']);
  assert.deepEqual(titles(moveCard(cards, a.key, 1)), ['Ball', 'Apple', 'Cat']);
  assert.deepEqual(titles(cards), ['Apple', 'Ball', 'Cat'], 'the original list is not changed');
  assert.equal(moveCard(cards, a.key, -1), cards);
  assert.equal(moveCard(cards, c.key, 1), cards);
  assert.equal(moveCard(cards, 'gone', 1), cards);
  let full = { key: 'k', word: 'Star', pictures: [] as never[] };
  for (let i = 0; i < 5; i++) full = addPicture(full, { emoji: '⭐', label: 'Star' }) as typeof full;
  assert.equal(full.pictures.length, MAX_PICTURES);
  assert.ok(isBlank(newOwnCard('  ')));
  assert.ok(!isBlank(newOwnCard('Hi')));
});

test('a card the app no longer has, or whose picture this edition leaves out, does not break the set', () => {
  const set: MySet = {
    ...createMySet('S'),
    cards: [
      { key: '1', type: 'deck', deck: 'asl', id: 'no-such-sign' },
      { key: '2', type: 'deck', deck: 'no-such-deck', id: 'x' },
      { key: '3', type: 'deck', deck: 'asl', id: 'water' },
      { key: '4', type: 'own', word: 'Ball', pictures: [], signId: 'gone' },
      { key: '5', type: 'own', word: '', pictures: [], signId: 'water' },
    ],
  };
  assert.deepEqual(reload([set]), [set], 'their references are kept');
  assert.deepEqual(playableCards(set.cards, ALL).map((c) => c.key), ['3', '4', '5']);
  assert.deepEqual(playableCards(set.cards, NONE).map((c) => c.key), ['3', '4']);
  assert.equal(missingPicture(catalogCard('asl', 'water')!, { asl: ALL }), false);
  assert.equal(missingPicture(catalogCard('asl', 'water')!, { asl: NONE }), true);
  assert.equal(missingPicture(catalogCard('numbers', '1')!, {}), false);
});

function oldSet(kind: 'alphabet' | 'colors' | 'words'): CardSet {
  if (kind !== 'words') {
    const set = createCustomSet('Old', kind === 'alphabet' ? 'animals' : 'color-objects');
    set.cards[0] = addPicture({ ...set.cards[0], word: 'Edited' }, { uri: 'data:image/jpeg;base64,AAAA', label: 'Photo' });
    return set;
  }
  return {
    id: newId('set'),
    name: 'Words',
    kind: 'words',
    themeId: '',
    builtIn: false,
    updatedAt: 5,
    cards: [
      { key: 'w1', word: 'Apple', pictures: [{ id: 'p', emoji: '🍎', label: 'Apple' }], signId: 'eat' },
      { key: 'w2', word: 'Ball', pictures: [] },
    ],
  };
}

test('letter, color and word sets saved before sets could be mixed load without losing anything', () => {
  const [letters, colors, words] = (['alphabet', 'colors', 'words'] as const).map(oldSet);
  const saved = JSON.parse(JSON.stringify([letters, colors, words]));
  const [l, c, w] = loadMySets(undefined, saved);
  for (const [old, now] of [[letters, l], [colors, c], [words, w]] as const) {
    assert.equal(now.id, old.id, 'same id, so links and the shuffle choice still work');
    assert.equal(now.name, old.name);
    assert.equal(now.cards.length, old.cards.length);
  }
  assert.ok(l.cards.every((x) => x.type === 'letter'));
  assert.ok(c.cards.every((x) => x.type === 'color'));
  assert.deepEqual(l.cards.map((x) => x.type === 'letter' && x.card), letters.cards, 'words, pictures and photos are kept');
  assert.deepEqual(c.cards.map((x) => x.type === 'color' && x.card), colors.cards);
  assert.deepEqual(w.cards, [
    { key: 'w1', type: 'own', word: 'Apple', pictures: [{ id: 'p', emoji: '🍎', label: 'Apple' }], signId: 'eat' },
    { key: 'w2', type: 'own', word: 'Ball', pictures: [] },
  ]);
  assert.deepEqual(reload([l, c, w]), [l, c, w], 'and they save and load again in the new form');
  assert.equal(new Set(l.cards.map((x) => x.key)).size, 26);
  // Once saved in the new form, the new form wins.
  assert.deepEqual(loadMySets([w], saved), [w]);
  assert.deepEqual(loadMySets(undefined, undefined), []);
});

test('sets saved when the app still had sound load without their sound switch', () => {
  const set = addFromDecks(createMySet('Loud'), [catalogCard('asl', 'water')!]);
  assert.deepEqual(reload([{ ...set, readAloud: true }]), [set]);
  const words = oldSet('words');
  assert.deepEqual(loadMySets(null, [{ ...words, readAloud: true }]), loadMySets(null, [words]));
});

test('damaged saved sets load what they can', () => {
  const [set] = reload([
    null,
    { id: 1 },
    {
      id: 's',
      name: 'S',
      cards: [null, { key: 'a', type: 'own' }, { key: 'b', type: 'deck', deck: 'asl' }, { key: 'c', type: 'what' }, { key: 'd', type: 'own', word: 'Hi', pictures: new Array(6).fill({ id: 'p', label: 'x', emoji: '⭐' }) }],
    },
  ]);
  assert.deepEqual(set.cards.map((c) => c.key), ['a', 'd']);
  assert.ok(set.cards[1].type === 'own' && set.cards[1].pictures.length === MAX_PICTURES);
  assert.deepEqual(playableCards(set.cards, ALL).map((c) => c.key), ['d'], 'an empty own card is skipped');
});

test('the home tile picture comes from the set\'s cards', () => {
  assert.equal(setIcon(createMySet('x')), '⭐');
  assert.equal(setIcon(addFromDecks(createMySet('x'), [catalogCard('asl', 'water')!])), '🤟');
  assert.equal(setIcon(addFromDecks(createMySet('x'), [catalogCard('abc-food', 'A')!])), catalogDeck('abc-food')!.cards[0].item.kind === 'theme' ? (catalogDeck('abc-food')!.cards[0].item as { card: { pictures: { emoji?: string }[] } }).card.pictures[0].emoji : '');
});

test('the sign picker searches by word and offers only signs this edition has', () => {
  assert.equal(searchSigns(ALL).length, ASL_SIGNS.length);
  assert.deepEqual(searchSigns(ALL, ' WATER ').map((s) => s.id), ['water']);
  assert.deepEqual(searchSigns(NONE), []);
  assert.equal(findSign(ALL, 'no-such-sign'), undefined);
  assert.equal(findSign(NONE, 'water'), undefined);
  const sign = (id: string) => ASL_SIGNS.find((s) => s.id === id)!;
  assert.equal(signMeaning('water!', sign('water')), undefined);
  assert.equal(signMeaning('don’t  know', sign('dont-know')), undefined);
  assert.equal(signMeaning('Apple', sign('eat')), 'Eat');
});

test('only the open-art edition is said to leave out most signs', () => {
  assert.equal(leavesOutMostSigns(loadManifests('personal').asl), false);
  assert.equal(leavesOutMostSigns(loadManifests('commercial').asl), true);
  assert.equal(leavesOutMostSigns(NONE), true);
});

test('the sign picker lists one topic, and a search looks in all of them', () => {
  const colors = pickerSigns(ALL, '', 'colors').map((s) => s.id);
  assert.ok(colors.includes('red') && !colors.includes('water'));
  assert.deepEqual(pickerSigns(ALL, '  ', 'colors').map((s) => s.id), colors);
  assert.deepEqual(pickerSigns(ALL, 'water', 'colors').map((s) => s.id), ['water']);
  assert.deepEqual(pickerSigns(NONE, '', 'colors'), []);
  for (const query of ['', '  ', '?', '’', " ' "]) {
    assert.equal(isSearching(query), false, `"${query}" is not a search`);
    assert.deepEqual(pickerSigns(ALL, query, 'colors').map((s) => s.id), colors);
  }
  for (const query of ['water', ' water? ', '1']) assert.equal(isSearching(query), true, query);
});

test('long phrases shrink to fit the card', () => {
  assert.equal(fitFontSize('Cat', 560, 400, 120), 120);
  const long = fitFontSize('A long phrase with quite a few words in it', 287, 150, 120);
  assert.ok(long >= 14 && long < 40);
  assert.ok(fitFontSize('Extraordinarily', 287, 300, 120) * 0.62 * 15 <= 287);
});
