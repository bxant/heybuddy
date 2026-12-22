import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Platform, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { BackButton } from '@/components/back-button';
import { BigButton } from '@/components/big-button';
import { ClipPlayback } from '@/components/clip-view';
import { Emoji } from '@/components/emoji';
import { ArrowButton, PlayClipButton } from '@/components/deck-controls';
import { Flipper } from '@/components/flipper';
import { HandControls, NextHandButton } from '@/components/hand-controls';
import { PracticeFlag } from '@/components/practice-flag';
import { Screen } from '@/components/screen';
import { CHALK_FONT, UI } from '@/constants/theme';
import { useHand } from '@/hooks/use-hand';
import { useReduceMotion } from '@/hooks/use-reduce-motion';
import { deckKeyAction, isEditableTarget, isSpace } from '@/lib/deck-keys';
import type { HandSize } from '@/lib/hands';
import type { CardRef } from '@/lib/practice';
import { cardOrder } from '@/lib/shuffle';
import { useAppState } from '@/state/app-state';

/** Everything the deck screen needs to show one card. */
export type DeckCard = {
  key: string;
  front: ReactNode;
  back: ReactNode;
  /** Fill for the front face; defaults to the chalkboard. */
  frontBackground?: string;
  /** Fill for the back face; defaults to paper. */
  backBackground?: string;
  frontLabel: string;
  backLabel: string;
  /** The side that shows a moving clip. */
  clipSide?: 'front' | 'back';
};

type Props = {
  title: string;
  count: number;
  /** Changes whenever the cards are replaced (resets to the first card). */
  deckId: string;
  /** Stable id the shuffle on/off choice is remembered under. */
  shuffleId: string;
  getCard: (index: number, width: number, height: number) => DeckCard;
  /** Which card this is, for an adult's "needs practice" notes. */
  cardRef: (index: number) => CardRef;
  /** Every card's stable id. When given, a deck of more than 25 cards is studied a hand at a time. */
  handIds?: string[];
  /** Extra controls shown above the card (e.g. math mode). */
  toolbar?: ReactNode;
  /** Called by "Again" after the last card; defaults to restarting at card 1. */
  onAgain?: () => void;
};

