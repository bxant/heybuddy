import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { BigButton } from '@/components/big-button';
import { UI } from '@/constants/theme';
import { handSize, handSizes, nextGroup, type HandSize, type HandState } from '@/lib/hands';

type Props = {
  state: HandState;
  /** Every card of the deck. */
  ids: string[];
  shuffled: boolean;
  onSize: (size: HandSize) => void;
  /** Missing while the "All done" screen shows its own, bigger button. */
  onNext?: () => void;
};

/** How many cards to study at a time, and a button for other cards. One row, also on a narrow phone. */
export function HandControls({ state, ids, shuffled, onSize, onNext }: Props) {
  const narrow = useWindowDimensions().width < 480;
  const sizes = handSizes(ids.length);
  const size = handSize(state, ids.length);
  const at = sizes.indexOf(size);
  const spoken = (s: HandSize) => (s === 'all' ? `all ${ids.length} cards` : `${s} cards at a time`);
  const text = size === 'all' ? (narrow ? 'All' : `All ${ids.length} cards`) : narrow ? `${size}` : `${size} cards`;
  const step = (label: string, name: string, to: HandSize | undefined) => (
    <BigButton
      variant="quiet"
      label={label}
      accessibilityLabel={to === undefined ? name : `${name}: ${spoken(to)}`}
      disabled={to === undefined}
      onPress={() => to !== undefined && onSize(to)}
    />
  );
  return (
    <View style={styles.row}>
      <View style={styles.stepper}>
        {step('−', 'Fewer cards', sizes[at - 1])}
        <Text style={[styles.size, narrow && styles.sizeNarrow]} accessibilityLabel={`Studying ${spoken(size)}`} accessibilityLiveRegion="polite">
          {text}
        </Text>
        {step('+', 'More cards', sizes[at + 1])}
      </View>
      {onNext ? <NextHandButton state={state} ids={ids} shuffled={shuffled} onPress={onNext} variant="quiet" short={narrow} /> : null}
    </View>
  );
}

/** Goes to other cards: a new shuffled hand, or the next group of the deck. Nothing when the hand is the whole deck. */
export function NextHandButton({
  state,
  ids,
  shuffled,
  onPress,
  variant,
  short,
}: {
  state: HandState;
  ids: string[];
  shuffled: boolean;
  onPress: () => void;
  variant?: 'primary' | 'quiet';
  short?: boolean;
}) {
  const size = handSize(state, ids.length);
  if (size === 'all') return null;
  if (shuffled) {
    return (
      <BigButton
        variant={variant}
        label={short ? 'New' : 'New cards'}
        accessibilityLabel="New cards: other cards from the whole deck, mixed up"
        onPress={onPress}
      />
    );
  }
  const from = nextGroup(state, ids);
  const to = Math.min(from + size, ids.length);
  const word = from === 0 ? 'First' : 'Next';
  return (
    <BigButton
      variant={variant}
      label={short ? word : `${word} cards`}
      accessibilityLabel={`${word} cards: ${from + 1} to ${to} of ${ids.length}`}
      onPress={onPress}
    />
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 10, rowGap: 10, justifyContent: 'center' },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  size: { color: UI.chalk, fontSize: 22, fontWeight: '700', minWidth: 140, textAlign: 'center' },
  sizeNarrow: { minWidth: 44 },
});
