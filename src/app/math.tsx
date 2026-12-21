import { useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { BigButton } from '@/components/big-button';
import { mathCard } from '@/components/built-in-cards';
import { CardDeck } from '@/components/card-deck';
import { mathId } from '@/lib/catalog';
import { makeDeck, type MathLevel, type MathMode } from '@/lib/math';

const MODES: { id: MathMode; label: string; short: string; a11y: string }[] = [
  { id: 'add', label: '+  Add', short: '+', a11y: 'Adding cards' },
  { id: 'subtract', label: '−  Take away', short: '−', a11y: 'Taking away cards' },
  { id: 'mixed', label: '+ −  Both', short: '+ −', a11y: 'Adding and taking away cards' },
];

const LEVELS: { id: MathLevel; label: string; a11y: string }[] = [
  { id: 'easy', label: 'Easy', a11y: 'Easy: small numbers, from smallest to biggest' },
  { id: 'hard', label: 'Hard', a11y: 'Hard: answers up to 10' },
];

export default function MathScreen() {
  // Narrow phones: sign-only mode buttons, so the controls take two rows and the card keeps its shape.
  const narrow = useWindowDimensions().width < 480;
  const [mode, setMode] = useState<MathMode>('add');
  const [level, setLevel] = useState<MathLevel>('easy');
  const [deck, setDeck] = useState(() => ({ id: 1, cards: makeDeck('add', 'easy') }));

  const newDeck = (m: MathMode, l: MathLevel) => setDeck((d) => ({ id: d.id + 1, cards: makeDeck(m, l) }));

  return (
    <CardDeck
      title="Math"
      count={deck.cards.length}
      deckId={`math-${deck.id}`}
      shuffleId="math"
      getCard={(i, w, h) => mathCard(deck.cards[i], i, w, h)}
      cardRef={(i) => ({ deck: 'math', id: mathId(deck.cards[i]) })}
      onAgain={() => newDeck(mode, level)}
      toolbar={
        <View style={styles.modes}>
          <View style={styles.group}>
            {LEVELS.map((l) => (
              <BigButton
                key={l.id}
                variant="quiet"
                label={l.label}
                accessibilityLabel={l.a11y}
                selected={level === l.id}
                onPress={() => {
                  setLevel(l.id);
                  newDeck(mode, l.id);
                }}
              />
            ))}
          </View>
          <View style={styles.group}>
            {MODES.map((m) => (
              <BigButton
                key={m.id}
                variant="quiet"
                label={narrow ? m.short : m.label}
                accessibilityLabel={m.a11y}
                selected={mode === m.id}
                onPress={() => {
                  setMode(m.id);
                  newDeck(m.id, level);
                }}
              />
            ))}
          </View>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  modes: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 32, rowGap: 10, justifyContent: 'center' },
  group: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center', maxWidth: '100%' },
});
