import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';

import { Emoji } from '@/components/emoji';
import { CONTROL_RADIUS, TAP, UI } from '@/constants/theme';

const LEADING_EMOJI =
  /^(\p{Extended_Pictographic}\uFE0F?(?:\u200D\p{Extended_Pictographic}\uFE0F?)*)\s*/u;

type Props = {
  label: string;
  /** Spoken by screen readers; defaults to label. */
  accessibilityLabel?: string;
  accessibilityHint?: string;
  onPress?: () => void;
  onLongPress?: () => void;
  delayLongPress?: number;
  disabled?: boolean;
  selected?: boolean;
  variant?: 'primary' | 'quiet' | 'danger';
  icon?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

/** Large, high-contrast button with a >=64px tap target. Every button in the app shares this borderless look. */
export function BigButton({
  label,
  accessibilityLabel,
  accessibilityHint,
  onPress,
  onLongPress,
  delayLongPress,
  disabled,
  selected,
  variant = 'primary',
  icon,
  style,
}: Props) {
  // Borderless fills only. Quiet buttons sit on a raised board green; a selected (on) quiet button lights up
  // in chalk, like a primary button, so on/off reads from the fill rather than from a rim.
  const lit = variant === 'primary' || (variant === 'quiet' && selected);
  const bg = variant === 'danger' ? UI.danger : lit ? UI.chalk : UI.raised;
  const fg = lit ? UI.ink : UI.chalk;
  // A leading emoji in the label is drawn as a bundled picture, not font text.
  const m = LEADING_EMOJI.exec(label);
  const text = m ? label.slice(m[0].length) : label;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!disabled, selected: !!selected }}
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={delayLongPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: bg },
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}>
      {icon}
      {m ? <Emoji char={m[1]} size={30} /> : null}
      {text ? <Text style={[styles.label, { color: fg }]}>{text}</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: TAP,
    minWidth: TAP,
    paddingHorizontal: 16,
    borderRadius: CONTROL_RADIUS,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 10,
    // A long label wraps instead of pushing the button off a narrow screen.
    maxWidth: '100%',
  },
  pressed: { opacity: 0.8 },
  disabled: { opacity: 0.4 },
  label: { fontSize: 22, fontWeight: '700', flexShrink: 1, textAlign: 'center' },
});
