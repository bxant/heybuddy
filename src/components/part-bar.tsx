import { useEffect, useRef, type ReactNode } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ArrowButton } from '@/components/deck-controls';
import { Emoji } from '@/components/emoji';
import { TAP, UI } from '@/constants/theme';
import type { HomePart } from '@/lib/home-parts';
import { ARROW_ROW, WIDE_BAR } from '@/lib/strip';

type Props = {
  parts: HomePart[];
  /** The part in view. */
  current: string;
  /** The screen in view, and how many there are. */
  screen: number;
  screens: number;
  width: number;
  textScale: number;
  onPart: (id: string) => void;
  onScreen: (screen: number) => void;
  /** A button of one TAP for the right corner. */
  menu?: ReactNode;
};

/** Between the arrows, the names and the menu when they share a row. */
const GAP = 12;

/**
 * The bar under the home strip: previous and next buttons, and the names of the parts. It lights up the part in view and
 * jumps to any of them, and has room for a menu button at its end. On a narrow screen the arrows have a row of their own, with the place on the strip between them.
 */
export function PartBar({ parts, current, screen, screens, width, textScale, onPart, onScreen, menu }: Props) {
  const oneRow = width >= WIDE_BAR;
  const large = width >= 900;
  // Only whole names: when they don't all fit, the names scroll by one name at a time.
  const menuRoom = menu ? TAP + (oneRow ? GAP : 0) : 0;
  const room = oneRow ? Math.min(width - 240 - menuRoom, 860) : width - menuRoom;
  const fit = Math.max(1, Math.min(parts.length, Math.floor(room / ((textScale > 1 ? TAP + 4 : TAP) * textScale * (large ? 1.4 : 1)))));
  const nameWidth = room / fit;
  // A name of just one TAP: "Numbers" is whole in slightly smaller letters.
  const tight = nameWidth < TAP + 1;
  const index = parts.findIndex((p) => p.id === current);
  const first = Math.max(0, Math.min(parts.length - fit, index - Math.floor(fit / 2)));

  const scroller = useRef<ScrollViewInstance>(null);
  useEffect(() => scroller.current?.scrollTo({ x: first * nameWidth, animated: false }), [first, nameWidth]);

  const previous = <ArrowButton direction="previous" label="Previous screen" disabled={screen === 0} onPress={() => onScreen(screen - 1)} />;
  const next = <ArrowButton direction="next" label="Next screen" disabled={screen === screens - 1} onPress={() => onScreen(screen + 1)} />;

  return (
    <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.bar} role="navigation" aria-label="Parts of heyBuddy">
      {oneRow ? null : (
        <View style={styles.arrows}>
          {previous}
          <Text style={styles.count} accessibilityLabel={`Screen ${screen + 1} of ${screens}`}>
            {screen + 1} / {screens}
          </Text>
          {next}
        </View>
      )}
      <View style={[styles.row, oneRow && { gap: GAP }]}>
        {oneRow ? previous : null}
        <ScrollView id="part-names" ref={scroller} horizontal showsHorizontalScrollIndicator={false} style={[styles.names, { width: room }]} contentContainerStyle={{ minWidth: room }}>
          {parts.map((part) => {
            const on = part.id === current;
            return (
              <Pressable
                key={part.id}
                accessibilityRole="button"
                accessibilityLabel={`Go to ${part.title.join(' ')}`}
                aria-current={on ? 'true' : undefined}
                onPress={() => onPart(part.id)}
                style={({ pressed }) => [
                  styles.name,
                  // All of them: a long name may take a little from the short ones.
                  fit === parts.length ? styles.share : { width: nameWidth },
                  large && styles.nameLarge,
                  on && { backgroundColor: part.tint },
                  pressed && styles.pressed,
                ]}>
                <Emoji char={part.icon} size={large ? 34 : 26} />
                <Text numberOfLines={1} style={[styles.nameText, tight && styles.nameTextTight, large && styles.nameTextLarge, on && styles.nameTextOn]}>
                  {part.name}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
        {oneRow ? next : null}
        {menu}
      </View>
    </SafeAreaView>
  );
}

const web = Platform.OS === 'web';
const styles = StyleSheet.create({
  bar: { backgroundColor: UI.boardDeep, boxShadow: '0 -6px 18px rgba(0,0,0,0.35)' },
  arrows: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: ARROW_ROW, paddingHorizontal: 12 },
  count: { color: UI.chalk, fontSize: 20, fontWeight: '700', alignSelf: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 4 },
  names: { flexGrow: 0, ...(web ? ({ scrollSnapType: 'x mandatory' } as object) : null) },
  name: {
    minWidth: TAP,
    minHeight: TAP,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    ...(web ? ({ scrollSnapAlign: 'start' } as object) : null),
  },
  share: { flexGrow: 1 },
  nameLarge: { minHeight: 80 },
  pressed: { opacity: 0.7 },
  nameText: { color: UI.chalk, fontSize: 13, fontWeight: '700' },
  nameTextTight: { fontSize: 12.5 },
  nameTextLarge: { fontSize: 18 },
  nameTextOn: { color: UI.ink },
});
