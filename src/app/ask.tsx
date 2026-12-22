import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BackButton } from '@/components/back-button';
import { BigButton } from '@/components/big-button';
import { ArrowButton, UndoButton } from '@/components/deck-controls';
import { ExchangeCardView } from '@/components/exchange-card';
import { Screen } from '@/components/screen';
import { SURFACE_RADIUS, UI } from '@/constants/theme';
import { DECK_MEDIA } from '@/data/card-media';
import {
  ASK_STEPS,
  canGive,
  canTap,
  CARD_RATIO,
  exchangeCards,
  fitCards,
  give,
  NOTHING_ASKED,
  stripText,
  tapCard,
  undo,
  type Ask,
  type AskStep,
  type ExchangeCard,
} from '@/lib/exchange';
import { useAppState } from '@/state/app-state';

const GAP = 12;
/** Kept free beside the cards for the web scroll bar. */
const SCROLL_BAR = 16;
/** Least height for the pictures. The page scrolls when the window is too low for it. */
const MIN_PICTURE_HEIGHT = 200;

/** Each step's button, and what the adult reads. */
const STEPS: Record<AskStep, { name: string; help: string }> = {
  one: { name: 'One card', help: 'Choose a picture with the arrows. The learner taps it to give it to you. Give them what it shows.' },
  choose: { name: 'Choose', help: 'The learner taps the picture they want, to give it to you. Give them what it shows.' },
  sentence: { name: 'Sentence', help: 'The learner taps “I want” and a picture, then Give. Give them what it shows.' },
};

