/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { SENTENCE_TOPICS, SENTENCES } from '@/data/sentences';
import { MAX_SIGNS } from '@/lib/phrase';
import { playable, playableTopics, repliesTo } from '@/lib/sentences';
import { loadManifests } from './manifests';

const ids = Object.keys(SENTENCES);
const full = loadManifests('personal').asl;

/** The longest exchange that starts with this sentence, in sentences. Fails when an exchange can come back to a sentence. */
function longest(id: string, before: string[] = []): number {
  assert.ok(!before.includes(id), `an endless exchange: ${[...before, id].join(' > ')}`);
  return 1 + Math.max(0, ...(SENTENCES[id].replies ?? []).map((r) => longest(r, [...before, id])));
}

test('there are 90 to 120 sentences of 1 to 5 signs, each written once', () => {
  assert.ok(ids.length >= 90 && ids.length <= 120, `${ids.length} sentences`);
  assert.equal(new Set(ids.map((id) => SENTENCES[id].english)).size, ids.length);
  for (const id of ids) assert.ok(SENTENCES[id].signs.length >= 1 && SENTENCES[id].signs.length <= MAX_SIGNS, id);
});

test('the full edition plays every sentence: each sign exists and has a clip', () => {
  assert.deepEqual(playable(full, ids).map((s) => s.id), ids);
  for (const s of playable(full, ids)) assert.deepEqual(s.phrase.map((sign) => sign.id), SENTENCES[s.id].signs);
});

test('topics and replies name existing sentences, and every sentence can be reached', () => {
  const listed = SENTENCE_TOPICS.flatMap((t) => t.sentences);
  const replies = ids.flatMap((id) => SENTENCES[id].replies ?? []);
  for (const t of SENTENCE_TOPICS) assert.equal(new Set(t.sentences).size, t.sentences.length, `a sentence twice in ${t.title}`);
  assert.deepEqual([...new Set([...listed, ...replies])].sort(), [...ids].sort());
});

test('every question can be answered, with 2 to 4 replies, and exchanges stay within 4 sentences', () => {
  for (const id of ids) {
    const { english, replies } = SENTENCES[id];
    if (english.endsWith('?')) assert.ok(replies, `no answer to: ${english}`);
    if (replies) assert.ok(replies.length >= 2 && replies.length <= 4 && new Set(replies).size === replies.length, id);
    assert.ok(longest(id) <= 4, `too long an exchange from: ${english}`);
  }
});

test('no sentence uses the sign "not": it needs a headshake the clips do not show', () => {
  for (const id of ids) assert.ok(!SENTENCES[id].signs.includes('not'), id);
});

test('an edition without the clips lists no sentences, and one missing clip hides only the sentences that need it', () => {
  assert.deepEqual(playableTopics(loadManifests('commercial').asl), []);
  const { tired: _, ...rest } = full;
  assert.deepEqual(repliesTo(rest, 'how-are-you').map((s) => s.id), ['good-how-you', 'fine-thanks']);
  assert.ok(playableTopics(rest).every((t) => t.sentences.every((s) => s.id !== 'tired')));
});
