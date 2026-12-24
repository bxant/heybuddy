import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { BackButton } from '@/components/back-button';
import { BigButton } from '@/components/big-button';
import { PlayIcon, UndoButton } from '@/components/deck-controls';
import { PhrasePlayer } from '@/components/phrase-player';
import { Screen } from '@/components/screen';
import { SignStill } from '@/components/sign-still';
import { TopicChoice } from '@/components/topic-choice';
import { SURFACE_RADIUS, UI } from '@/constants/theme';
import { SIGN_TOPICS, type SignTopicId } from '@/data/asl';
import { DECK_MEDIA } from '@/data/card-media';
import { addSign, boardSigns, MAX_SIGNS, phraseText } from '@/lib/phrase';
import type { Sign } from '@/lib/word-sets';

const GAP = 10;
/** Kept free beside the tiles for the web scroll bar. */
const SCROLL_BAR = 16;

/** Tap signs to build a short phrase, then play it in ASL. */
export default function MakePhrase() {
  const { width: winW } = useWindowDimensions();
  const [phrase, setPhrase] = useState<Sign[]>([]);
  const [playing, setPlaying] = useState(false);
  const [topic, setTopic] = useState<SignTopicId>('asking');

  if (playing) {
    return (
      <PhrasePlayer
        title="Your phrase"
        phrase={phrase}
        onDone={() => {
          setPhrase([]);
          setPlaying(false);
        }}
      />
    );
  }

  const wide = winW >= 720;
  const boardW = Math.min(winW, 960) - 40 - SCROLL_BAR;
  const cols = Math.max(3, Math.floor(boardW / 150));
  const tile = Math.floor((boardW - GAP * (cols - 1)) / cols);
  const full = phrase.length >= MAX_SIGNS;
  const empty = phrase.length === 0;
  const stripW = Math.min(winW, 960) - 40 - (wide ? 320 : 0);
  const still = Math.min(96, Math.floor((stripW - 24 - 8 * (MAX_SIGNS - 1)) / MAX_SIGNS));

  return (
    <Screen title="Make your own" titleSize={32} scroll={false} actions={<BackButton />}>
      <TopicChoice topics={SIGN_TOPICS} topic={topic} onChange={setTopic} />
      {/* A new topic starts at its first sign, not where the last one was scrolled to. */}
      <ScrollView key={topic} style={styles.board} contentContainerStyle={styles.grid}>
        {boardSigns(DECK_MEDIA.asl, topic).map((sign) => (
          <Pressable
            key={sign.id}
            accessibilityRole="button"
            accessibilityLabel={`${sign.word}. Add this sign`}
            accessibilityState={{ disabled: full }}
            disabled={full}
            onPress={() => setPhrase((p) => addSign(p, sign))}
            style={({ pressed }) => [styles.tile, { width: tile }, pressed && styles.pressed, full && styles.full]}>
            <SignStill sign={sign} width={tile - 12} />
            <Text style={[styles.name, { fontSize: Math.min(22, (tile * 1.6) / sign.word.length, tile * 0.18) }]} numberOfLines={1}>
              {sign.word}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
      <View style={[styles.bottom, wide && styles.bottomWide]}>
        <View
          accessible
          accessibilityLabel={empty ? 'No signs yet' : `Your phrase: ${phraseText(phrase)}`}
          accessibilityLiveRegion="polite"
          style={[styles.strip, { height: (still * 3) / 4 + 24 }, wide && styles.stripWide]}>
          {phrase.map((s, i) => (
            <SignStill key={i} sign={s} width={still} />
          ))}
        </View>
        <View style={styles.buttons}>
          <UndoButton disabled={empty} onPress={() => setPhrase((p) => p.slice(0, -1))} />
          <BigButton
            // Not "Play": that is also a sign on the board.
            label="Sign it"
            accessibilityLabel="Sign it: play the phrase in A S L"
            icon={<PlayIcon />}
            disabled={empty}
            onPress={() => setPlaying(true)}
            style={styles.play}
          />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  board: { flex: 1, minHeight: 0 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP },
  tile: { backgroundColor: UI.raised, borderRadius: 18, padding: 6, gap: 4, alignItems: 'center' },
  name: { color: UI.chalk, fontWeight: '700', lineHeight: 30 },
  pressed: { opacity: 0.8 },
  full: { opacity: 0.5 },
  bottom: { gap: 12 },
  bottomWide: { flexDirection: 'row', alignItems: 'center' },
  strip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    borderRadius: SURFACE_RADIUS,
    backgroundColor: UI.board,
  },
  stripWide: { flex: 1, minWidth: 0 },
  buttons: { flexDirection: 'row', gap: 12 },
  play: { flexGrow: 1, flexShrink: 1, minHeight: 72 },
});
