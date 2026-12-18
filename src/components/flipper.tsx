import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet } from 'react-native';

import { SURFACE, UI } from '@/constants/theme';

const FLIP_MS = 600;

type Props = {
  flipped: boolean;
  reduceMotion: boolean;
  width: number;
  height: number;
  /** Screen-reader label for the whole card in its current state. */
  label: string;
  onPress: () => void;
  /** Chalkboard side. */
  front: ReactNode;
  /** Paper side. */
  back: ReactNode;
  /** Fill for the front face; defaults to the chalkboard. */
  frontBackground?: string;
  /** Fill for the back face; defaults to paper. */
  backBackground?: string;
};

/** A card that flips slowly in 3D, or swaps instantly when reduce-motion is on. */
export function Flipper({ flipped, reduceMotion, width, height, label, onPress, front, back, frontBackground, backBackground }: Props) {
  const anim = useRef(new Animated.Value(flipped ? 1 : 0)).current;

  useEffect(() => {
    const to = flipped ? 1 : 0;
    if (reduceMotion) {
      anim.stopAnimation();
      anim.setValue(to);
      return;
    }
    const a = Animated.timing(anim, {
      toValue: to,
      duration: FLIP_MS,
      easing: Easing.inOut(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web',
    });
    a.start();
    return () => a.stop();
  }, [flipped, reduceMotion, anim]);

  const frontStyle = {
    opacity: anim.interpolate({ inputRange: [0, 0.5, 0.5001, 1], outputRange: [1, 1, 0, 0] }),
    transform: reduceMotion
      ? []
      : [{ perspective: 1200 }, { rotateY: anim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] }) }],
  };
  const backStyle = {
    opacity: anim.interpolate({ inputRange: [0, 0.5, 0.5001, 1], outputRange: [0, 0, 1, 1] }),
    transform: reduceMotion
      ? []
      : [{ perspective: 1200 }, { rotateY: anim.interpolate({ inputRange: [0, 1], outputRange: ['180deg', '360deg'] }) }],
  };

  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={{ width, height }}>
      <Animated.View style={[styles.face, styles.front, { width, height }, frontBackground ? { backgroundColor: frontBackground } : null, frontStyle]} pointerEvents="none">
        {front}
      </Animated.View>
      <Animated.View style={[styles.face, styles.back, { width, height }, backBackground ? { backgroundColor: backBackground } : null, backStyle]} pointerEvents="none">
        {back}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  face: {
    position: 'absolute',
    top: 0,
    left: 0,
    // Same borderless slab and soft shadow as the home tiles: no outline or frame.
    ...SURFACE,
    alignItems: 'center',
    justifyContent: 'center',
    backfaceVisibility: 'hidden',
    overflow: 'hidden',
  },
  front: { backgroundColor: UI.board },
  back: { backgroundColor: UI.paper },
});