/** Learner flashcard screen: one card at a time, tap to flip, big previous/next controls. */
export function CardDeck({ title, count: deckCount, deckId, shuffleId, getCard, cardRef, handIds, toolbar, onAgain }: Props) {
  const { isShuffled, setShuffled } = useAppState();
  const shuffled = isShuffled(shuffleId);
  // Bumped to deal a fresh random order (on shuffle-on and on Again).
  const [deal, setDeal] = useState(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const deckOrder = useMemo(() => cardOrder(deckCount, shuffled), [deckCount, shuffled, deckId, deal]);
  const hand = useHand(shuffleId, handIds, shuffled);
  const order = hand?.order ?? deckOrder;
  const count = order.length;
  const reduceMotion = useReduceMotion();
  const { width: winW, height: winH } = useWindowDimensions();
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [finished, setFinished] = useState(false);
  const [clipRequests, setClipRequests] = useState(0);

  // Height left for the card: measured from the stage once it has laid out (the header and any toolbar
  // wrap onto more rows on narrow screens), estimated from the window before that.
  const [stageH, setStageH] = useState<number | null>(null);
  const NAV_SPACE = 110; // previous / progress / next row + gap
  const available = (stageH ?? winH - 300 - (toolbar || hand ? 90 : 0)) - (stageH ? NAV_SPACE : 0);
  const cardW = Math.min(winW - 40, 620);
  const cardH = Math.max(Math.min(available, cardW * 1.05, 620), 240);
  const position = order[index] ?? index;
  const card = index < count ? getCard(position, cardW, cardH) : undefined;

  const restart = () => {
    setIndex(0);
    setFlipped(false);
    setFinished(false);
  };
  useEffect(restart, [deckId, shuffled]);

  const nextHand = () => {
    hand?.next();
    restart();
  };
  const resizeHand = (size: HandSize) => {
    if (!hand) return;
    const now = hand.resize(size, index);
    // After the last card, a bigger hand carries on with the cards it added.
    const goOn = finished && now.index + 1 < now.count;
    setIndex(goOn ? now.index + 1 : now.index);
    if (goOn) setFinished(false);
  };

  const go = (delta: number) => {
    const next = index + delta;
    setFlipped(false);
    if (next >= count) {
      setFinished(true);
      return;
    }
    setIndex(Math.max(0, next));
  };

  const flip = () => {
    if (!card) return;
    setFlipped(!flipped);
  };

  // Keyboard shortcuts (web): ← previous, → next, Space flips. A ref keeps the listener on the latest state.
  const onKey = useRef<(e: KeyboardEvent) => void>(() => {});
  onKey.current = (e) => {
    const typing = isEditableTarget(e.target);
    const action = deckKeyAction(e.key, {
      typing,
      modifier: e.ctrlKey || e.altKey || e.metaKey,
      index,
      count,
      finished: finished || !card,
    });
    if (e.type === 'keyup') {
      // Swallow Space's keyup too, so a focused button is not also "clicked" by it.
      if (action === 'flip') {
        e.preventDefault();
        e.stopPropagation();
      }
      return;
    }
    if (!action) return;
    e.preventDefault(); // Space must not scroll the page.
    e.stopPropagation();
    if (e.repeat && isSpace(e.key)) return; // holding Space should not flip back and forth
    if (action === 'previous') go(-1);
    else if (action === 'next') go(1);
    else flip();
  };
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const handler = (e: KeyboardEvent) => onKey.current(e);
    // Capture phase, so Space reaches us before a focused button can treat it as a press.
    window.addEventListener('keydown', handler, true);
    window.addEventListener('keyup', handler, true);
    return () => {
      window.removeEventListener('keydown', handler, true);
      window.removeEventListener('keyup', handler, true);
    };
  }, []);

  const clipShowing = flipped === (card?.clipSide === 'back');

  return (
    <Screen
      title={title}
      scroll={false}
      actions={
        <>
          <BackButton />
          <BigButton
            variant="quiet"
            label={shuffled ? '🔀 Shuffle on' : '🔀 Shuffle off'}
            accessibilityLabel={shuffled ? 'Shuffle is on. Tap to go back to the normal order.' : 'Shuffle is off. Tap to mix up the cards.'}
            selected={shuffled}
            onPress={() => {
              if (!shuffled) {
                setDeal((d) => d + 1);
                hand?.remix();
              }
              setShuffled(shuffleId, !shuffled);
              restart(); // together with the new order, which can be shorter
            }}
          />
        </>
      }>
      {toolbar}
      {hand && handIds ? (
        <HandControls state={hand.state} ids={handIds} shuffled={shuffled} onSize={resizeHand} onNext={finished ? undefined : nextHand} />
      ) : null}
      {finished || !card ? (
        <View style={styles.done}>
          <View style={styles.doneRow}>
            <Emoji char="🌟" size={64} />
            <Text style={styles.doneText}>All done!</Text>
            <Emoji char="🌟" size={64} />
          </View>
          {hand && handIds ? <NextHandButton state={hand.state} ids={handIds} shuffled={shuffled} onPress={nextHand} /> : null}
          <BigButton
            label="🔁 Again"
            accessibilityLabel="Start these cards again"
            onPress={() => {
              setFinished(false);
              setIndex(0);
              setDeal((d) => d + 1);
              if (shuffled) hand?.remix();
              onAgain?.();
            }}
          />
        </View>
      ) : (
        <View style={styles.stage} onLayout={(e) => setStageH(e.nativeEvent.layout.height)}>
          <View>
            <ClipPlayback value={{ showing: clipShowing, reduceMotion, requests: clipRequests }}>
              <Flipper
                // In a hand the same card can move to another place, and another card can take its place.
                key={`${deckId}-${hand ? position : index}`}
                flipped={flipped}
                reduceMotion={reduceMotion}
                width={cardW}
                height={cardH}
                label={flipped ? card.backLabel : card.frontLabel}
                onPress={flip}
                front={card.front}
                frontBackground={card.frontBackground}
                backBackground={card.backBackground}
                back={card.back}
              />
            </ClipPlayback>
            {/* Beside the card's own button, not inside it: with reduce motion, clips play only when asked. */}
            {card.clipSide && reduceMotion && clipShowing ? (
              <PlayClipButton style={styles.playClip} onPress={() => setClipRequests((n) => n + 1)} />
            ) : null}
            <PracticeFlag card={cardRef(position)} />
          </View>
          <View style={styles.row}>
            <ArrowButton direction="previous" disabled={index === 0} onPress={() => go(-1)} />
            <Text style={styles.progress} accessibilityLabel={`Card ${index + 1} of ${count}`}>
              {index + 1} / {count}
            </Text>
            <ArrowButton direction="next" onPress={() => go(1)} />
          </View>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  stage: { flex: 1, alignItems: 'center', gap: 20 },
  playClip: { position: 'absolute', top: 12, right: 12 },
  row: { flexDirection: 'row', gap: 20, justifyContent: 'center', alignItems: 'center' },
  progress: { color: UI.chalkDim, fontSize: 22, minWidth: 72, textAlign: 'center' },
  doneRow: { flexDirection: 'row', alignItems: 'center', gap: 16, flexWrap: 'wrap', justifyContent: 'center' },
  done: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 30 },
  doneText: { fontFamily: CHALK_FONT, fontSize: 64, color: UI.accent, textAlign: 'center' },
});
