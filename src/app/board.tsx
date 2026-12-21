import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BackButton } from '@/components/back-button';
import { BigButton } from '@/components/big-button';
import { UndoButton } from '@/components/deck-controls';
import { PictureCard } from '@/components/picture-card';
import { Screen } from '@/components/screen';
import { SURFACE_RADIUS, UI } from '@/constants/theme';
import { DECK_MEDIA } from '@/data/card-media';
import { addCard, boardCards, canAdd, CARD_RATIO, fitCards, MAX_CARDS, stripText, type BoardCard } from '@/lib/picture-board';

const GAP = 12;
/** Kept free beside the cards for the web scroll bar. */
const SCROLL_BAR = 16;
const CARDS = boardCards(DECK_MEDIA['picture-board']);

/** Tap picture cards onto the strip, then give the strip: it fills the screen for the other person to see. */
export default function PictureBoard() {
  const { width: winW, height: winH } = useWindowDimensions();
  const [strip, setStrip] = useState<BoardCard[]>([]);
  const [given, setGiven] = useState(false);

  if (given) {
    return (
      <GivenStrip
        strip={strip}
        onDone={() => {
          setStrip([]);
          setGiven(false);
        }}
      />
    );
  }

  const wide = winW >= 720;
  const pageW = Math.min(winW, 960) - 40;
  const boardW = pageW - SCROLL_BAR;
  const cols = Math.max(3, Math.floor(boardW / 170));
  const tile = Math.floor((boardW - GAP * (cols - 1)) / cols);
  const empty = strip.length === 0;
  const stripW = pageW - (wide ? 340 : 0);
  // Smaller on a low screen, so the board keeps most of the height.
  const small = Math.floor(Math.min(96, winH * 0.14, (stripW - 24 - 8 * (MAX_CARDS - 1)) / MAX_CARDS));

  return (
    <Screen title="Picture board" scroll={false} actions={<BackButton />}>
      <ScrollView style={styles.board} contentContainerStyle={styles.grid}>
        {CARDS.map((card) => {
          const off = !canAdd(strip, card);
          return (
            <Pressable
              key={card.id}
              accessibilityRole="button"
              accessibilityLabel={`${card.label}. Put this card on the strip`}
              accessibilityState={{ disabled: off }}
              disabled={off}
              onPress={() => setStrip((s) => addCard(s, card))}
              style={({ pressed }) => [pressed && styles.pressed, off && styles.off]}>
              <PictureCard card={card} width={tile} />
            </Pressable>
          );
        })}
      </ScrollView>
      <View style={[styles.bottom, wide && styles.bottomWide]}>
        <View
          accessible
          accessibilityLabel={empty ? 'The strip is empty' : `On the strip: ${stripText(strip)}`}
          accessibilityLiveRegion="polite"
          style={[styles.strip, { height: small * CARD_RATIO + 20 }, wide && styles.stripWide]}>
          {strip.map((c) => (
            <PictureCard key={c.id} card={c} width={small} />
          ))}
        </View>
        <View style={styles.buttons}>
          <UndoButton what="card" disabled={empty} onPress={() => setStrip((s) => s.slice(0, -1))} />
          <BigButton
            label="🤲 Give"
            accessibilityLabel="Give: show the strip large to the other person"
            disabled={empty}
            onPress={() => setGiven(true)}
            style={styles.give}
          />
        </View>
      </View>
    </Screen>
  );
}

/** The message, as large as the screen allows, and one button back to an empty strip. */
function GivenStrip({ strip, onDone }: { strip: BoardCard[]; onDone: () => void }) {
  const [area, setArea] = useState({ width: 0, height: 0 });
  const { cols, card } = fitCards(strip.length, area.width, area.height, GAP);
  return (
    <SafeAreaView style={styles.given}>
      <View style={styles.stage} onLayout={(e) => setArea(e.nativeEvent.layout)}>
        {card > 0 ? (
          <View
            accessible
            accessibilityLabel={stripText(strip)}
            accessibilityLiveRegion="polite"
            style={[styles.message, { width: cols * card + (cols - 1) * GAP }]}>
            {strip.map((c) => (
              <PictureCard key={c.id} card={c} width={card} />
            ))}
          </View>
        ) : null}
      </View>
      <BigButton label="✓ Done" accessibilityLabel="Done: back to the board with an empty strip" onPress={onDone} style={styles.done} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  board: { flex: 1, minHeight: 0 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP },
  pressed: { opacity: 0.8 },
  off: { opacity: 0.35 },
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
  give: { flexGrow: 1, minWidth: 160, minHeight: 72 },
  given: { flex: 1, backgroundColor: UI.boardDeep, padding: 16, gap: 16 },
  stage: { flex: 1, minHeight: 0, alignItems: 'center', justifyContent: 'center' },
  message: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: GAP },
  done: { minHeight: 80, minWidth: 240, alignSelf: 'center' },
});