/** Picture exchange: the learner gives a picture, or “I want” and a picture on a strip, and it fills the screen for the other person. */
export default function AskScreen() {
  const { askStep: step, setAskStep } = useAppState();
  const narrow = useWindowDimensions().width < 480;
  const [ask, setAsk] = useState(NOTHING_ASKED);
  const [index, setIndex] = useState(0);
  const cards = exchangeCards(step, DECK_MEDIA['picture-cards']);
  const tap = (card: ExchangeCard) => setAsk((a) => tapCard(step, a, card));

  if (ask.given) return <Given strip={ask.strip} onDone={() => setAsk(NOTHING_ASKED)} />;

  const help = (
    <Text style={styles.help}>
      {narrow ? `${STEPS[step].name}. ` : ''}
      {STEPS[step].help}
    </Text>
  );
  return (
    <Screen title="Ask" actions={<BackButton />}>
      <View style={styles.steps}>
        {ASK_STEPS.map((s, i) => (
          <BigButton
            key={s}
            variant="quiet"
            label={narrow ? `${i + 1}` : `${i + 1}. ${STEPS[s].name}`}
            accessibilityLabel={`Step ${i + 1}: ${STEPS[s].name}`}
            selected={s === step}
            onPress={() => {
              setAsk(NOTHING_ASKED);
              setAskStep(s);
            }}
          />
        ))}
      </View>
      {step === 'one' ? (
        <>
          {help}
          <Stage cards={[cards[index]]}>
            {(message) => (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${cards[index].label}. Give this picture`}
                onPress={() => tap(cards[index])}
                style={({ pressed }) => pressed && styles.pressed}>
                {message}
              </Pressable>
            )}
          </Stage>
          <View style={styles.arrows}>
            <ArrowButton direction="previous" disabled={index === 0} onPress={() => setIndex(index - 1)} />
            <ArrowButton direction="next" disabled={index === cards.length - 1} onPress={() => setIndex(index + 1)} />
          </View>
        </>
      ) : (
        <Board
          cards={cards}
          help={help}
          canUse={(card) => canTap(step, ask, card)}
          action={step === 'choose' ? 'Give this picture' : 'Put this card on the strip'}
          onTap={tap}
        />
      )}
      {step === 'sentence' ? <Strip ask={ask} onUndo={() => setAsk(undo)} onGive={() => setAsk(give)} /> : null}
    </Screen>
  );
}

type BoardProps = {
  cards: ExchangeCard[];
  help: ReactNode;
  canUse: (card: ExchangeCard) => boolean;
  action: string;
  onTap: (card: ExchangeCard) => void;
};

/** All the pictures. A card that can't be used next is faded. */
function Board({ cards, help, canUse, action, onTap }: BoardProps) {
  const [boardW, setBoardW] = useState(Math.min(useWindowDimensions().width, 960) - 40);
  const width = boardW - SCROLL_BAR;
  const cols = Math.max(3, Math.floor(width / 170));
  const tile = Math.floor((width - GAP * (cols - 1)) / cols);
  return (
    <ScrollView
      nestedScrollEnabled
      style={styles.board}
      contentContainerStyle={styles.boardContent}
      onLayout={(e) => setBoardW(e.nativeEvent.layout.width)}>
      {/* Inside, so it scrolls away and leaves the room to the pictures. */}
      {help}
      <View style={styles.grid}>
        {cards.map((card) => {
          const off = !canUse(card);
          return (
            <Pressable
              key={card.id}
              accessibilityRole="button"
              accessibilityLabel={`${card.label}. ${action}`}
              accessibilityState={{ disabled: off }}
              disabled={off}
              onPress={() => onTap(card)}
              style={({ pressed }) => [pressed && styles.pressed, off && styles.off]}>
              <ExchangeCardView card={card} width={tile} />
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}

function Strip({ ask, onUndo, onGive }: { ask: Ask; onUndo: () => void; onGive: () => void }) {
  const { strip } = ask;
  const wide = useWindowDimensions().width >= 720;
  const empty = strip.length === 0;
  const small = wide ? 96 : 72;
  return (
    <View style={[styles.bottom, wide && styles.bottomWide]}>
      <View
        accessible
        accessibilityLabel={empty ? 'The strip is empty' : `On the strip: ${stripText(strip)}`}
        accessibilityLiveRegion="polite"
        style={[styles.strip, { height: small * CARD_RATIO + 20 }, wide && styles.stripWide]}>
        {strip.map((c) => (
          <ExchangeCardView key={c.id} card={c} width={small} />
        ))}
      </View>
      <View style={styles.buttons}>
        <UndoButton what="card" disabled={empty} onPress={onUndo} />
        <BigButton
          label="🤲 Give"
          accessibilityLabel="Give: show the strip large to the other person"
          disabled={!canGive(ask)}
          onPress={onGive}
          style={styles.give}
        />
      </View>
    </View>
  );
}

/** The cards as large as the space left allows. */
function Stage({ cards, children }: { cards: ExchangeCard[]; children: (message: ReactNode) => ReactNode }) {
  const [area, setArea] = useState({ width: 0, height: 0 });
  const { cols, card } = fitCards(cards.length, area.width, area.height, GAP);
  return (
    <View style={styles.stage} onLayout={(e) => setArea(e.nativeEvent.layout)}>
      {card > 0
        ? children(
            <View style={[styles.message, { width: cols * card + (cols - 1) * GAP }]}>
              {cards.map((c) => (
                <ExchangeCardView key={c.id} card={c} width={card} />
              ))}
            </View>,
          )
        : null}
    </View>
  );
}

/** The message, filling the screen for the other person, and one button back. */
function Given({ strip, onDone }: { strip: ExchangeCard[]; onDone: () => void }) {
  return (
    <SafeAreaView style={styles.given}>
      <ScrollView contentContainerStyle={styles.givenContent}>
        <Stage cards={strip}>
          {(message) => (
            <View accessible accessibilityLabel={stripText(strip)} accessibilityLiveRegion="polite">
              {message}
            </View>
          )}
        </Stage>
        <BigButton label="✓ Done" accessibilityLabel="Done: go back to ask again" onPress={onDone} style={styles.done} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  steps: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  help: { color: UI.chalkDim, fontSize: 18 },
  board: { flexGrow: 1, flexShrink: 1, flexBasis: MIN_PICTURE_HEIGHT, minHeight: MIN_PICTURE_HEIGHT },
  boardContent: { gap: GAP },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP },
  pressed: { opacity: 0.8 },
  off: { opacity: 0.35 },
  arrows: { flexDirection: 'row', gap: 20, justifyContent: 'center' },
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
  stage: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: MIN_PICTURE_HEIGHT,
    minHeight: MIN_PICTURE_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  message: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: GAP },
  given: { flex: 1, backgroundColor: UI.boardDeep },
  givenContent: { flexGrow: 1, padding: 16, gap: 16 },
  done: { minHeight: 80, minWidth: 240, alignSelf: 'center' },
});
