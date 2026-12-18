import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { TAP, UI } from '@/constants/theme';
import { undoLeft, type CardRef } from '@/lib/practice';
import { useAppState } from '@/state/app-state';

/**
 * A faint flag in the card's corner for the adult: one tap notes that this card needs practice. It fills in for a few
 * seconds, and a tap in that time takes the note back. On purpose there is no color, sound, movement or count, so the
 * learner does not read it as a mistake.
 */
export function PracticeFlag({ card }: { card: CardRef }) {
  const { practice, tapPractice } = useAppState();
  const { deck, id } = card;
  const [noted, setNoted] = useState(false);

  useEffect(() => {
    const left = undoLeft(practice, { deck, id }, Date.now());
    setNoted(left > 0);
    if (left === 0) return;
    const timer = setTimeout(() => setNoted(false), left);
    return () => clearTimeout(timer);
  }, [practice, deck, id]);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={noted ? 'Noted for practice. Press again to undo' : 'Note this card for practice'}
      onPress={() => tapPractice(card)}
      style={styles.target}>
      <View style={styles.disc}>
        <Svg width={20} height={20} viewBox="0 0 24 24">
          <Path
            d="M6 21 V4 H18 L14.5 8.5 L18 13 H6"
            fill={noted ? UI.chalk : 'none'}
            stroke={UI.chalk}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // A full-size tap target around a small mark.
  target: { position: 'absolute', right: 0, bottom: 0, width: TAP, height: TAP, alignItems: 'flex-end', justifyContent: 'flex-end', padding: 10 },
  disc: {
    width: 34,
    height: 34,
    borderRadius: 17,
    // Seen on every card color, light or dark, without standing out.
    backgroundColor: 'rgba(27, 27, 27, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.7,
  },
});
