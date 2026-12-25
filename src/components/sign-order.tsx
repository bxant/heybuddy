import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, type ScrollViewInstance } from 'react-native';

import { CONTROL_RADIUS, TAP, UI } from '@/constants/theme';
import { phraseText, scrollToShow } from '@/lib/phrase';
import type { Sign } from '@/lib/word-sets';

type Props = {
  phrase: Sign[];
  /** The place of the sign that plays now, or null when none does. */
  current: number | null;
  /** Changes with every start or jump, so the current word comes back into view even when it is the same one. */
  play: number;
  onPlay: (index: number) => void;
};

/**
 * The signs of a phrase in ASL order, one button each: a tap plays the phrase from that sign.
 * One line that scrolls sideways when it is too long, so the clip keeps its height.
 */
export function SignOrder({ phrase, current, play, onPlay }: Props) {
  const row = useRef<ScrollViewInstance>(null);
  const boxes = useRef<{ x: number; width: number }[]>([]);
  const scrolled = useRef(0);
  const [viewW, setViewW] = useState(0);

  useEffect(() => {
    const box = current === null ? undefined : boxes.current[current];
    if (!box || !viewW) return;
    const x = scrollToShow(box, viewW, scrolled.current);
    // At once: a row that glides would move beside the sign the learner is watching.
    if (x !== scrolled.current) row.current?.scrollTo({ x, animated: false });
  }, [current, play, viewW]);

  return (
    <ScrollView
      ref={row}
      horizontal
      showsHorizontalScrollIndicator={false}
      role="group"
      accessibilityLabel={`Signs in order: ${phraseText(phrase)}`}
      onLayout={(e) => setViewW(e.nativeEvent.layout.width)}
      onScroll={(e) => {
        scrolled.current = e.nativeEvent.contentOffset.x;
      }}
      scrollEventThrottle={16}
      style={styles.row}
      contentContainerStyle={styles.content}>
      {phrase.map((sign, i) => {
        const lit = i === current;
        return (
          <Pressable
            key={i}
            accessibilityRole="button"
            accessibilityLabel={`Play the sign for ${sign.word}`}
            accessibilityState={{ selected: lit }}
            // react-native-web leaves out accessibilityState, and React Native has no type for aria-current.
            {...(lit ? { 'aria-current': 'step' } : null)}
            onLayout={(e) => {
              boxes.current[i] = e.nativeEvent.layout;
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

/** Room around the boxes for the keyboard focus ring, which the scrolling row would cut off. */
const RING = 4;

const styles = StyleSheet.create({
  row: { flexGrow: 0, flexShrink: 0, margin: -RING },
  content: { flexGrow: 1, justifyContent: 'center', gap: 8, padding: RING },
  box: {
    minHeight: TAP,
    minWidth: TAP,
    flexShrink: 0,
    paddingHorizontal: 16,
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
