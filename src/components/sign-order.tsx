import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, type ScrollViewInstance } from 'react-native';

import { CONTROL_RADIUS, TAP, UI } from '@/constants/theme';
import { cutHeight, phraseText, scrollToShow, type WordBox } from '@/lib/phrase';
import type { Sign } from '@/lib/word-sets';

type Props = {
  phrase: Sign[];
  /** The place of the sign that plays now, or null when none does. */
  current: number | null;
  /** Changes with every start or jump, so the current word comes back into view even when it is the same one. */
  play: number;
  /** The height the words may take. They take more only to show one line and a part of the next. */
  room: number;
  onPlay: (index: number) => void;
};

/**
 * The signs of a phrase in ASL order, one button each: a tap plays the phrase from that sign.
 * They wrap, so every word is in view. Only when the lines need more than `room` do they scroll, up and down.
 */
export function SignOrder({ phrase, current, play, room, onPlay }: Props) {
  const row = useRef<ScrollViewInstance>(null);
  const scrolled = useRef(0);
  const [wrapW, setWrapW] = useState(0);
  const [boxes, setBoxes] = useState<WordBox[]>([]);
  const measured = phrase.every((_, i) => boxes[i]);
  const cut = measured ? cutHeight(boxes, room + RING) : null;

  useEffect(() => {
    if (current === null || cut === null) return;
    const y = scrollToShow(boxes, current, cut, scrolled.current);
    // At once: words that glide would move beside the sign the learner is watching.
    row.current?.scrollTo({ y, animated: false });
  }, [current, play, boxes, cut]);

  return (
    <ScrollView
      ref={row}
      scrollEnabled={cut !== null}
      persistentScrollbar
      role="group"
      accessibilityLabel={`Signs in order: ${phraseText(phrase)}`}
      onContentSizeChange={setWrapW}
      onScroll={(e) => {
        scrolled.current = e.nativeEvent.contentOffset.y;
      }}
      scrollEventThrottle={16}
      style={[styles.row, cut !== null && { height: cut }]}
      contentContainerStyle={styles.content}>
      {phrase.map((sign, i) => {
        const lit = i === current;
        return (
          <Pressable
            // On web onLayout reports a new size but not a new place, so another width mounts the boxes again.
            key={`${wrapW}-${i}`}
            accessibilityRole="button"
            accessibilityLabel={`Play the sign for ${sign.word}`}
            accessibilityState={{ selected: lit }}
            // react-native-web leaves out accessibilityState, and React Native has no type for aria-current.
            {...(lit ? { 'aria-current': 'step' } : null)}
            onLayout={(e) => {
              const { y, height } = e.nativeEvent.layout;
              setBoxes((now) => Object.assign([...now], { [i]: { y, height } }));
            }}
            onPress={() => onPlay(i)}
            style={({ pressed }) => [styles.box, lit && styles.lit, pressed && styles.pressed]}>
            <Text style={[styles.word, lit && styles.litWord]}>{sign.word}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

/** Room around the boxes for the keyboard focus ring, which the scroll view would cut off. */
const RING = 4;

const styles = StyleSheet.create({
  row: { flexGrow: 0, flexShrink: 0, margin: -RING },
  content: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6, padding: RING },
  box: {
    minHeight: TAP,
    minWidth: TAP,
    paddingHorizontal: 10,
    borderRadius: CONTROL_RADIUS,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: UI.raised,
  },
  lit: { backgroundColor: UI.chalk },
  pressed: { opacity: 0.8 },
  word: { color: UI.chalk, fontSize: 22, fontWeight: '700' },
  litWord: { color: UI.ink },
});
