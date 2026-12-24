import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { BigButton } from '@/components/big-button';
import { CONTROL_RADIUS, TAP, UI } from '@/constants/theme';

type ArrowProps = {
  direction: 'previous' | 'next';
  /** Spoken by screen readers; defaults to the next or previous card. */
  label?: string;
  disabled?: boolean;
  onPress: () => void;
};

/**
 * Big arrow-only previous / next button: a crisp SVG arrow on a borderless chalk fill, the same shape as the
 * top-bar buttons. Disabled (first card) it drops back to the quiet raised fill, faded.
 */
export function ArrowButton({ direction, label, disabled, onPress }: ArrowProps) {
  const color = disabled ? UI.chalkDim : UI.ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label ?? (direction === 'next' ? 'Next card' : 'Previous card')}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [styles.arrow, disabled && styles.arrowDisabled, pressed && styles.pressed]}>
      <Svg width={44} height={44} viewBox="0 0 24 24" style={direction === 'previous' ? styles.flip : undefined}>
        {/* Shaft plus chevron head, pointing right; mirrored for "previous". */}
        <Path
          d="M4 12 H19 M13 5.5 L19.5 12 L13 18.5"
          fill="none"
          stroke={color}
          strokeWidth={3.2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    </Pressable>
  );
}

/** Takes the last sign or card off the phrase or strip being made. */
export function UndoButton({ onPress, disabled, what = 'sign' }: { onPress: () => void; disabled?: boolean; what?: 'sign' | 'card' }) {
  return (
    <BigButton
      variant="quiet"
      label="Undo"
      accessibilityLabel={`Undo: take off the last ${what}`}
      disabled={disabled}
      onPress={onPress}
      style={styles.undo}
      icon={
        <Svg width={32} height={32} viewBox="0 0 24 24">
          <Path
            d="M9 4.5 L4 9.5 L9 14.5 M4 9.5 H14.5 A5 5 0 0 1 14.5 19.5 H10"
            fill="none"
            stroke={UI.chalk}
            strokeWidth={2.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      }
    />
  );
}

export function PlayIcon() {
  return (
    <Svg width={32} height={32} viewBox="0 0 24 24">
      <Path d="M7 4.5 L19.5 12 L7 19.5 Z" fill={UI.ink} />
    </Svg>
  );
}

/** Plays the card's clip once. Shown only when the system asks for reduced motion. */
export function PlayClipButton({ onPress, style }: { onPress: () => void; style?: StyleProp<ViewStyle> }) {
  return (
    <BigButton
      label=""
      accessibilityLabel="Play the movement"
      onPress={onPress}
      style={style}
      icon={<PlayIcon />}
    />
  );
}

const styles = StyleSheet.create({
  arrow: {
    minWidth: 104,
    minHeight: TAP + 8,
    borderRadius: CONTROL_RADIUS,
    backgroundColor: UI.chalk,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowDisabled: { backgroundColor: UI.raised, opacity: 0.5 },
  flip: { transform: [{ scaleX: -1 }] },
  pressed: { opacity: 0.8 },
  undo: { minHeight: 72 },
});
