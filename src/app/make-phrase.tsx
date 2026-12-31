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
import { useTextScale } from '@/hooks/use-text-scale';
import { addSign, boardSigns, MAX_SIGNS, phraseText } from '@/lib/phrase';
import { NAME_PAD, signTiles, TILE_GAP, TILE_PAD } from '@/lib/sign-tiles';
import type { Sign } from '@/lib/word-sets';

/** Kept free beside the tiles for the web scroll bar. */
const SCROLL_BAR = 16;
/** The board fills the height that is left, but never less than a whole name needs. Then the page scrolls too. */
const MIN_BOARD = 72;

/** Tap signs to build a short phrase, then play it in ASL. */
export default function MakePhrase() {
  const { width: winW } = useWindowDimensions();
  const { scale: textScale, probe } = useTextScale();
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
  const signs = boardSigns(DECK_MEDIA.asl, topic);
  const tiles = signTiles(signs.map((s) => s.word), boardW, textScale);
  const full = phrase.length >= MAX_SIGNS;
  const empty = phrase.length === 0;
  const stripW = Math.min(winW, 960) - 40 - (wide ? 320 : 0);
  const still = Math.min(96, Math.floor((stripW - 24 - 8 * (MAX_SIGNS - 1)) / MAX_SIGNS));

  return (
    <Screen title="Make your own" titleSize={32} actions={<BackButton />}>
      {probe}
      <TopicChoice topics={SIGN_TOPICS} topic={topic} onChange={setTopic} />
      {/* A new topic starts at its first sign, not where the last one was scrolled to. */}
      <ScrollView key={topic} nestedScrollEnabled style={[styles.board, { minHeight: MIN_BOARD * textScale }]} contentContainerStyle={styles.grid}>
        {signs.map((sign) => {
          const font = tiles.font(sign.word);
          return (
            <Pressable
              key={sign.id}
              accessibilityRole="button"
              accessibilityLabel={`${sign.word}. Add this sign`}
              accessibilityState={{ disabled: full }}
              disabled={full}
              onPress={() => setPhrase((p) => addSign(p, sign))}
              style={({ pressed }) => [styles.tile, { width: tiles.width }, pressed && styles.pressed, full && styles.full]}>
              <SignStill sign={sign} width={tiles.still} />
              <Text style={[styles.name, { fontSize: font, lineHeight: font * 1.3 }]}>{sign.word}</Text>
            </Pressable>
          );
        })}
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
  // Not `flex: 1`: on web that starts from the height of all the tiles in a page that scrolls.
  board: { flexGrow: 1, flexShrink: 1, flexBasis: 0 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: TILE_GAP },
  tile: { backgroundColor: UI.raised, borderRadius: 18, paddingVertical: TILE_PAD, paddingHorizontal: NAME_PAD, gap: 4, alignItems: 'center' },
  name: { color: UI.chalk, fontWeight: '700', textAlign: 'center' },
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
