import { useEffect, useRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ArrowButton } from '@/components/deck-controls';
import { Emoji } from '@/components/emoji';
import { TAP, UI } from '@/constants/theme';
import type { HomePart } from '@/lib/home-parts';

type Props = {
  parts: HomePart[];
  current: string;
  /** Roomier, for a wide screen. */
  large?: boolean;
  onPart: (id: string) => void;
  /** Previous and next buttons, left out where the strip can be swiped. */
  arrows?: { atStart: boolean; atEnd: boolean; onPage: (direction: 1 | -1) => void };
};

/** The bar under the home strip: names the parts, lights up the one in view, and jumps to any of them. */
export function PartBar({ parts, current, large, onPart, arrows }: Props) {
  const scroller = useRef<ScrollViewInstance>(null);
  const sizes = useRef({ bar: 0, content: 0 });
  const index = parts.findIndex((p) => p.id === current);
  // On a very narrow screen, or with large text, the names scroll too: keep the lit one in view.
  const reveal = () => {
    const { bar, content } = sizes.current;
    scroller.current?.scrollTo({ x: Math.max(0, content - bar) * (index / (parts.length - 1)), animated: false });
  };
  useEffect(reveal, [index, parts.length]);

  return (
    <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.bar} role="navigation" aria-label="Parts of heyBuddy">
      <View style={styles.row}>
        {arrows ? <ArrowButton direction="previous" label="Previous part" disabled={arrows.atStart} onPress={() => arrows.onPage(-1)} /> : null}
        <ScrollView
          ref={scroller}
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.names}
          contentContainerStyle={styles.namesContent}
          onLayout={(e) => {
            sizes.current.bar = e.nativeEvent.layout.width;
            reveal();
          }}
          onContentSizeChange={(w) => {
            sizes.current.content = w;
            reveal();
          }}>
          {parts.map((part) => {
            const on = part.id === current;
            return (
              <Pressable
                key={part.id}
                accessibilityRole="button"
                accessibilityLabel={`Go to ${part.title.join(' ')}`}
                aria-current={on ? 'true' : undefined}
                onPress={() => onPart(part.id)}
                style={({ pressed }) => [styles.name, large && styles.nameLarge, on && { backgroundColor: part.tint }, pressed && styles.pressed]}>
                <Emoji char={part.icon} size={large ? 34 : 26} />
                <Text numberOfLines={1} style={[styles.nameText, large && styles.nameTextLarge, on && styles.nameTextOn]}>
                  {part.name}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
        {arrows ? <ArrowButton direction="next" label="Next part" disabled={arrows.atEnd} onPress={() => arrows.onPage(1)} /> : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  bar: { backgroundColor: UI.boardDeep, boxShadow: '0 -6px 18px rgba(0,0,0,0.35)' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, paddingVertical: 4 },
  names: { flexGrow: 0, flexShrink: 1, flexBasis: 860 },
  namesContent: { flexGrow: 1 },
  name: {
    flexGrow: 1,
    minWidth: TAP,
    minHeight: TAP,
    paddingHorizontal: 3,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  nameLarge: { minWidth: 120, minHeight: 80 },
  pressed: { opacity: 0.7 },
  nameText: { color: UI.chalk, fontSize: 13, fontWeight: '700' },
  nameTextLarge: { fontSize: 18 },
  nameTextOn: { color: UI.ink },
});
